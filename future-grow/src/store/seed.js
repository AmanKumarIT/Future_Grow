/** SAMPLE starting state for the demo. */
import { PRODUCTS, STOCK } from '../data/catalogue';
import { priceBreakup } from './pricing';

const DAY = 864e5;
const ago = (days) => new Date(Date.now() - days * DAY).toISOString();

export const SAMPLE_RATES = { '24K': 13640, '22K': 12500, '18K': 10230, '14K': 7960 };

export function createSeed() {
  const products = structuredClone(PRODUCTS);
  const stock = structuredClone(STOCK);
  const settings = { gstPercent: 3, certificateAboveCarat: null, buybackDeductionPercent: null };

  const order = (id, sku, stockId, daysAgo, status, extra = {}) => {
    const p = products.find((x) => x.sku === sku);
    const b = priceBreakup(p, SAMPLE_RATES, settings.gstPercent);
    Object.assign(stock.find((s) => s.id === stockId), { status: 'sold' });
    return {
      id, createdAt: ago(daysAgo), status, customerId: 'c1', fulfilment: 'delivery', payment: 'UPI',
      lines: [{ sku, name: p.name, stockId, huid: stock.find((s) => s.id === stockId).huid, stoneType: p.stoneType, collection: p.collection, breakup: b }],
      discount: 0, total: b.total, invoiceNo: `FG-INV-${id.slice(-4)}`, ...extra,
    };
  };

  const orders = [
    order('FG-ORD-1004', 'FG-DI-002', 'FG-DI-002-1', 2, 'shipped'),
    order('FG-ORD-1003', 'FG-GI-001', 'FG-GI-001-1', 34, 'delivered', { fulfilment: 'pickup' }),
    order('FG-ORD-1002', 'FG-ME-002', 'FG-ME-002-1', 96, 'delivered', { payment: 'Net banking' }),
    order('FG-ORD-1001', 'FG-BR-002', 'FG-BR-002-1', 171, 'delivered', { payment: 'Card' }),
  ];

  return {
    rates: { ...SAMPLE_RATES },
    rateUpdatedAt: ago(0.2),
    rateHistory: [13, 11, 9, 7, 5, 3, 1, 0].map((d, i) => ({
      at: ago(d), by: 'Sample accounts user',
      rates: Object.fromEntries(Object.entries(SAMPLE_RATES).map(([k, v]) => [k, v - [260, 190, 230, 120, 150, 60, 40, 0][i]])),
    })),
    products, stock, settings, orders,
    cart: [],
    customers: [
      { id: 'c1', name: 'Priya Sharma (sample)', phone: '9000000001', email: 'priya@example.com', address: 'Sample address, Jaipur', code: 'FG-PRIYA', referredBy: null },
      { id: 'c2', name: 'Rahul Verma (sample)', phone: '9000000002', email: 'rahul@example.com', address: '', code: 'FG-RAHUL', referredBy: 'c1' },
      { id: 'c3', name: 'Anita Iyer (sample)', phone: '9000000003', email: 'anita@example.com', address: '', code: 'FG-ANITA', referredBy: 'c1' },
    ],
    friendOrders: [
      { id: 'f1', customerId: 'c2', paidAt: ago(20), returned: false },
      { id: 'f2', customerId: 'c3', paidAt: ago(3), returned: false },
    ],
    rewards: [{ id: 'RW-1', ownerId: 'c1', friendId: 'c2', amount: 500, issuedAt: ago(12), usedOn: null }],
    estimates: [
      { id: 'FG-EST-201', customerId: 'c1', createdAt: ago(6), status: 'estimated', title: 'Bridal choker based on uploaded design', purity: '22K', weight: 42, stones: 'Coloured stones', making: 68000, total: 610000, advance: 150000, fileName: 'choker-reference.jpg', note: 'Final weight may differ slightly; billed on actual net weight.' },
    ],
    requests: [
      { id: 'FG-EX-301', type: 'exchange', customerId: 'c1', orderId: 'FG-ORD-1001', createdAt: ago(9), status: 'review', note: 'Exchange kada for a chain at the day’s gold rate.' },
    ],
    grievances: [
      { id: 'FG-GRV-501', customerId: 'c1', createdAt: ago(4), subject: 'Delivery slot was missed', detail: 'The courier did not arrive in the promised slot.', status: 'processing', history: [{ at: ago(4), text: 'Complaint received; copy sent to customer (simulated).' }, { at: ago(3), text: 'Acknowledged by grievance officer.' }], acknowledgedAt: ago(3) },
    ],
    announcement: { title: 'Festive preview', text: 'New temple designs are in the Bridal & Heritage collection.', active: true },
    audit: [{ at: ago(0.2), by: 'Sample accounts user', action: 'Gold rate updated' }],
  };
}
