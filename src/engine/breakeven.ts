/**
 * Finds the write-off percent (0-100) at which deltaNPV(writeoffPercent) = 0,
 * by bisection over the supplied objective function.
 * Returns null if deltaNPV doesn't change sign across [low, high].
 */
export function findBreakevenWriteoffPercent(
  deltaNPVAt: (writeoffPercent: number) => number,
  low = 0,
  high = 100,
  tolerance = 1
): number | null {
  let fLow = deltaNPVAt(low);
  let fHigh = deltaNPVAt(high);
  if (fLow === 0) return low;
  if (fHigh === 0) return high;
  if (fLow * fHigh > 0) return null;

  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    const fMid = deltaNPVAt(mid);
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
