import { calculateProjections } from './projectionEngine';
import { calculateTaxes } from './taxEngine';

const REAL_ESTATE = ['Primary Residence', 'Investment Property', 'Vacation Home'];
const CASH = 'Bank Account/Savings';
const LOW_RUNWAY_MONTHS = 2.76; // 12 weeks

const sum = (items, field = 'amount') => items.reduce((total, item) => total + (Number(item[field]) || 0), 0);

/** Every number the plan screen shows, worked out from one year's data. */
export function calculatePlanTotals(data, year) {
  const { filingStatus, stateTaxLevel, incomeData, assetData, debtData, spendingData, assetContributions, debtContributions } = data;

  const grossIncome = sum(incomeData, 'gross');
  const taxReceipt = calculateTaxes(incomeData, filingStatus, stateTaxLevel, year);
  const netIncome = grossIncome - taxReceipt.totalTax;

  const ofType = (type) => sum([...spendingData, ...debtContributions].filter((item) => item.type === type));
  const mandatory = ofType('Mandatory');
  const discretionary = ofType('Discretionary');
  const spending = sum(spendingData);
  const investments = sum(assetContributions);

  // --- EMERGENCY FUND ---
  const cashAccounts = assetData.filter((a) => a.category === CASH);
  const cashIds = cashAccounts.map((a) => String(a.id));
  const liquidCash = sum(cashAccounts, 'balance');
  const projectedLiquidCash = liquidCash + sum(assetContributions.filter((c) => cashIds.includes(String(c.linkedId))));
  const monthlyMandatory = mandatory / 12;
  const months = (cash) => (monthlyMandatory > 0 ? cash / monthlyMandatory : 0);

  // --- NET WORTH, WITH AND WITHOUT PROPERTY ---
  const base = { totalNetIncome: netIncome, totalSpending: spending };
  const totalProjections = calculateProjections({
    ...base, assetData, debtData, assetContributions, debtContributions, totalContributionsAmount: investments,
  });

  const hasRealEstate = assetData.some((a) => REAL_ESTATE.includes(a.category));
  let liquidProjections = totalProjections;
  if (hasRealEstate) {
    const assets = assetData.filter((a) => !REAL_ESTATE.includes(a.category));
    const assetIds = assets.map((a) => String(a.id));
    const debts = debtData.filter((d) => !d.linkedAssetId || assetIds.includes(String(d.linkedAssetId)));
    const debtIds = debts.map((d) => String(d.id));
    const toAssets = assetContributions.filter((c) => assetIds.includes(String(c.linkedId)));
    liquidProjections = calculateProjections({
      ...base,
      assetData: assets,
      debtData: debts,
      assetContributions: toAssets,
      debtContributions: debtContributions.filter((c) => debtIds.includes(String(c.linkedId))),
      totalContributionsAmount: sum(toAssets),
    });
  }

  return {
    grossIncome, taxReceipt, netIncome, mandatory, discretionary, investments,
    liquidCash, projectedLiquidCash, monthlyMandatory,
    currentRunwayMonths: months(liquidCash),
    projectedRunwayMonths: months(projectedLiquidCash),
    isRunwayLow: months(projectedLiquidCash) < LOW_RUNWAY_MONTHS,
    hasRealEstate, totalProjections, liquidProjections,
    unallocated: totalProjections.unallocatedCashFlow,
  };
}
