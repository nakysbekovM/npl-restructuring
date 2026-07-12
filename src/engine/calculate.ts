import { annuityPayment, monthlyRate } from './annuity';
import { buildAmortizationSchedule, type ScheduleRow } from './schedule';
import { npv } from './npv';
import { irr, annualizeMonthlyRate } from './irr';
import { calculateDTI, classifyDTI, type DTIStatus } from './dti';
import { findBreakeven } from './breakeven';

export interface CollectionCost {
  type: 'percent' | 'fixed';
  value: number; // percent of payment (0-100) or tenge/month
}

export interface ScenarioInputs {
  principal: number;
  rate: number; // annual %, ignored (treated as 0) when noInterest is true
  noInterest: boolean;
  termMonths: number;
  writeoffAmount: number; // tenge, subtracted from principal before amortizing
  collectionCost?: CollectionCost;
}

export interface ComparisonInputs {
  scenarioA: ScenarioInputs;
  scenarioB: ScenarioInputs;
  borrowerMonthlyIncome?: number;
  discountRate: number;
  dtiThresholdPercent?: number;
}

export const DEFAULT_DTI_THRESHOLD_PERCENT = 50;
export const DEFAULT_DISCOUNT_RATE_PERCENT = 20;

export interface ScenarioResult {
  effectivePrincipal: number;
  monthlyPayment: number;
  schedule: ScheduleRow[];
  cashFlows: number[];
  npv: number;
  irrAnnualPercent: number | null;
}

export interface DTIResult {
  percent: number | null;
  status: DTIStatus | null;
}

export interface ComparisonResult {
  scenarioA: ScenarioResult;
  scenarioB: ScenarioResult;
  deltaNPV: number;
  deltaNPVPercentOfPrincipal: number;
  dtiA: DTIResult;
  dtiB: DTIResult;
  breakevenWriteoffAmountB: number | null;
}

function buildScenario(inputs: ScenarioInputs, discountMonthlyRate: number): ScenarioResult {
  const effectivePrincipal = Math.max(0, inputs.principal - inputs.writeoffAmount);
  const rate = inputs.noInterest ? 0 : inputs.rate;
  const schedule = buildAmortizationSchedule(effectivePrincipal, rate, inputs.termMonths);

  const cashFlows = schedule.map((row) => {
    let cost = 0;
    if (inputs.collectionCost) {
      cost =
        inputs.collectionCost.type === 'percent'
          ? row.payment * (inputs.collectionCost.value / 100)
          : inputs.collectionCost.value;
    }
    return row.payment - cost;
  });

  const npvValue = npv(cashFlows, discountMonthlyRate);

  const irrCashFlows = [-effectivePrincipal, ...cashFlows];
  const monthlyIrr = irr(irrCashFlows);
  const irrAnnualPercent = monthlyIrr === null ? null : annualizeMonthlyRate(monthlyIrr) * 100;

  return {
    effectivePrincipal,
    monthlyPayment: annuityPayment(effectivePrincipal, rate, inputs.termMonths),
    schedule,
    cashFlows,
    npv: npvValue,
    irrAnnualPercent,
  };
}

function dtiFor(
  scenario: ScenarioResult,
  borrowerMonthlyIncome: number | undefined,
  dtiThresholdPercent: number | undefined
): DTIResult {
  if (!borrowerMonthlyIncome || borrowerMonthlyIncome <= 0) return { percent: null, status: null };
  const percent = calculateDTI(scenario.monthlyPayment, borrowerMonthlyIncome);
  const status = classifyDTI(percent, dtiThresholdPercent ?? DEFAULT_DTI_THRESHOLD_PERCENT);
  return { percent, status };
}

export function calculateComparison(inputs: ComparisonInputs): ComparisonResult {
  const discountMonthlyRate = monthlyRate(inputs.discountRate);

  const scenarioA = buildScenario(inputs.scenarioA, discountMonthlyRate);
  const scenarioB = buildScenario(inputs.scenarioB, discountMonthlyRate);

  const deltaNPV = scenarioB.npv - scenarioA.npv;
  const baseForPercent = inputs.scenarioA.principal || inputs.scenarioB.principal;
  const deltaNPVPercentOfPrincipal = baseForPercent ? (deltaNPV / baseForPercent) * 100 : 0;

  const dtiA = dtiFor(scenarioA, inputs.borrowerMonthlyIncome, inputs.dtiThresholdPercent);
  const dtiB = dtiFor(scenarioB, inputs.borrowerMonthlyIncome, inputs.dtiThresholdPercent);

  const breakevenWriteoffAmountB = findBreakeven(
    (amount) => buildScenario({ ...inputs.scenarioB, writeoffAmount: amount }, discountMonthlyRate).npv - scenarioA.npv,
    0,
    inputs.scenarioB.principal
  );

  return {
    scenarioA,
    scenarioB,
    deltaNPV,
    deltaNPVPercentOfPrincipal,
    dtiA,
    dtiB,
    breakevenWriteoffAmountB,
  };
}
