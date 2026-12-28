/** SAMPLE catalogue. Every name, weight, price and HUID here is made up. */
export const COLLECTIONS = [
  { id: 'bridal', name: 'Bridal & Heritage', blurb: 'Traditional and temple designs in 22 karat gold.' },
  { id: 'diamond', name: 'Everyday Diamond', blurb: 'Certified natural diamonds in 18 and 14 karat gold.' },
  { id: 'mens', name: 'Men’s Collection', blurb: 'Chains, bracelets, kadas and signet rings.' },
  { id: 'gifting', name: 'Gifting', blurb: 'Hallmarked coins and bars, children’s jewellery, festive gifts.' },
];

const pct = (value) => ({ type: 'percent', value });
const flat = (value) => ({ type: 'fixed', value });

// [sku, name, collection, kind, purity, grossWt, netWt, stoneType, stoneValue, making, gender, occasion, sizes, pieces]
const ROWS = [
  ['FG-BR-001', 'Lakshmi Temple Necklace Set', 'bridal', 'necklace', '22K', 62.4, 58.2, 'Coloured stone', 14500, pct(14), 'Women', 'Wedding', ['Free size'], 2],
  ['FG-BR-002', 'Peacock Heritage Kada', 'bridal', 'bangle', '22K', 34.8, 34.8, 'None', 0, pct(12), 'Women', 'Wedding', ['2.4', '2.6', '2.8'], 2],
  ['FG-BR-003', 'Kundan Maang Tikka', 'bridal', 'pendant', '22K', 11.2, 9.6, 'Coloured stone', 6200, pct(16), 'Women', 'Wedding', ['Free size'], 2],
  ['FG-BR-004', 'Haath Phool Pair', 'bridal', 'bangle', '22K', 26.5, 25.1, 'Coloured stone', 4800, pct(15), 'Women', 'Festive', ['Free size'], 1],
  ['FG-DI-001', 'Classic Solitaire Ring', 'diamond', 'ring', '18K', 3.6, 3.5, 'Natural diamond', 68000, flat(3500), 'Women', 'Engagement', ['10', '12', '14'], 2],
  ['FG-DI-002', 'Petite Diamond Studs', 'diamond', 'earring', '18K', 2.4, 2.3, 'Natural diamond', 31000, flat(2200), 'Women', 'Daily wear', ['One size'], 3],
  ['FG-DI-003', 'Halo Drop Pendant', 'diamond', 'pendant', '14K', 2.1, 2.0, 'Natural diamond', 22500, flat(1800), 'Women', 'Daily wear', ['One size'], 2],
  ['FG-DI-004', 'Seven Stone Band', 'diamond', 'ring', '14K', 2.9, 2.8, 'Natural diamond', 27800, flat(2400), 'Women', 'Anniversary', ['11', '13', '15'], 2],
  ['FG-ME-001', 'Rope Link Chain', 'mens', 'necklace', '22K', 18.2, 18.2, 'None', 0, pct(9), 'Men', 'Daily wear', ['20 in', '22 in'], 3],
  ['FG-ME-002', 'Bold Signet Ring', 'mens', 'ring', '22K', 7.4, 7.4, 'None', 0, pct(10), 'Men', 'Daily wear', ['18', '20', '22'], 2],
  ['FG-ME-003', 'Curb Bracelet', 'mens', 'bangle', '18K', 14.6, 14.6, 'None', 0, pct(11), 'Men', 'Festive', ['8 in'], 2],
  ['FG-GI-001', 'Gold Coin 5 g', 'gifting', 'coin', '24K', 5, 5, 'None', 0, flat(450), 'Unisex', 'Festive', ['5 g'], 6],
  ['FG-GI-002', 'Gold Bar 10 g', 'gifting', 'bar', '24K', 10, 10, 'None', 0, flat(700), 'Unisex', 'Gifting', ['10 g'], 4],
  ['FG-GI-003', 'Children’s Nazariya Bracelet', 'gifting', 'bangle', '22K', 4.2, 3.8, 'Coloured stone', 600, pct(12), 'Kids', 'Gifting', ['Kids'], 3],
];

const DIAMOND_SPECS = {
  'FG-DI-001': { carat: 0.5, colour: 'F', clarity: 'VS1', cut: 'Excellent' },
  'FG-DI-002': { carat: 0.3, colour: 'G', clarity: 'VS2', cut: 'Very good' },
  'FG-DI-003': { carat: 0.22, colour: 'G', clarity: 'SI1', cut: 'Very good' },
  'FG-DI-004': { carat: 0.28, colour: 'H', clarity: 'VS2', cut: 'Very good' },
};

export const PRODUCTS = ROWS.map(([sku, name, collection, kind, purity, grossWt, netWt, stoneType, stoneValue, making, gender, occasion, sizes]) => ({
  sku, name, collection, kind, purity, grossWt, netWt, stoneType, stoneValue, making, gender, occasion, sizes,
  diamond: DIAMOND_SPECS[sku] ? { ...DIAMOND_SPECS[sku], certificate: `SAMPLE-CERT-${sku.slice(-3)}` } : null,
  published: true,
}));

/** One row per physical piece, so a piece can only be sold once. */
export const STOCK = ROWS.flatMap((row, r) =>
  Array.from({ length: row[13] }, (_, i) => ({
    id: `${row[0]}-${i + 1}`,
    sku: row[0],
    huid: `S${String(r + 1).padStart(2, '0')}X${String(i + 1).padStart(2, '0')}`,
    status: 'available',
  })),
);
