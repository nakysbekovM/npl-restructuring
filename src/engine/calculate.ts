import { annuityPayment, monthlyRate } from './annuity';
import { buildAmortizationSchedule, type ScheduleRow } from './schedule';
import { npv } from './npv';
import { irr, annualizeMonthlyRate } from './irr';
import { lookupRecoveryProbability } from './probabilityTable';
import { calculateDTI, classifyDTI, type DTIStatus } from './dti';
import { findBreakevenWriteoffPercent } from './breakeven';

export interface CollectionCost {
  type: 'percent' | 'fixed';
  value: number; // percent of payment (0-100) or tenge/month
}

export interface LoanInputs {
  principal: number;
  currentRate: number;
  remainingTermMonths: number;
  daysOverdue: number;
  recoveryProbabilityPercent?: number;
  writeoffPercent: number;
  newRate: number;
  newTermMonths: number;
  newScheduleProbabilityPercent?: number;
  borrowerMonthlyIncome?: number;
  discountRate: number;
  collectionCost?: CollectionCost;
  dtiThresholdPercent?: number;
}

export const DEFAULT_NEW_SCHEDULE_PROBABILITY_PERCENT = 90;
export const DEFAULT_DTI_THRESHOLD_PERCENT = 50;
export const DEFAULT_DISCOUNT_RATE_PERCENT = 20;

export interface ScenarioResult {
  principal: number;
  monthlyPayment: number;
  successProbabilityPercent: number;
  schedule: ScheduleRow[];
  cashFlows: number[];
  npv: number;
  irrAnnualPercent: number | null;
}

export interface ComparisonResult {
  scenarioA: ScenarioResult;
  scenarioB: ScenarioResult;
  deltaNPV: number;
  deltaNPVPercentOfPrincipal: number;
  dtiPercent: number | null;
  dtiStatus: DTIStatus | null;
  breakevenWriteoffPercent: number | null;
}

function buildScenario(
  principal: number,
  annualRate: number,
  termMonths: number,
  successProbabilityPercent: number,
  discountMonthlyRate: number,
  collectionCost?: CollectionCost
): ScenarioResult {
  const schedule = buildAmortizationSchedule(principal, annualRate, termMonths);
  const probability = successProbabilityPercent / 100;

  const cashFlows = schedule.map((row) => {
    let cost = 0;
    if (collectionCost) {
      cost =
        collectionCost.type === 'percent'
          ? row.payment * (collectionCost.value / 100)
          : collectionCost.value;
    }
    return row.payment * probability - cost;
  });

  const npvValue = npv(cashFlows, discountMonthlyRate);

  const irrCashFlows = [-principal, ...cashFlows];
  const monthlyIrr = irr(irrCashFlows);
  const irrAnnualPercent = monthlyIrr === null ? null : annualizeMonthlyRate(monthlyIrr) * 100;

  return {
    principal,
    monthlyPayment: annuityPayment(principal, annualRate, termMonths),
    successProbabilityPercent,
    schedule,
    cashFlows,
    npv: npvValue,
    irrAnnualPercent,
  };
}

export function calculateComparison(inputs: LoanInputs): ComparisonResult {
  const discountMonthlyRate = monthlyRate(inputs.discountRate);
  const recoveryProbabilityUsed =
    inputs.recoveryProbabilityPercent ?? lookupRecoveryProbability(inputs.daysOverdue);
  const newScheduleProbabilityUsed =
    inputs.newScheduleProbabilityPercent ?? DEFAULT_NEW_SCHEDULE_PROBABILITY_PERCENT;

  const scenarioA = buildScenario(
    inputs.principal,
    inputs.currentRate,
    inputs.remainingTermMonths,
    recoveryProbabilityUsed,
    discountMonthlyRate,
    inputs.collectionCost
  );

  const principalB = inputs.principal * (1 - inputs.writeoffPercent / 100);
  const scenarioB = buildScenario(
    principalB,
    inputs.newRate,
    inputs.newTermMonths,
    newScheduleProbabilityUsed,
    discountMonthlyRate
  );

  const deltaNPV = scenarioB.npv - scenarioA.npv;
  const deltaNPVPercentOfPrincipal =
    inputs.principal !== 0 ? (deltaNPV / inputs.principal) * 100 : 0;

  let dtiPercent: number | null = null;
  let dtiStatus: DTIStatus | null = null;
  if (inputs.borrowerMonthlyIncome && inputs.borrowerMonthlyIncome > 0) {
    dtiPercent = calculateDTI(scenarioB.monthlyPayment, inputs.borrowerMonthlyIncome);
    dtiStatus = classifyDTI(dtiPercent, inputs.dtiThresholdPercent ?? DEFAULT_DTI_THRESHOLD_PERCENT);
  }

  const breakevenWriteoffPercent = findBreakevenWriteoffPercent((writeoffPercent) => {
    const p = inputs.principal * (1 - writeoffPercent / 100);
    const scenario = buildScenario(
      p,
      inputs.newRate,
      inputs.newTermMonths,
      newScheduleProbabilityUsed,
      discountMonthlyRate
    );
    return scenario.npv - scenarioA.npv;
  });

  return {
    scenarioA,
    scenarioB,
    deltaNPV,
    deltaNPVPercentOfPrincipal,
    dtiPercent,
    dtiStatus,
    breakevenWriteoffPercent,
  };
}
