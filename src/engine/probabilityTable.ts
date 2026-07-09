export interface ProbabilityBand {
  minDaysOverdue: number;
  maxDaysOverdue: number | null; // null = no upper bound
  recoveryProbabilityPercent: number;
}

/**
 * Placeholder values — the real thresholds/probabilities are owned by the
 * risk block and must be tunable without touching the calculation code
 * (see PRD section 10, open question on config storage).
 */
export const defaultRecoveryProbabilityTable: ProbabilityBand[] = [
  { minDaysOverdue: 0, maxDaysOverdue: 30, recoveryProbabilityPercent: 70 },
  { minDaysOverdue: 31, maxDaysOverdue: 90, recoveryProbabilityPercent: 45 },
  { minDaysOverdue: 91, maxDaysOverdue: 180, recoveryProbabilityPercent: 25 },
  { minDaysOverdue: 181, maxDaysOverdue: 360, recoveryProbabilityPercent: 12 },
  { minDaysOverdue: 361, maxDaysOverdue: null, recoveryProbabilityPercent: 5 },
];

export function lookupRecoveryProbability(
  daysOverdue: number,
  table: ProbabilityBand[] = defaultRecoveryProbabilityTable
): number {
  const band = table.find(
    (b) => daysOverdue >= b.minDaysOverdue && (b.maxDaysOverdue === null || daysOverdue <= b.maxDaysOverdue)
  );
  return band ? band.recoveryProbabilityPercent : table[table.length - 1].recoveryProbabilityPercent;
}
