import { describe, it, expect } from 'vitest';
import * as a from './actions';
import { createSeed } from './seed';
import { priceBreakup } from './pricing';

const buy = (s, sku = 'FG-BR-004') => a.placeOrder(a.addToCart(s, sku, 'Free size'), { customerId: 'c1', payment: 'UPI', fulfilment: 'pickup', lockedRates: s.rates, lockedAt: Date.now() });

describe('PRD acceptance criteria', () => {
  it('invoice matches the price breakup shown', () => {
    const s = createSeed();
    const p = s.products.find((x) => x.sku === 'FG-BR-004');
    const shown = priceBreakup(p, s.rates, s.settings.gstPercent);
    expect(buy(s).orders[0].lines[0].breakup).toEqual(shown);
    expect(shown.total).toBe(shown.goldValue + shown.stoneValue + shown.making + shown.gst);
  });
  it('a rate change updates prices and records user and time', () => {
    const s = createSeed();
    const next = a.setRates(s, { ...s.rates, '22K': 13000 }, 'Accounts');
    const p = s.products[0];
    expect(priceBreakup(p, next.rates, 3).total).toBeGreaterThan(priceBreakup(p, s.rates, 3).total);
    expect(next.rateHistory.at(-1)).toMatchObject({ by: 'Accounts' });
    expect(next.rateHistory.at(-1).at).toBeTruthy();
  });
  it('one physical piece cannot be sold twice', () => {
    const s = createSeed(); // FG-BR-004 has one piece
    const carted = a.addToCart(s, 'FG-BR-004', 'Free size');
    expect(() => a.addToCart(carted, 'FG-BR-004', 'Free size')).toThrow();
    const sold = buy(s);
    expect(() => a.addToCart(sold, 'FG-BR-004', 'Free size')).toThrow();
    expect(() => a.placeOrder({ ...sold, cart: carted.cart }, { customerId: 'c1', lockedRates: s.rates, lockedAt: Date.now() })).toThrow(/sold/);
  });
  it('expired price lock is refused', () => {
    const s = a.addToCart(createSeed(), 'FG-BR-004', 'Free size');
    expect(() => a.placeOrder(s, { customerId: 'c1', lockedRates: s.rates, lockedAt: Date.now() - 16 * 60_000 })).toThrow(/expired/);
  });
  it('referral reward: once, direct only, after 7 days, at most 5 a year', () => {
    let s = createSeed();
    expect(() => a.issueReward(s, 'c1', 'c2')).toThrow(); // already rewarded
    expect(() => a.issueReward(s, 'c1', 'c3')).toThrow(); // still in 7 days
    expect(() => a.issueReward(s, 'c2', 'c3')).toThrow(/direct/);
    s = a.issueReward(s, 'c1', 'c3', Date.now() + 8 * a.DAY);
    expect(s.rewards).toHaveLength(2);
    expect(() => a.issueReward(s, 'c1', 'c3', Date.now() + 9 * a.DAY)).toThrow();
    const full = { ...createSeed(), rewards: Array.from({ length: 5 }, (_, i) => ({ id: `RW-${i}`, ownerId: 'c1', friendId: `x${i}`, issuedAt: new Date().toISOString() })) };
    expect(() => a.issueReward(full, 'c1', 'c3', Date.now() + 8 * a.DAY)).toThrow(/limit/);
  });
  it('every complaint gets a reference, a copy note and deadlines', () => {
    const s = a.fileGrievance(createSeed(), { customerId: 'c1', subject: 'x', detail: 'y' });
    expect(s.grievances[0].id).toBe('FG-GRV-502');
    expect(s.grievances[0].history[0].text).toMatch(/copy/);
    expect(a.grievanceDeadlines(s.grievances[0]).resolveBy > new Date()).toBe(true);
  });
});
