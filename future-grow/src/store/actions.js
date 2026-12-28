/**
 * Demo business rules as pure functions: state in, new state out.
 * There is no server; a real API must enforce every one of these again.
 */
import { priceBreakup } from './pricing';

export const DAY = 864e5;
export const EXCHANGE_DAYS = 7;
export const REWARD_AMOUNT = 500;
export const REWARD_VALID_DAYS = 365;
export const REWARDS_PER_YEAR = 5;
export const PRICE_LOCK_MINUTES = 15;

const now = () => new Date().toISOString();
const nextId = (list, prefix, start) =>
  `${prefix}-${list.reduce((max, x) => Math.max(max, Number(String(x.id).split('-').pop()) || 0), start) + 1}`;
const log = (s, by, action) => [{ at: now(), by, action }, ...s.audit];

export const availablePieces = (s, sku) => s.stock.filter((x) => x.sku === sku && x.status === 'available');

export function addToCart(s, sku, size) {
  const piece = availablePieces(s, sku).find((p) => !s.cart.some((c) => c.stockId === p.id));
  if (!piece) throw new Error('No more pieces of this design are available.');
  return { ...s, cart: [...s.cart, { stockId: piece.id, sku, size }] };
}

export const removeFromCart = (s, stockId) => ({ ...s, cart: s.cart.filter((c) => c.stockId !== stockId) });

export function usableRewards(s, customerId, at = Date.now()) {
  return s.rewards.filter((r) => r.ownerId === customerId && !r.usedOn && at - Date.parse(r.issuedAt) <= REWARD_VALID_DAYS * DAY);
}

/** `lockedRates` are the rates shown when the 15-minute price lock started. */
export function placeOrder(s, { customerId, payment, fulfilment, rewardId, lockedRates, lockedAt }) {
  if (!s.cart.length) throw new Error('Your cart is empty.');
  if (Date.now() - lockedAt > PRICE_LOCK_MINUTES * 60_000) throw new Error('The price lock has expired. Please refresh the price.');
  const lines = s.cart.map((c) => {
    const piece = s.stock.find((x) => x.id === c.stockId);
    if (!piece || piece.status !== 'available') throw new Error('A piece in your cart has just been sold.');
    const p = s.products.find((x) => x.sku === c.sku);
    return { sku: p.sku, name: p.name, size: c.size, stockId: piece.id, huid: piece.huid, stoneType: p.stoneType, collection: p.collection, breakup: priceBreakup(p, lockedRates, s.settings.gstPercent) };
  });
  const reward = rewardId ? usableRewards(s, customerId).find((r) => r.id === rewardId) : null;
  const subtotal = lines.reduce((n, l) => n + l.breakup.total, 0);
  const discount = reward ? Math.min(reward.amount, subtotal) : 0;
  const id = nextId(s.orders, 'FG-ORD', 1000);
  const order = { id, createdAt: now(), status: 'confirmed', customerId, payment, fulfilment, lines, discount, total: subtotal - discount, invoiceNo: `FG-INV-${id.split('-').pop()}` };
  const sold = new Set(lines.map((l) => l.stockId));
  return {
    ...s,
    orders: [order, ...s.orders],
    cart: [],
    stock: s.stock.map((x) => (sold.has(x.id) ? { ...x, status: 'sold' } : x)),
    rewards: s.rewards.map((r) => (reward && r.id === reward.id ? { ...r, usedOn: id } : r)),
  };
}

/** Where a referred friend's order stands. Direct referrals only. */
export function referralStatus(s, ownerId, friend, at = Date.now()) {
  if (s.rewards.some((r) => r.ownerId === ownerId && r.friendId === friend.id)) return 'rewarded';
  const order = s.friendOrders.find((o) => o.customerId === friend.id && !o.returned);
  if (!order) return 'joined';
  return at - Date.parse(order.paidAt) > EXCHANGE_DAYS * DAY ? 'ready' : 'waiting';
}

