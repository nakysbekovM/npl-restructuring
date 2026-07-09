export function monthlyRate(annualRatePercent: number): number {
  return annualRatePercent / 100 / 12;
}

export function annuityPayment(
  principal: number,
  annualRatePercent: number,
  termMonths: number
): number {
  if (termMonths <= 0 || principal <= 0) return 0;
  const r = monthlyRate(annualRatePercent);
  if (r === 0) return principal / termMonths;
  return (principal * r) / (1 - Math.pow(1 + r, -termMonths));
}
