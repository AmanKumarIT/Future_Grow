/**
 * PRD section 5. Gold value = net weight x the day's rate for that purity;
 * plus stones, plus making charges, plus GST. Totals round to the rupee.
 */
export function makingCharge(product, goldValue) {
  const { type, value } = product.making;
  return type === 'percent' ? (goldValue * value) / 100 : value;
}

export function priceBreakup(product, rates, gstPercent) {
  const goldValue = Math.round(product.netWt * rates[product.purity]);
  const stoneValue = Math.round(product.stoneValue || 0);
  const making = Math.round(makingCharge(product, goldValue));
  const gst = Math.round(((goldValue + stoneValue + making) * gstPercent) / 100);
  return {
    rate: rates[product.purity], netWt: product.netWt, purity: product.purity,
    goldValue, stoneValue, making, gst, gstPercent,
    total: goldValue + stoneValue + making + gst,
  };
}

/** Sum of several breakups, for carts and invoices. */
export const totalOf = (breakups) => breakups.reduce((sum, b) => sum + b.total, 0);
