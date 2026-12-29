import { beforeEach, describe, expect, it, vi } from 'vitest';
import CryptoJS from 'crypto-js';

const db = vi.hoisted(() => ({ rows: {}, user: { id: 'me' }, failRead: false }));

vi.hoisted(() => {
  const store = {};
  globalThis.localStorage = {
    getItem: (k) => store[k] ?? null,
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
  };
});

vi.mock('./supabaseClient', () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: db.user ? { user: db.user } : null }, error: null }) },
    from: () => ({
      select: () => {
        const result = () => db.failRead
          ? { data: null, error: new Error('offline') }
          : { data: Object.entries(db.rows).map(([year, snapshot_data]) => ({ year, snapshot_data })), error: null };
        return { eq: () => ({
          then: (resolve) => resolve(result()),
          eq: (_column, year) => ({ maybeSingle: async () => ({ ...result(), data: result().data?.find((r) => r.year === year) ?? null }) }),
        }) };
      },
      upsert: async (input) => {
        [input].flat().forEach((r) => { db.rows[r.year] = JSON.parse(JSON.stringify(r.snapshot_data)); });
        return { error: null };
      },
    }),
  },
}));

vi.stubEnv('VITE_MASTER_KEY', 'test-key');
const { STORAGE_KEY, encryptData, getSnapshots, loadDemoProfileIntoStorage, renameSnapshot, saveSnapshot } = await import('./storageEngine');

const plan = { incomeData: [{ id: 1, name: 'Job', gross: 100 }] };
const actuals = { incomeData: [{ id: 1, name: 'Job', gross: 110 }] };

beforeEach(() => {
  Object.assign(db, { rows: {}, user: { id: 'me' }, failRead: false });
  localStorage.removeItem(STORAGE_KEY);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe.each([['account', { id: 'me' }], ['guest', null]])('saving as %s', (_name, user) => {
  beforeEach(() => { db.user = user; });

  it('keeps the plan when the year is closed', async () => {
    await saveSnapshot('2026', plan);
    await saveSnapshot('2026', actuals, 'actuals', 'closed');
    expect((await getSnapshots())['2026']).toEqual({ status: 'closed', plan, actuals });
  });
});

describe('account storage', () => {
  it('stays the same size however often a year is saved', async () => {
    await saveSnapshot('2026', plan);
    const size = JSON.stringify(db.rows['2026']).length;
    for (let i = 0; i < 12; i++) await saveSnapshot('2026', plan);
    expect(JSON.stringify(db.rows['2026']).length).toBe(size);
  });

  it('recovers a plan buried by the old save bug, and keeps it on the next save', async () => {
    // What the old code wrote: the previous encrypted row spread into the new one.
    const first = encryptData({ status: 'open', plan: { incomeData: [] }, actuals: null });
    const second = encryptData({ ...first, plan, status: 'open' });
    db.rows['2026'] = encryptData({ ...second, actuals, status: 'closed' });

    expect((await getSnapshots())['2026']).toEqual({ status: 'closed', plan, actuals });
    await saveSnapshot('2026', actuals, 'actuals', 'closed');
    expect((await getSnapshots())['2026']).toEqual({ status: 'closed', plan, actuals });
  });

  it('refuses to overwrite a year it cannot read', async () => {
    const foreign = { vault_data: CryptoJS.AES.encrypt(JSON.stringify({ plan }), 'another-key').toString() };
    db.rows['2026'] = foreign;
    expect(await saveSnapshot('2026', actuals)).toBeNull();
    expect(db.rows['2026']).toEqual(foreign);

    db.failRead = true;
    expect(await saveSnapshot('2026', actuals)).toBeNull();
    expect(await getSnapshots()).toBeNull();
  });

  it('never replaces real years with a demo', async () => {
    await saveSnapshot('2026', plan);
    expect(await loadDemoProfileIntoStorage({ 2026: { status: 'open', plan: actuals, actuals: null } })).toBeNull();
    expect((await getSnapshots())['2026'].plan).toEqual(plan);
  });
});

it('leaves guest years alone when a demo does not exist', async () => {
  db.user = null;
  await saveSnapshot('2026', plan);
  expect(await loadDemoProfileIntoStorage(undefined)).toBeNull();
  expect((await getSnapshots())['2026'].plan).toEqual(plan);
});

it('renames a guest year without replacing another', async () => {
  db.user = null;
  await saveSnapshot('2026', plan);
  await saveSnapshot('2027', actuals);
  expect(await renameSnapshot('2026', '2027')).toBe(false);
  expect(await renameSnapshot('2026', '2025')).toBe(true);
  expect(Object.keys(await getSnapshots()).sort()).toEqual(['2025', '2027']);
});
