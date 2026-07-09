import type { DTIStatus } from '../engine';
import { formatPercent } from '../utils/format';

const STATUS_LABEL: Record<DTIStatus, string> = {
  ok: 'В норме',
  warning: 'Близко к порогу',
  danger: 'Риск повторного дефолта',
};

interface DTIIndicatorProps {
  dtiPercent: number | null;
  dtiStatus: DTIStatus | null;
  thresholdPercent?: number;
}

export function DTIIndicator({ dtiPercent, dtiStatus, thresholdPercent = 50 }: DTIIndicatorProps) {
  if (dtiPercent === null || dtiStatus === null) {
    return (
      <div className="dti-indicator dti-hidden">
        <span className="dti-value">—</span>
        <span className="dti-label">Укажите доход заёмщика, чтобы увидеть DTI</span>
      </div>
    );
  }

  return (
    <div className={`dti-indicator dti-${dtiStatus}`}>
      <span className="dti-dot" aria-hidden="true" />
      <span className="dti-value">{formatPercent(dtiPercent)}</span>
      <span className="dti-label">
        {STATUS_LABEL[dtiStatus]} (порог {thresholdPercent}%)
      </span>
    </div>
  );
}
