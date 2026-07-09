export type DTIStatus = 'ok' | 'warning' | 'danger';

export function calculateDTI(newMonthlyPayment: number, borrowerMonthlyIncome: number): number {
  if (borrowerMonthlyIncome <= 0) return Infinity;
  return (newMonthlyPayment / borrowerMonthlyIncome) * 100;
}

export function classifyDTI(dtiPercent: number, thresholdPercent = 50): DTIStatus {
  if (dtiPercent <= thresholdPercent * 0.8) return 'ok';
  if (dtiPercent <= thresholdPercent) return 'warning';
  return 'danger';
}
