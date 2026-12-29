/**
 * TAX ENGINE
 * Estimates federal, state and payroll taxes for one plan year.
 * Yearly figures live in taxTables.js.
 */
import { getTaxTable } from './taxTables';

// Rough state levels rather than real state tables.
const STATE_BRACKETS = {
  'None': [{ limit: Infinity, rate: 0.00 }],
  'Low': [{ limit: 50000, rate: 0.02 }, { limit: Infinity, rate: 0.03 }],
  'Medium': [{ limit: 50000, rate: 0.03 }, { limit: 100000, rate: 0.05 }, { limit: Infinity, rate: 0.065 }],
  'High': [{ limit: 50000, rate: 0.04 }, { limit: 100000, rate: 0.06 }, { limit: 250000, rate: 0.09 }, { limit: Infinity, rate: 0.11 }],
};

// Extra 0.9% Medicare tax above these wages. Not adjusted for inflation. irs.gov/taxtopics/tc560
const MEDICARE_SURTAX_START = { 'Married Filing Jointly': 250000, 'Married Filing Separately': 125000 };

/** Tax on `amount` when it sits on top of `base` dollars already taxed in the same brackets. */
export function calculateProgressiveTax(amount, brackets, base = 0) {
  let tax = 0;
  let floor = 0;
  for (const { limit, rate } of brackets) {
    const from = Math.max(floor, base);
    const to = Math.min(limit, base + amount);
    if (to > from) tax += (to - from) * rate;
    floor = limit;
  }
  return tax;
}

function calculatePayrollTax({ salaries, otherWages, selfEmployed, filingStatus, cap }) {
  // The cap is per person. On a joint return each salary counts as one earner, and
  // bonuses go to the highest one. Otherwise all wages belong to the same person.
  const wages = salaries.reduce((sum, s) => sum + s, 0) + otherWages;
  let people = [wages];
  if (filingStatus === 'Married Filing Jointly' && salaries.length > 1) {
    people = [...salaries].sort((a, b) => b - a);
    people[0] += otherWages;
  }
  const cappedWages = people.reduce((sum, p) => sum + Math.min(p, cap), 0);
  const selfEmployedRoom = Math.max(0, cap - Math.min(people[0], cap));

  const socialSecurity = cappedWages * 0.062 + Math.min(selfEmployed, selfEmployedRoom) * 0.124;
  const medicare = wages * 0.0145 + selfEmployed * 0.029;
  const surtax = Math.max(0, wages + selfEmployed - (MEDICARE_SURTAX_START[filingStatus] ?? 200000)) * 0.009;
  return socialSecurity + medicare + surtax;
}

export function calculateTaxes(incomeData, filingStatus = 'Single', stateLevel = 'Medium', year) {
  const table = getTaxTable(year);
  const figures = table.status[filingStatus] || table.status['Single'];

  // --- 1. SORT INCOME INTO BUCKETS ---
  const salaries = [];
  let otherWages = 0;
  let selfEmployed = 0;
  let longTermGains = 0;
  let other = 0;

  incomeData.forEach((income) => {
    if (income.isTaxable === false) return;
    const amount = Number(income.gross) || 0;
    const type = income.type || 'W-2 Salary';
    if (type === 'W-2 Salary') salaries.push(amount);
    else if (type === 'W-2 Bonus') otherWages += amount;
    else if (type === 'Self-Employment (1099)') selfEmployed += amount;
    else if (type === 'Long Term Capital Gains') longTermGains += amount;
    else other += amount;
  });

  const ordinary = salaries.reduce((sum, s) => sum + s, 0) + otherWages + selfEmployed + other;
  const total = ordinary + longTermGains;

  // --- 2. FEDERAL ---
  // Deduction left over after ordinary income shelters long-term gains, which are
  // then taxed on top of ordinary income.
  const taxableOrdinary = Math.max(0, ordinary - figures.deduction);
  const taxableGains = Math.max(0, longTermGains - Math.max(0, figures.deduction - ordinary));
  const federalTax =
    calculateProgressiveTax(taxableOrdinary, figures.income) +
    calculateProgressiveTax(taxableGains, figures.gains, taxableOrdinary);

  // --- 3. PAYROLL AND STATE ---
  const ficaTax = calculatePayrollTax({ salaries, otherWages, selfEmployed, filingStatus, cap: table.socialSecurityCap });
  const stateTax = calculateProgressiveTax(total, STATE_BRACKETS[stateLevel] || STATE_BRACKETS['Medium']);

  const totalTax = federalTax + stateTax + ficaTax;
  return {
    totalTax: Math.round(totalTax),
    federalTax: Math.round(federalTax),
    stateTax: Math.round(stateTax),
    ficaTax: Math.round(ficaTax),
    effectiveRate: (total > 0 ? (totalTax / total) * 100 : 0).toFixed(1),
  };
}
