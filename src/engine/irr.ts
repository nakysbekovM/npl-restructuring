/**
 * cashFlows[0] is the flow at t=0 (typically the negative outlay),
 * cashFlows[i] for i>0 is the flow at month i.
 */
function npvAtRate(cashFlows: number[], rate: number): number {
  return cashFlows.reduce((sum, cf, t) => sum + cf / Math.pow(1 + rate, t), 0);
}

function npvDerivativeAtRate(cashFlows: number[], rate: number): number {
  return cashFlows.reduce((sum, cf, t) => {
    if (t === 0) return sum;
    return sum - (t * cf) / Math.pow(1 + rate, t + 1);
  }, 0);
}

function bisectionIRR(cashFlows: number[]): number | null {
  let low = -0.99;
  let high = 10;
  let fLow = npvAtRate(cashFlows, low);
  const fHigh = npvAtRate(cashFlows, high);
  if (fLow === 0) return low;
  if (fHigh === 0) return high;
  if (fLow * fHigh > 0) return null; // no sign change in bracket, can't solve

  for (let i = 0; i < 200; i++) {
    const mid = (low + high) / 2;
    const fMid = npvAtRate(cashFlows, mid);
    if (Math.abs(fMid) < 1e-9) return mid;
    if (fLow * fMid < 0) {
      high = mid;
    } else {
      low = mid;
      fLow = fMid;
    }
  }
  return (low + high) / 2;
}

/**
 * Solves for the monthly rate r such that NPV(cashFlows, r) = 0.
 * Tries Newton-Raphson first, falls back to bisection.
 * Returns null when the cash flow sign never changes (no real IRR).
 */
export function irr(cashFlows: number[], guess = 0.1): number | null {
  const hasPositive = cashFlows.some((cf) => cf > 0);
  const hasNegative = cashFlows.some((cf) => cf < 0);
  if (!hasPositive || !hasNegative) return null;

  let rate = guess;
  for (let i = 0; i < 100; i++) {
    const value = npvAtRate(cashFlows, rate);
    const derivative = npvDerivativeAtRate(cashFlows, rate);
    if (Math.abs(derivative) < 1e-12) break;
    const nextRate = rate - value / derivative;
    if (!Number.isFinite(nextRate) || nextRate <= -1) break;
    if (Math.abs(nextRate - rate) < 1e-9) return nextRate;
    rate = nextRate;
  }

  return bisectionIRR(cashFlows);
}

export function annualizeMonthlyRate(monthlyDecimalRate: number): number {
  return Math.pow(1 + monthlyDecimalRate, 12) - 1;
}
