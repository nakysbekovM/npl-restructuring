import { annuityPayment, monthlyRate } from './annuity';

export interface ScheduleRow {
  month: number;
  payment: number;
  interest: number;
  principalPaid: number;
  remainingPrincipal: number;
}

export function buildAmortizationSchedule(
  principal: number,
  annualRatePercent: number,
  termMonths: number
): ScheduleRow[] {
  if (termMonths <= 0 || principal <= 0) return [];

  const r = monthlyRate(annualRatePercent);
  const payment = annuityPayment(principal, annualRatePercent, termMonths);
  const rows: ScheduleRow[] = [];
  let remaining = principal;

  for (let month = 1; month <= termMonths; month++) {
    const interest = remaining * r;
    let principalPaid = payment - interest;
    let actualPayment = payment;

    // Last payment absorbs rounding drift so the schedule ends at exactly zero.
    if (month === termMonths) {
      principalPaid = remaining;
      actualPayment = principalPaid + interest;
    }

    remaining = Math.max(0, remaining - principalPaid);
    rows.push({
      month,
      payment: actualPayment,
      interest,
      principalPaid,
      remainingPrincipal: remaining,
    });
  }

  return rows;
}
