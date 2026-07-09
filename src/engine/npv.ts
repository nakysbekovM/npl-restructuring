/**
 * cashFlows[i] is the flow at month i+1 (t starts at 1, no t=0 term here).
 */
export function npv(cashFlows: number[], monthlyDiscountRate: number): number {
  return cashFlows.reduce((sum, cf, idx) => {
    const t = idx + 1;
    return sum + cf / Math.pow(1 + monthlyDiscountRate, t);
  }, 0);
}