export function issueReward(s, ownerId, friendId, at = Date.now()) {
  const friend = s.customers.find((c) => c.id === friendId);
  if (!friend || friend.referredBy !== ownerId) throw new Error('Only a direct referral can earn a reward.');
  if (referralStatus(s, ownerId, friend, at) !== 'ready') throw new Error('This referral is not eligible yet.');
  const thisYear = s.rewards.filter((r) => r.ownerId === ownerId && at - Date.parse(r.issuedAt) < 365 * DAY).length;
  if (thisYear >= REWARDS_PER_YEAR) throw new Error('The limit of 5 rewards a year has been reached.');
  const reward = { id: nextId(s.rewards, 'RW', 0), ownerId, friendId, amount: REWARD_AMOUNT, issuedAt: new Date(at).toISOString(), usedOn: null };
  return { ...s, rewards: [reward, ...s.rewards], audit: log(s, 'System', `Referral reward ${reward.id} issued`) };
}

export function setRates(s, rates, by) {
  if (Object.values(rates).some((v) => !(Number(v) > 0))) throw new Error('Every rate must be more than zero.');
  const clean = Object.fromEntries(Object.entries(rates).map(([k, v]) => [k, Number(v)]));
  return { ...s, rates: clean, rateUpdatedAt: now(), rateHistory: [...s.rateHistory, { at: now(), by, rates: clean }], audit: log(s, by, 'Gold rate updated') };
}

export function fileGrievance(s, { customerId, subject, detail }) {
  const id = nextId(s.grievances, 'FG-GRV', 500);
  const g = { id, customerId, subject, detail, createdAt: now(), status: 'submitted', acknowledgedAt: null, history: [{ at: now(), text: 'Complaint received; copy sent to customer (simulated).' }] };
  return { ...s, grievances: [g, ...s.grievances] };
}

/** Acknowledge within 48 hours, resolve within one month. */
export function grievanceDeadlines(g) {
  const created = new Date(g.createdAt);
  const resolveBy = new Date(created);
  resolveBy.setMonth(resolveBy.getMonth() + 1);
  return { acknowledgeBy: new Date(created.getTime() + 2 * DAY), resolveBy };
}

export function updateGrievance(s, id, status, note, by) {
  return {
    ...s,
    grievances: s.grievances.map((g) => (g.id !== id ? g : {
      ...g, status,
      acknowledgedAt: g.acknowledgedAt || now(),
      history: [...g.history, { at: now(), text: note || `Status changed to ${status}.` }],
    })),
    audit: log(s, by, `Complaint ${id} → ${status}`),
  };
}

export function createEstimate(s, { customerId, title, purity, fileName, note }) {
  const e = { id: nextId(s.estimates, 'FG-EST', 200), customerId, title, purity, fileName, note, createdAt: now(), status: 'submitted' };
  return { ...s, estimates: [e, ...s.estimates] };
}

export const patchEstimate = (s, id, patch, by) => ({
  ...s, estimates: s.estimates.map((e) => (e.id === id ? { ...e, ...patch } : e)), audit: log(s, by, `Estimate ${id} → ${patch.status}`),
});

export function createRequest(s, { customerId, type, orderId, note }) {
  if (s.requests.some((r) => r.orderId === orderId && !['rejected', 'completed'].includes(r.status))) throw new Error('This order already has an open request.');
  const r = { id: nextId(s.requests, 'FG-EX', 300), customerId, type, orderId, note, createdAt: now(), status: 'submitted' };
  return { ...s, requests: [r, ...s.requests] };
}

export const setRequestStatus = (s, id, status, by) => ({
  ...s, requests: s.requests.map((r) => (r.id === id ? { ...r, status } : r)), audit: log(s, by, `Request ${id} → ${status}`),
});

export const setOrderStatus = (s, id, status, by) => ({
  ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)), audit: log(s, by, `Order ${id} → ${status}`),
});
