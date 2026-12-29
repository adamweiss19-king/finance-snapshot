import { calculateProjections } from './projectionEngine';

const num = (value) => Number(value) || 0;

/** Fills in anything an older or empty save is missing, so the screens never hit a gap. */
export function normalizeYear(data) {
  const d = data || {};
  return {
    age: num(d.age) || 30,
    filingStatus: d.filingStatus || 'Single',
    stateTaxLevel: d.stateTaxLevel || 'Medium',
    incomeData: (d.incomeData || []).map((i) => ({ ...i, gross: num(i.gross) })),
    assetData: (d.assetData || []).map((a) => ({
      ...a, bucket: a.bucket || 'Cash', category: a.category || '', balance: num(a.balance), growth: num(a.growth),
    })),
    debtData: (d.debtData || []).map((x) => ({ ...x, balance: num(x.balance), interestRate: num(x.interestRate) })),
    spendingData: (d.spendingData || []).map((s) => ({ ...s, amount: num(s.amount) })),
    assetContributions: (d.assetContributions || []).map((c) => ({ ...c, amount: num(c.amount), linkedId: c.linkedId || 'new' })),
    debtContributions: (d.debtContributions || []).map((c) => ({
      ...c, amount: num(c.amount), linkedId: c.linkedId || 'new', type: c.type || 'Mandatory',
    })),
    completedSteps: d.completedSteps || {},  // ticked tasks, e.g. { "invest-401-Jan": true }
    estimatedFrom: d.estimatedFrom || null,  // year whose projection supplied the starting balances
  };
}

/**
 * First draft of a new year, carried over from the closest earlier one.
 * A closed year passes on its final balances. An open one passes on what it
 * projects for December 31, marked with `estimatedFrom`.
 */
export function buildNextYearPlan(years, year) {
  const target = parseInt(year, 10);
  const source = Object.keys(years)
    .filter((y) => parseInt(y, 10) < target)
    .sort((a, b) => parseInt(b, 10) - parseInt(a, 10))[0];
  if (!source) return normalizeYear({});

  const { status, plan, actuals } = years[source];
  const isFinal = status === 'closed' && Boolean(actuals);
  const base = isFinal ? { ...plan, ...actuals } : plan || {};
  let { assetData = [], debtData = [] } = base;

  if (!isFinal) {
    const { projectedAssets, projectedDebts } = calculateProjections(normalizeYear(base));
    const roll = ({ projectedEOY, ...item }) => ({ ...item, balance: Math.round(projectedEOY) });
    assetData = projectedAssets.map(roll);
    debtData = projectedDebts.map(roll);
  }

  return normalizeYear({
    ...base,
    age: base.age ? num(base.age) + (target - parseInt(source, 10)) : undefined,
    incomeData: (base.incomeData || []).filter((i) => i.type !== 'Windfall'),
    assetData,
    debtData,
    completedSteps: {},
    estimatedFrom: isFinal ? null : source,
  });
}

/** Accounts whose final balance still equals the January one, which usually means it wasn't updated. */
export function findUnchangedAccounts(plan, finals) {
  const unchanged = (now = [], before = []) =>
    now.filter((item) => before.some((b) => String(b.id) === String(item.id) && num(b.balance) === num(item.balance)));
  return [...unchanged(finals.assetData, plan?.assetData), ...unchanged(finals.debtData, plan?.debtData)];
}
