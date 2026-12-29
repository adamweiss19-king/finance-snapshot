// Tax and contribution figures by year. Add a year here when the IRS publishes it
// (usually October to November of the year before).
//
// Sources, all irs.gov/pub/irs-drop unless noted:
//   Brackets, standard deduction, capital gains, FSA:
//     2024 rp-23-34 | 2025 rp-24-40, deduction raised by rp-25-32 | 2026 rp-25-32 | 2027 rp-26-35
//   401(k) and IRA:  2024 irs.gov/retirement-plans COLA table | 2025 n-24-80 | 2026 n-25-67 | 2027 n-26-66
//   HSA:             2024 rp-23-23 | 2025 rp-24-25 | 2026 rp-25-19 | 2027 rp-26-24
//   HSA 55+ catch-up: $1,000, fixed by law (IRS Publication 969)
//   Social Security wage base: ssa.gov/oact/cola/cbb.html

export const FILING_STATUSES = ['Single', 'Married Filing Jointly', 'Married Filing Separately', 'Head of Household'];

const RATES = [0.10, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
const GAINS_RATES = [0, 0.15, 0.20];

const brackets = (rates, limits) => rates.map((rate, i) => ({ rate, limit: limits[i] ?? Infinity }));

// `income`: top of the 10, 12, 22, 24, 32 and 35% brackets. `gains`: top of the 0 and 15% rates.
const status = (deduction, income, gains) => ({
  deduction,
  income: brackets(RATES, income),
  gains: brackets(GAINS_RATES, gains),
});

const TABLES = {
  2024: {
    status: {
      'Single': status(14600, [11600, 47150, 100525, 191950, 243725, 609350], [47025, 518900]),
      'Married Filing Jointly': status(29200, [23200, 94300, 201050, 383900, 487450, 731200], [94050, 583750]),
      'Married Filing Separately': status(14600, [11600, 47150, 100525, 191950, 243725, 365600], [47025, 291850]),
      'Head of Household': status(21900, [16550, 63100, 100500, 191950, 243700, 609350], [63000, 551350]),
    },
    socialSecurityCap: 168600,
    limits: { k401: 23000, k401CatchUp: 7500, k401CatchUp60: 7500, ira: 7000, iraCatchUp: 1000, hsaSelf: 4150, hsaFamily: 8300, fsa: 3200 },
  },
  2025: {
    status: {
      'Single': status(15750, [11925, 48475, 103350, 197300, 250525, 626350], [48350, 533400]),
      'Married Filing Jointly': status(31500, [23850, 96950, 206700, 394600, 501050, 751600], [96700, 600050]),
      'Married Filing Separately': status(15750, [11925, 48475, 103350, 197300, 250525, 375800], [48350, 300000]),
      'Head of Household': status(23625, [17000, 64850, 103350, 197300, 250500, 626350], [64750, 566700]),
    },
    socialSecurityCap: 176100,
    limits: { k401: 23500, k401CatchUp: 7500, k401CatchUp60: 11250, ira: 7000, iraCatchUp: 1000, hsaSelf: 4300, hsaFamily: 8550, fsa: 3300 },
  },
  2026: {
    status: {
      'Single': status(16100, [12400, 50400, 105700, 201775, 256225, 640600], [49450, 545500]),
      'Married Filing Jointly': status(32200, [24800, 100800, 211400, 403550, 512450, 768700], [98900, 613700]),
      'Married Filing Separately': status(16100, [12400, 50400, 105700, 201775, 256225, 384350], [49450, 306850]),
      'Head of Household': status(24150, [17700, 67450, 105700, 201750, 256200, 640600], [66200, 579600]),
    },
    socialSecurityCap: 184500,
    limits: { k401: 24500, k401CatchUp: 8000, k401CatchUp60: 11250, ira: 7500, iraCatchUp: 1100, hsaSelf: 4400, hsaFamily: 8750, fsa: 3400 },
  },
  2027: {
    status: {
      'Single': status(16600, [12800, 52025, 109125, 208325, 264550, 661375], [51050, 563200]),
      'Married Filing Jointly': status(33200, [25600, 104050, 218250, 416650, 529100, 793650], [102100, 633600]),
      'Married Filing Separately': status(16600, [12800, 52025, 109125, 208325, 264550, 396825], [51050, 316800]),
      'Head of Household': status(24925, [18250, 69650, 109100, 208300, 264550, 661350], [68350, 598400]),
    },
    socialSecurityCap: 192300,
    limits: { k401: 25500, k401CatchUp: 8500, k401CatchUp60: 11750, ira: 7500, iraCatchUp: 1100, hsaSelf: 4500, hsaFamily: 9000, fsa: 3500 },
  },
};

const YEARS = Object.keys(TABLES).map(Number);

/** Figures for a plan year. Uses the nearest year we have, and says so with `isExact`. */
export function getTaxTable(year) {
  const wanted = parseInt(year, 10) || Math.max(...YEARS);
  const used = Math.min(Math.max(wanted, Math.min(...YEARS)), Math.max(...YEARS));
  return { ...TABLES[used], year: used, isExact: used === wanted };
}

/** Yearly contribution limits for a household. Joint filers are assumed to have two earners. */
export function getContributionLimits(year, age, filingStatus) {
  const { limits } = getTaxTable(year);
  const isJoint = filingStatus === 'Married Filing Jointly';
  const people = isJoint ? 2 : 1;
  let k401CatchUp = 0;
  if (age >= 60 && age <= 63) k401CatchUp = limits.k401CatchUp60;
  else if (age >= 50) k401CatchUp = limits.k401CatchUp;

  return {
    '401k': (limits.k401 + k401CatchUp) * people,
    'IRA': (limits.ira + (age >= 50 ? limits.iraCatchUp : 0)) * people,
    'HSA': (isJoint ? limits.hsaFamily : limits.hsaSelf) + (age >= 55 ? 1000 * people : 0),
    'FSA': limits.fsa * people,
  };
}
