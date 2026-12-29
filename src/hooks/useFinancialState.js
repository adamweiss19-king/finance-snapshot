import { useMemo, useState } from 'react';
import { normalizeYear } from '../utils/yearLogic';

const FIELDS = Object.keys(normalizeYear({}));

/** The open year's data, plus one setter per field: setters.incomeData([...]). */
export function useFinancialState() {
  const [data, setData] = useState(() => normalizeYear({}));

  const setters = useMemo(() => Object.fromEntries(FIELDS.map((field) => [
    field,
    (value) => setData((d) => ({ ...d, [field]: typeof value === 'function' ? value(d[field]) : value })),
  ])), []);

  return { data, setters, setData };
}
