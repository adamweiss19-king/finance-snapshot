import { expect, it } from 'vitest';
import { lineUpItems, matchItem } from './matchItem';

it('matches a renamed item by id, and falls back to its name', () => {
  const list = [{ id: 1, name: 'New name' }, { id: 9, name: 'Savings' }];
  expect(matchItem(list, { id: '1', name: 'Old name' })).toBe(list[0]);
  expect(matchItem(list, { id: 5, name: 'Savings' })).toBe(list[1]);
  expect(matchItem(list, { id: 5, name: '' })).toBeUndefined();
});

it('keeps a renamed account on one row across years', () => {
  const data = {
    2025: [{ id: 1, name: 'Chase', balance: 10 }, { id: 2, name: 'Broker', balance: 5 }],
    2026: [{ id: 1, name: 'Chase Checking', balance: 20 }, { id: 7, name: 'Broker', balance: 6 }],
  };
  expect(lineUpItems(['2025', '2026'], (y) => data[y], 'balance')).toEqual([
    { name: 'Chase Checking', values: { 2025: 10, 2026: 20 } },
    { name: 'Broker', values: { 2025: 5, 2026: 6 } },
  ]);
});
