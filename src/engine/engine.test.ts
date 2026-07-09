import { describe, it, expect } from 'vitest';
import { annuityPayment } from './annuity';
import { buildAmortizationSchedule } from './schedule';
import { npv } from './npv';
import { irr, annualizeMonthlyRate } from './irr';
import { lookupRecoveryProbability } from './probabilityTable';
import { calculateDTI, classifyDTI } from './dti';
import { findBreakevenWriteoffPercent } from './breakeven';
import { calculateComparison } from './calculate';

describe('annuityPayment', () => {
  it('matches PRD illustrative example, scenario A (3M tenge, 24%, 24mo)', () => {
    expect(annuityPayment(3_000_000, 24, 24)).toBeCloseTo(158_613.29, 0);
  });

  it('matches PRD illustrative example, scenario B (2.4M tenge, 15%, 36mo)', () => {
    expect(annuityPayment(2_400_000, 15, 36)).toBeCloseTo(83_196.79, 0);
  });

  it('reduces to P/n when rate is 0 (edge case from PRD section 10)', () => {
    expect(annuityPayment(120_000, 0, 12)).toBe(10_000);
  });

  it('returns 0 for a zero or negative term (edge case from PRD section 10)', () => {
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
    const totalPrincipalPaid = rows.reduce((s, r) => s + r.principalPaid, 0);
    expect(totalPrincipalPaid).toBeCloseTo(100_000, 6);
  });

  it('returns an empty schedule for zero term (edge case)', () => {
    expect(buildAmortizationSchedule(100_000, 10, 0)).toEqual([]);
  });
});

describe('npv', () => {
  it('sums cash flows undiscounted when the rate is 0 (edge case from PRD section 10)', () => {
    expect(npv([100, 100, 100], 0)).toBeCloseTo(300, 6);
  });

  it('matches hand calculation for a known 2-period cash flow', () => {
    // 110 at t=1, 121 at t=2, discounted at 10%/month -> 100 + 100 = 200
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

describe('lookupRecoveryProbability', () => {
  it('picks the band matching days overdue', () => {
    expect(lookupRecoveryProbability(15)).toBe(70);
    expect(lookupRecoveryProbability(45)).toBe(45);
    expect(lookupRecoveryProbability(500)).toBe(5);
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

describe('findBreakevenWriteoffPercent', () => {
  it('finds the root of a simple linear function', () => {
    // deltaNPV(x) = 40 - x -> root at x = 40
    const result = findBreakevenWriteoffPercent((x) => 40 - x, 0, 100, 0.01);
    expect(result).not.toBeNull();
    expect(result!).toBeCloseTo(40, 1);
  });

  it('returns null when there is no sign change in range', () => {
    expect(findBreakevenWriteoffPercent((x) => x + 10, 0, 100)).toBeNull();
  });
});

describe('calculateComparison (integration, PRD illustrative example)', () => {
  const baseInputs = {
    principal: 3_000_000,
    currentRate: 24,
    remainingTermMonths: 24,
    daysOverdue: 120,
    recoveryProbabilityPercent: 20,
    writeoffPercent: 20,
    newRate: 15,
    newTermMonths: 36,
    newScheduleProbabilityPercent: 65,
    borrowerMonthlyIncome: 350_000,
    discountRate: 20,
  };

  it('produces payments matching the PRD illustrative example', () => {
    const result = calculateComparison(baseInputs);
    expect(result.scenarioA.monthlyPayment).toBeCloseTo(158_613.29, 0);
    expect(result.scenarioB.monthlyPayment).toBeCloseTo(83_196.79, 0);
  });

  it('favors restructuring (positive deltaNPV) in the PRD example direction', () => {
    const result = calculateComparison(baseInputs);
    expect(result.deltaNPV).toBeGreaterThan(0);
  });

  it('computes DTI and flags it against the 50% threshold', () => {
    const result = calculateComparison(baseInputs);
    expect(result.dtiPercent).toBeCloseTo(23.77, 1);
    expect(result.dtiStatus).toBe('ok');
  });

  it('hides DTI (returns null) when income is not provided (edge case from PRD section 10)', () => {
    const { borrowerMonthlyIncome, ...withoutIncome } = baseInputs;
    const result = calculateComparison(withoutIncome);
    expect(result.dtiPercent).toBeNull();
    expect(result.dtiStatus).toBeNull();
  });

  it('handles a 0% discount rate without error (edge case from PRD section 10)', () => {
    const result = calculateComparison({ ...baseInputs, discountRate: 0 });
    expect(Number.isFinite(result.scenarioA.npv)).toBe(true);
    expect(Number.isFinite(result.scenarioB.npv)).toBe(true);
  });

  it('handles a 0% new rate without error (edge case from PRD section 10)', () => {
    const result = calculateComparison({ ...baseInputs, newRate: 0 });
    expect(result.scenarioB.monthlyPayment).toBeCloseTo((3_000_000 * 0.8) / 36, 6);
  });

  it('auto-resolves recovery probability from the days-overdue table when not provided manually', () => {
    const { recoveryProbabilityPercent, ...withoutProbability } = baseInputs;
    const result = calculateComparison({ ...withoutProbability, daysOverdue: 45 });
    expect(result.scenarioA.successProbabilityPercent).toBe(45);
  });
});
