import { describe, expect, it } from 'vitest';
import { calculateProgressiveTax, calculateTaxes } from './taxEngine';
import { getContributionLimits, getTaxTable } from './taxTables';

const S = 'Single', J = 'Married Filing Jointly', M = 'Married Filing Separately', H = 'Head of Household';
const salary = (gross) => ({ type: 'W-2 Salary', isTaxable: true, gross });

describe('tax tables match the IRS documents', () => {
  // The IRS prints the tax owed at the start of the 37% bracket. A wrong bracket limit breaks these.
  it.each([
    [2024, J, 731200, 196669.50], [2024, H, 609350, 181954.50], [2024, S, 609350, 183647.25], [2024, M, 365600, 98334.75],
    [2025, J, 751600, 202154.50], [2025, H, 626350, 187031.50], [2025, M, 375800, 101077.25],
    [2026, J, 768700, 206583.50], [2026, H, 640600, 191171.00], [2026, S, 640600, 192979.25], [2026, M, 384350, 103291.75],
    [2027, J, 793650, 213290.50], [2027, H, 661350, 197360.00], [2027, S, 661375, 199237.75], [2027, M, 396825, 106645.25],
  ])('%i %s', (year, status, income, tax) => {
    expect(calculateProgressiveTax(income, getTaxTable(year).status[status].income)).toBeCloseTo(tax, 2);
  });
});

describe('calculateTaxes', () => {
  it('uses the figures for the plan year', () => {
    // 2027 single: 100,000 - 16,600 = 83,400 taxable. 5,987 + 22% of (83,400 - 52,025).
    expect(calculateTaxes([salary(100000)], S, 'None', 2027).federalTax).toBe(Math.round(5987 + 0.22 * 31375));
    expect(calculateTaxes([salary(100000)], S, 'None', 2024).federalTax).toBeGreaterThan(
      calculateTaxes([salary(100000)], S, 'None', 2027).federalTax);
  });

  it('taxes Head of Household less than Single', () => {
    expect(calculateTaxes([salary(90000)], H, 'None', 2027).federalTax).toBeLessThan(
      calculateTaxes([salary(90000)], S, 'None', 2027).federalTax);
  });

  it('stops Social Security tax at the cap, per earner', () => {
    expect(calculateTaxes([salary(192300)], S, 'None', 2027).ficaTax).toBe(Math.round(192300 * 0.0765));
    expect(calculateTaxes([salary(200000)], S, 'None', 2027).ficaTax).toBe(Math.round(192300 * 0.062 + 200000 * 0.0145));
    // Two salaries under the cap are both taxed in full on a joint return.
    expect(calculateTaxes([salary(120000), salary(120000)], J, 'None', 2027).ficaTax).toBe(Math.round(240000 * 0.0765));
  });

  it('adds the 0.9% Medicare tax only above its threshold', () => {
    expect(calculateTaxes([salary(300000)], S, 'None', 2027).ficaTax).toBe(
      Math.round(192300 * 0.062 + 300000 * 0.0145 + 100000 * 0.009));
  });

  it('applies unused deduction to long-term gains and stacks the rest', () => {
    const gains = (gross) => ({ type: 'Long Term Capital Gains', isTaxable: true, gross });
    expect(calculateTaxes([gains(60000)], S, 'None', 2027).federalTax).toBe(0);
    expect(calculateTaxes([salary(16600 + 51050), gains(1000)], S, 'None', 2027).federalTax).toBe(
      Math.round(5987 - 0.12 * (52025 - 51050) + 150));
  });

  it('handles no income and untaxed income', () => {
    expect(calculateTaxes([], S, 'Medium', 2027)).toMatchObject({ totalTax: 0, effectiveRate: '0.0' });
    expect(calculateTaxes([{ ...salary(50000), isTaxable: false }], S, 'Medium', 2027).totalTax).toBe(0);
  });
});

describe('years and limits', () => {
  it('falls back to the nearest published year and says so', () => {
    expect(getTaxTable('2027')).toMatchObject({ year: 2027, isExact: true });
    expect(getTaxTable(2030)).toMatchObject({ year: 2027, isExact: false });
    expect(getTaxTable(2019)).toMatchObject({ year: 2024, isExact: false });
  });

  it('applies catch-up amounts by age', () => {
    expect(getContributionLimits(2027, 40, S)).toEqual({ '401k': 25500, IRA: 7500, HSA: 4500, FSA: 3500 });
    expect(getContributionLimits(2027, 50, S)['401k']).toBe(34000);
    expect(getContributionLimits(2027, 61, S)['401k']).toBe(37250);
    expect(getContributionLimits(2027, 64, S)['401k']).toBe(34000);
    expect(getContributionLimits(2027, 40, J)).toEqual({ '401k': 51000, IRA: 15000, HSA: 9000, FSA: 7000 });
  });
});
