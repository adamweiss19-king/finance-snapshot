import { describe, expect, it } from 'vitest';
import { getPlanProjections } from './projectionEngine';
import { calculatePlanTotals } from './planTotals';
import { buildNextYearPlan, findUnchangedAccounts, normalizeYear } from './yearLogic';

const plan = {
  age: 35,
  filingStatus: 'Single',
  incomeData: [{ id: 1, name: 'Job', type: 'W-2 Salary', gross: 100000 }, { id: 2, name: 'Gift', type: 'Windfall', gross: 5000 }],
  assetData: [{ id: 10, name: 'Savings', category: 'Bank Account/Savings', balance: 10000, growth: 5 }],
  debtData: [{ id: 20, name: 'Loan', balance: 4000, interestRate: 10 }],
  spendingData: [{ id: 30, name: 'Rent', type: 'Mandatory', amount: 24000 }],
  assetContributions: [{ id: 40, name: 'Save', amount: 1000, linkedId: 10 }],
  debtContributions: [{ id: 50, name: 'Pay', amount: 400, linkedId: 20, type: 'Mandatory' }],
  completedSteps: { 'invest-40-Jan': true },
};
const actuals = { ...plan, assetData: [{ ...plan.assetData[0], balance: 12345 }], debtData: [{ ...plan.debtData[0], balance: 3900 }] };

describe('starting the next year', () => {
  it('starts from the final balances of a closed year', () => {
    const next = buildNextYearPlan({ 2026: { status: 'closed', plan, actuals } }, '2027');
    expect(next.assetData[0].balance).toBe(12345);
    expect(next.debtData[0].balance).toBe(3900);
    expect(next.estimatedFrom).toBeNull();
    expect(next.age).toBe(36);
  });

  it('starts from projected December balances of an open year, marked as estimates', () => {
    const next = buildNextYearPlan({ 2026: { status: 'open', plan, actuals: null } }, '2027');
    expect(next.assetData[0].balance).toBe(11500); // 10,000 + 5% + 1,000
    expect(next.debtData[0].balance).toBe(4000); // 4,000 + 10% - 400
    expect(next.estimatedFrom).toBe('2026');
    expect(next.assetData[0]).not.toHaveProperty('projectedEOY');
  });

  it('leaves behind ticked tasks and one-time windfalls, keeps the plan', () => {
    const next = buildNextYearPlan({ 2026: { status: 'open', plan, actuals: null } }, '2027');
    expect(next.completedSteps).toEqual({});
    expect(next.incomeData.map((i) => i.name)).toEqual(['Job']);
    expect(next.assetContributions).toEqual(plan.assetContributions);
  });

  it('uses the plan for anything the final numbers are missing', () => {
    const { assetContributions: _MISSING, ...partial } = actuals;
    expect(buildNextYearPlan({ 2026: { status: 'closed', plan, actuals: partial } }, '2027').assetContributions).toHaveLength(1);
  });

  it('ignores later years and starts blank with no earlier one', () => {
    expect(buildNextYearPlan({ 2028: { status: 'open', plan, actuals: null } }, '2027')).toEqual(normalizeYear({}));
  });
});

it('finds accounts whose balance was not updated', () => {
  const finals = { assetData: actuals.assetData, debtData: plan.debtData };
  expect(findUnchangedAccounts(plan, finals).map((a) => a.name)).toEqual(['Loan']);
});

it('works out the plan projection when a save lacks it', () => {
  expect(getPlanProjections(plan).projectedNetWorth).toBe(7500);
  expect(getPlanProjections({ projections: { projectedNetWorth: 9 } }).projectedNetWorth).toBe(9);
});

describe('plan totals', () => {
  it('adds up the year', () => {
    const totals = calculatePlanTotals(normalizeYear(plan), 2027);
    expect(totals.grossIncome).toBe(105000);
    expect(totals.mandatory).toBe(24400);
    expect(totals.projectedLiquidCash).toBe(11000);
    expect(totals.unallocated).toBe(totals.netIncome - 24000 - 1000 - 400);
  });

  it('handles an empty year', () => {
    expect(calculatePlanTotals(normalizeYear({}), 2027)).toMatchObject({ grossIncome: 0, unallocated: 0, monthlyMandatory: 0 });
  });
});
