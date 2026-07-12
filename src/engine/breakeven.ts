/**
 * Finds x in [low, high] at which objective(x) = 0, by bisection.
 * Used to find the write-off amount (tenge) at which deltaNPV(A, B) = 0.
 * Returns null if the objective doesn't change sign across [low, high].
 */
export function findBreakeven(
  objective: (x: number) => number,
  low: number,
  high: number,
  tolerance = 1
): number | null {
  let fLow = objective(low);
  let fHigh = objective(high);
  if (fLow === 0) return low;
  if (fHigh === 0) return high;
  if (fLow * fHigh > 0) return null;

  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    const fMid = objective(mid);
    if (Math.abs(fMid) < tolerance || high - low < 1e-4) return mid;
    if (fLow * fMid < 0) {
      high = mid;
      fHigh = fMid;
    } else {
      low = mid;
      fLow = fMid;
    }
  }
  return (low + high) / 2;
}
