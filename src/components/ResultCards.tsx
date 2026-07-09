import type { ComparisonResult } from '../engine';
import { formatPercent, formatSignedPercent, formatSignedTenge, formatTenge } from '../utils/format';
import { DTIIndicator } from './DTIIndicator';

interface ResultCardsProps {
  result: ComparisonResult;
}

export function ResultCards({ result }: ResultCardsProps) {
  const deltaPositive = result.deltaNPV >= 0;

  return (
    <div className="result-cards">
      <div className="card">
        <span className="card-label">NPV, сценарий А (взыскание)</span>
        <span className="card-value">{formatTenge(result.scenarioA.npv)}</span>
      </div>
      <div className="card">
        <span className="card-label">NPV, сценарий Б (реструктуризация)</span>
        <span className="card-value">{formatTenge(result.scenarioB.npv)}</span>
      </div>
      <div className={`card card-highlight ${deltaPositive ? 'card-positive' : 'card-negative'}`}>
        <span className="card-label">ΔNPV (Б − А)</span>
        <span className="card-value">{formatSignedTenge(result.deltaNPV)}</span>
        <span className="card-sub">{formatSignedPercent(result.deltaNPVPercentOfPrincipal)} от остатка долга</span>
      </div>
      <div className="card">
        <span className="card-label">IRR, сценарий А</span>
        <span className="card-value">{formatPercent(result.scenarioA.irrAnnualPercent)}</span>
      </div>
      <div className="card">
        <span className="card-label">IRR, сценарий Б</span>
        <span className="card-value">{formatPercent(result.scenarioB.irrAnnualPercent)}</span>
      </div>
      <div className="card">
        <span className="card-label">DTI после реструктуризации</span>
        <DTIIndicator dtiPercent={result.dtiPercent} dtiStatus={result.dtiStatus} />
      </div>
      <div className="card">
        <span className="card-label">Точка безубыточности по списанию</span>
        <span className="card-value">
          {result.breakevenWriteoffPercent === null ? 'не найдена в диапазоне 0–100%' : formatPercent(result.breakevenWriteoffPercent)}
        </span>
      </div>
    </div>
  );
}
