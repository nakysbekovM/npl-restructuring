const tengeFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });

export function formatTenge(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return `${tengeFormatter.format(Math.round(value))} ₸`;
}

export function formatPercent(value: number | null, digits = 1): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return `${value.toFixed(digits)}%`;
}

export function formatSignedTenge(value: number): string {
  if (!Number.isFinite(value)) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${tengeFormatter.format(Math.round(value))} ₸`;
}

export function formatSignedPercent(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(digits)}%`;
}
