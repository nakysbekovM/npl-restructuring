import type { CollectionCost, ComparisonInputs, ScenarioInputs } from './engine';

export interface ScenarioFormState {
  principal: string;
  rate: string;
  noInterest: boolean;
  termMonths: string;
  daysOverdue: string; // informational only — not used in the calculation
  writeoffAmount: string;
  collectionCostEnabled: boolean;
  collectionCostType: CollectionCost['type'];
  collectionCostValue: string;
}

export interface FormState {
  scenarioA: ScenarioFormState;
  scenarioB: ScenarioFormState;
  borrowerMonthlyIncome: string;
  discountRate: string;
}

const initialScenarioA: ScenarioFormState = {
  principal: '3000000',
  rate: '18',
  noInterest: false,
  termMonths: '24',
  daysOverdue: '120',
  writeoffAmount: '0',
  collectionCostEnabled: false,
  collectionCostType: 'fixed',
  collectionCostValue: '0',
};

const initialScenarioB: ScenarioFormState = {
  principal: '3000000',
  rate: '15',
  noInterest: false,
  termMonths: '36',
  daysOverdue: '120',
  writeoffAmount: '600000',
  collectionCostEnabled: false,
  collectionCostType: 'fixed',
  collectionCostValue: '0',
};

export const initialFormState: FormState = {
  scenarioA: initialScenarioA,
  scenarioB: initialScenarioB,
  borrowerMonthlyIncome: '350000',
  discountRate: '20',
};

function toNumber(value: string): number | undefined {
  if (value.trim() === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export interface ValidationErrors {
  scenarioA: { [field: string]: string };
  scenarioB: { [field: string]: string };
  shared: { [field: string]: string };
}

function validateScenario(form: ScenarioFormState): { [field: string]: string } {
  const errors: { [field: string]: string } = {};

  const principal = toNumber(form.principal);
  if (principal === undefined || principal <= 0) errors.principal = 'Введите сумму больше 0';

  if (!form.noInterest) {
    const rate = toNumber(form.rate);
    if (rate === undefined || rate < 0) errors.rate = 'Ставка не может быть отрицательной';
  }

  const termMonths = toNumber(form.termMonths);
  if (termMonths === undefined || termMonths <= 0 || !Number.isInteger(termMonths)) {
    errors.termMonths = 'Введите целое число месяцев больше 0';
  }

  const daysOverdue = toNumber(form.daysOverdue);
  if (form.daysOverdue.trim() !== '' && (daysOverdue === undefined || daysOverdue < 0 || !Number.isInteger(daysOverdue))) {
    errors.daysOverdue = 'Введите целое число дней, 0 или больше';
  }

  const writeoffAmount = toNumber(form.writeoffAmount);
  if (writeoffAmount === undefined || writeoffAmount < 0) {
    errors.writeoffAmount = 'Сумма списания не может быть отрицательной';
  } else if (principal !== undefined && writeoffAmount > principal) {
    errors.writeoffAmount = 'Сумма списания не может превышать остаток долга';
  }

  if (form.collectionCostEnabled) {
    const collectionCostValue = toNumber(form.collectionCostValue);
    if (collectionCostValue === undefined || collectionCostValue < 0) {
      errors.collectionCostValue = 'Значение не может быть отрицательным';
    }
  }

  return errors;
}

export function validate(form: FormState): ValidationErrors {
  const shared: { [field: string]: string } = {};

  const discountRate = toNumber(form.discountRate);
  if (discountRate === undefined || discountRate < 0) shared.discountRate = 'Ставка не может быть отрицательной';

  const borrowerMonthlyIncome = toNumber(form.borrowerMonthlyIncome);
  if (form.borrowerMonthlyIncome.trim() !== '' && (borrowerMonthlyIncome === undefined || borrowerMonthlyIncome < 0)) {
    shared.borrowerMonthlyIncome = 'Доход не может быть отрицательным';
  }

  return {
    scenarioA: validateScenario(form.scenarioA),
    scenarioB: validateScenario(form.scenarioB),
    shared,
  };
}

function hasErrors(errors: ValidationErrors): boolean {
  return (
    Object.keys(errors.scenarioA).length > 0 ||
    Object.keys(errors.scenarioB).length > 0 ||
    Object.keys(errors.shared).length > 0
  );
}

function toScenarioInputs(form: ScenarioFormState): ScenarioInputs {
  const collectionCostValue = toNumber(form.collectionCostValue) ?? 0;
  return {
    principal: toNumber(form.principal)!,
    rate: toNumber(form.rate) ?? 0,
    noInterest: form.noInterest,
    termMonths: toNumber(form.termMonths)!,
    writeoffAmount: toNumber(form.writeoffAmount) ?? 0,
    collectionCost:
      form.collectionCostEnabled && collectionCostValue > 0
        ? { type: form.collectionCostType, value: collectionCostValue }
        : undefined,
  };
}

export function toComparisonInputs(form: FormState): ComparisonInputs | null {
  const errors = validate(form);
  if (hasErrors(errors)) return null;

  return {
    scenarioA: toScenarioInputs(form.scenarioA),
    scenarioB: toScenarioInputs(form.scenarioB),
    borrowerMonthlyIncome: toNumber(form.borrowerMonthlyIncome),
    discountRate: toNumber(form.discountRate)!,
  };
}
