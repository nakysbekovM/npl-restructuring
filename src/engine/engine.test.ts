import { describe, it, expect } from 'vitest';
import { annuityPayment } from './annuity';
import { buildAmortizationSchedule } from './schedule';
import { npv } from './npv';
import { irr, annualizeMonthlyRate } from './irr';
import { calculateDTI, classifyDTI } from './dti';
import { findBreakeven } from './breakeven';
import { calculateComparison, type ScenarioInputs } from './calculate';

describe('annuityPayment', () => {
  it('matches a known reference value (3M tenge, 24%, 24mo)', () => {
    expect(annuityPayment(3_000_000, 24, 24)).toBeCloseTo(158_613.29, 0);
  });

  it('reduces to P/n when rate is 0 (edge case)', () => {
    expect(annuityPayment(120_000, 0, 12)).toBe(10_000);
  });

  it('returns 0 for a zero or negative term (edge case)', () => {
    expect(annuityPayment(100_000, 10, 0)).toBe(0);
    expect(annuityPayment(100_000, 10, -5)).toBe(0);
  });
});

describe('buildAmortizationSchedule', () => {
  it('produces a schedule that fully amortizes to zero, 3-month hand-checked case', () => {
    const rows = buildAmortizationSchedule(100_000, 12, 3);
    expect(rows).toHaveLength(3);
    expect(rows[0].interest).toBeCloseTo(1000, 2);
    expect(rows[0].principalPaid).toBeCloseTo(33_002.21, 1);
    expect(rows[1].remainingPrincipal).toBeCloseTo(33_665.56, 1);
    expect(rows[2].remainingPrincipal).toBeCloseTo(0, 6);
  });

  it('returns an empty schedule for zero term (edge case)', () => {
    expect(buildAmortizationSchedule(100_000, 10, 0)).toEqual([]);
  });
});

describe('npv', () => {
  it('sums cash flows undiscounted when the rate is 0 (edge case)', () => {
    expect(npv([100, 100, 100], 0)).toBeCloseTo(300, 6);
  });

  it('matches hand calculation for a known 2-period cash flow', () => {
    expect(npv([110, 121], 0.1)).toBeCloseTo(200, 6);
  });
});

describe('irr', () => {
  it('recovers a known monthly rate: invest 100, receive 110 next month -> 10%/mo', () => {
    const monthly = irr([-100, 110]);
    expect(monthly).not.toBeNull();
    expect(monthly!).toBeCloseTo(0.1, 6);
    expect(annualizeMonthlyRate(monthly!) * 100).toBeCloseTo((Math.pow(1.1, 12) - 1) * 100, 3);
  });

  it('returns null when all cash flows share the same sign (no real IRR)', () => {
    expect(irr([100, 100, 100])).toBeNull();
  });
});

describe('DTI', () => {
  it('computes payment/income ratio', () => {
    expect(calculateDTI(83_200, 350_000)).toBeCloseTo(23.77, 1);
  });

  it('classifies ok/warning/danger relative to a 50% threshold', () => {
    expect(classifyDTI(30, 50)).toBe('ok');
    expect(classifyDTI(45, 50)).toBe('warning');
    expect(classifyDTI(60, 50)).toBe('danger');
  });
});

describe('findBreakeven', () => {
  it('finds the root of a simple linear function', () => {
    const result = findBreakeven((x) => 40 - x, 0, 100, 0.01);
    expect(result).not.toBeNull();
    expect(result!).toBeCloseTo(40, 1);
  });

  it('returns null when there is no sign change in range', () => {
    expect(findBreakeven((x) => x + 10, 0, 100)).toBeNull();
  });
});

describe('calculateComparison (integration, symmetric restructuring scenarios)', () => {
  const scenarioA: ScenarioInputs = {
    principal: 3_000_000,
    rate: 24,
    noInterest: false,
    termMonths: 24,
    writeoffAmount: 0,
  };
  const scenarioB: ScenarioInputs = {
    principal: 3_000_000,
    rate: 15,
    noInterest: false,
    termMonths: 36,
    writeoffAmount: 600_000, // 20% of principal
  };
  const baseInputs = {
    scenarioA,
    scenarioB,
    borrowerMonthlyIncome: 350_000,
    discountRate: 20,
  };

  it('applies the write-off amount before amortizing, and matches a known payment', () => {
    const result = calculateComparison(baseInputs);
    expect(result.scenarioB.effectivePrincipal).toBe(2_400_000);
    expect(result.scenarioB.monthlyPayment).toBeCloseTo(83_196.79, 0);
  });

  it('treats scenario A and B symmetrically (same builder, no probability weighting)', () => {
    const result = calculateComparison(baseInputs);
    expect(result.scenarioA.effectivePrincipal).toBe(3_000_000);
    expect(result.scenarioA.monthlyPayment).toBeCloseTo(158_613.29, 0);
  });

  it('computes DTI for both scenarios independently', () => {
    const result = calculateComparison(baseInputs);
    expect(result.dtiA.percent).not.toBeNull();
    expect(result.dtiB.percent).toBeCloseTo(23.77, 1);
    expect(result.dtiB.status).toBe('ok');
  });

  it('hides DTI for both scenarios when income is not provided (edge case)', () => {
    const { borrowerMonthlyIncome, ...withoutIncome } = baseInputs;
    const result = calculateComparison(withoutIncome);
    expect(result.dtiA.percent).toBeNull();
    expect(result.dtiB.percent).toBeNull();
  });

  it('forces the rate to 0 when noInterest is set, regardless of the rate value', () => {
    const result = calculateComparison({
      ...baseInputs,
      scenarioA: { ...scenarioA, noInterest: true, rate: 999 },
    });
    expect(result.scenarioA.monthlyPayment).toBeCloseTo(3_000_000 / 24, 6);
  });

  it('handles a 0% discount rate without error (edge case)', () => {
    const result = calculateComparison({ ...baseInputs, discountRate: 0 });
    expect(Number.isFinite(result.scenarioA.npv)).toBe(true);
    expect(Number.isFinite(result.scenarioB.npv)).toBe(true);
  });

  it('clamps effective principal at 0 when write-off exceeds principal', () => {
    const result = calculateComparison({
      ...baseInputs,
      scenarioB: { ...scenarioB, writeoffAmount: 10_000_000 },
    });
    expect(result.scenarioB.effectivePrincipal).toBe(0);
    expect(result.scenarioB.monthlyPayment).toBe(0);
  });

  it('finds a write-off amount for B that equalizes NPV with A when one exists', () => {
    const result = calculateComparison(baseInputs);
    if (result.breakevenWriteoffAmountB !== null) {
      const atBreakeven = calculateComparison({
        ...baseInputs,
        scenarioB: { ...scenarioB, writeoffAmount: result.breakevenWriteoffAmountB },
      });
      expect(Math.abs(atBreakeven.deltaNPV)).toBeLessThan(50);
    }
  });

  it('applies collection costs only when provided (optional per scenario)', () => {
    const withCost = calculateComparison({
      ...baseInputs,
      scenarioA: { ...scenarioA, collectionCost: { type: 'fixed', value: 5000 } },
    });
    const withoutCost = calculateComparison(baseInputs);
    expect(withCost.scenarioA.npv).toBeLessThan(withoutCost.scenarioA.npv);
  });
});
