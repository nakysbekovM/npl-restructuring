import type { CollectionCost, LoanInputs } from './engine';

export interface FormState {
  principal: string;
  currentRate: string;
  remainingTermMonths: string;
  daysOverdue: string;
  recoveryProbability: string; // empty = auto from table
  writeoffPercent: number; // slider, always a number
  newRate: string;
  newTermMonths: string;
  newScheduleProbability: string; // empty = default
  borrowerMonthlyIncome: string; // empty = DTI block hidden
  discountRate: string;
  collectionCostType: CollectionCost['type'];
  collectionCostValue: string;
}

export const initialFormState: FormState = {
  principal: '3000000',
  currentRate: '24',
  remainingTermMonths: '24',
  daysOverdue: '120',
  recoveryProbability: '',
  writeoffPercent: 20,
  newRate: '15',
  newTermMonths: '36',
  newScheduleProbability: '',
  borrowerMonthlyIncome: '350000',
  discountRate: '20',
  collectionCostType: 'fixed',
  collectionCostValue: '0',
};

function toNumber(value: string): number | undefined {
  if (value.trim() === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export interface ValidationErrors {
  [field: string]: string;
}

export function validate(form: FormState): ValidationErrors {
  const errors: ValidationErrors = {};

  const principal = toNumber(form.principal);
  if (principal === undefined || principal <= 0) errors.principal = 'Введите сумму больше 0';

  const currentRate = toNumber(form.currentRate);
  if (currentRate === undefined || currentRate < 0) errors.currentRate = 'Ставка не может быть отрицательной';

  const remainingTermMonths = toNumber(form.remainingTermMonths);
  if (remainingTermMonths === undefined || remainingTermMonths <= 0 || !Number.isInteger(remainingTermMonths)) {
    errors.remainingTermMonths = 'Введите целое число месяцев больше 0';
  }

  const daysOverdue = toNumber(form.daysOverdue);
  if (daysOverdue === undefined || daysOverdue < 0 || !Number.isInteger(daysOverdue)) {
    errors.daysOverdue = 'Введите целое число дней, 0 или больше';
  }

  const newRate = toNumber(form.newRate);
  if (newRate === undefined || newRate < 0) errors.newRate = 'Ставка не может быть отрицательной';

  const newTermMonths = toNumber(form.newTermMonths);
  if (newTermMonths === undefined || newTermMonths <= 0 || !Number.isInteger(newTermMonths)) {
    errors.newTermMonths = 'Введите целое число месяцев больше 0';
  }

  const discountRate = toNumber(form.discountRate);
  if (discountRate === undefined || discountRate < 0) errors.discountRate = 'Ставка не может быть отрицательной';

  const recoveryProbability = toNumber(form.recoveryProbability);
  if (form.recoveryProbability.trim() !== '' && (recoveryProbability === undefined || recoveryProbability < 0 || recoveryProbability > 100)) {
    errors.recoveryProbability = 'Введите значение от 0 до 100';
  }

  const newScheduleProbability = toNumber(form.newScheduleProbability);
  if (form.newScheduleProbability.trim() !== '' && (newScheduleProbability === undefined || newScheduleProbability < 0 || newScheduleProbability > 100)) {
    errors.newScheduleProbability = 'Введите значение от 0 до 100';
  }

  const borrowerMonthlyIncome = toNumber(form.borrowerMonthlyIncome);
  if (form.borrowerMonthlyIncome.trim() !== '' && (borrowerMonthlyIncome === undefined || borrowerMonthlyIncome < 0)) {
    errors.borrowerMonthlyIncome = 'Доход не может быть отрицательным';
  }

  const collectionCostValue = toNumber(form.collectionCostValue);
  if (collectionCostValue === undefined || collectionCostValue < 0) {
    errors.collectionCostValue = 'Значение не может быть отрицательным';
  }

  return errors;
}

export function toLoanInputs(form: FormState): LoanInputs | null {
  const errors = validate(form);
  if (Object.keys(errors).length > 0) return null;

  const collectionCostValue = toNumber(form.collectionCostValue) ?? 0;

  return {
    principal: toNumber(form.principal)!,
    currentRate: toNumber(form.currentRate)!,
    remainingTermMonths: toNumber(form.remainingTermMonths)!,
    daysOverdue: toNumber(form.daysOverdue)!,
    recoveryProbabilityPercent: toNumber(form.recoveryProbability),
    writeoffPercent: form.writeoffPercent,
    newRate: toNumber(form.newRate)!,
    newTermMonths: toNumber(form.newTermMonths)!,
    newScheduleProbabilityPercent: toNumber(form.newScheduleProbability),
    borrowerMonthlyIncome: toNumber(form.borrowerMonthlyIncome),
    discountRate: toNumber(form.discountRate)!,
    collectionCost:
      collectionCostValue > 0
        ? { type: form.collectionCostType, value: collectionCostValue }
        : undefined,
  };
}
