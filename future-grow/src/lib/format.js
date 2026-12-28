/** Rupee amounts, Indian grouping. */
export const rupees = (v) => `₹${Math.round(Number(v) || 0).toLocaleString('en-IN')}`;
export const grams = (v) => `${Number(v).toFixed(3)} g`;
export const compactRupees = (v) => (v >= 1e5 ? `₹${+(v / 1e5).toFixed(1)}L` : v >= 1000 ? `₹${+(v / 1000).toFixed(1)}k` : `₹${v}`);
