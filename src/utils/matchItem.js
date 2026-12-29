/**
 * Finds the same account, income or expense in another list. IDs survive a rename,
 * so they come first; names cover older data where IDs changed.
 */
export const matchItem = (list, item) =>
  (list || []).find((other) => String(other.id) === String(item.id)) ||
  (list || []).find((other) => other.name && other.name === item.name);

/**
 * Lines up one kind of item across years: [{ name, values: { "2026": 100 } }].
 * A renamed item stays on one row under its latest name.
 */
export function lineUpItems(years, getItems, valueField) {
  const rows = [];
  years.forEach((year) => {
    const items = (getItems(year) || []).filter((item) => item.name);
    const used = new Set();
    const place = (item, row) => {
      used.add(item);
      row.values[year] = (row.values[year] || 0) + (Number(item[valueField]) || 0);
      row.name = item.name;
      row.ids.add(String(item.id));
    };
    items.forEach((item) => {
      const row = rows.find((r) => r.ids.has(String(item.id)) && !(year in r.values));
      if (row) place(item, row);
    });
    items.filter((item) => !used.has(item)).forEach((item) => {
      const row = rows.find((r) => r.name === item.name);
      if (row) place(item, row);
      else {
        const fresh = { name: item.name, ids: new Set(), values: {} };
        rows.push(fresh);
        place(item, fresh);
      }
    });
  });
  return rows.map(({ name, values }) => ({ name, values }));
}
