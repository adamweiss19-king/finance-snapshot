// Saves and loads years. Guests are stored in this browser; accounts in the
// Supabase `workspaces` table, one row per user per year.
// A year is always { status: 'open' | 'closed', plan, actuals }.

import CryptoJS from 'crypto-js';
import { supabase } from './supabaseClient';

export const STORAGE_KEY = 'wealth_visualizer_snapshots_v2';

// This key ships inside the public app, so scrambling only hides rows from a
// casual look at the database. Privacy comes from login and the table's rules.
const MASTER_KEY = import.meta.env.VITE_MASTER_KEY;

const hasContent = (value) => Boolean(value) && Object.keys(value).length > 0;

export const encryptData = (data) => ({
  vault_data: CryptoJS.AES.encrypt(JSON.stringify(data), MASTER_KEY).toString(),
});

// Rows saved before December 2026 can hold older copies of themselves inside
// `vault_data`, and a closed year's plan may survive only in one of those
// copies. Walk inward, newest first, until both halves are found.
// Throws if a row can't be read, so a caller never mistakes it for an empty year.
export const decryptData = (stored) => {
  if (!stored) return null;

  const year = { status: undefined, plan: null, actuals: null };
  let layer = stored;
  while (layer) {
    const { vault_data: inner, ...own } = layer;
    year.status ??= own.status;
    if (!hasContent(year.plan) && hasContent(own.plan)) year.plan = own.plan;
    if (!hasContent(year.actuals) && hasContent(own.actuals)) year.actuals = own.actuals;
    if (!inner || (hasContent(year.plan) && hasContent(year.actuals))) break;
    layer = JSON.parse(CryptoJS.AES.decrypt(inner, MASTER_KEY).toString(CryptoJS.enc.Utf8));
  }
  return { status: year.status || 'open', plan: year.plan || {}, actuals: year.actuals };
};

const getUser = async () => {
  // getSession reads the stored login; getUser would turn a dropped connection
  // into "logged out" and send an account's save to guest storage.
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  return session?.user || null;
};

const readLocal = () => JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
const writeLocal = (years) => localStorage.setItem(STORAGE_KEY, JSON.stringify(years));

/** All saved years as { "2026": {...} }, or null if they couldn't be loaded. */
export const getSnapshots = async () => {
  try {
    const user = await getUser();
    if (!user) return readLocal();

    const { data, error } = await supabase
      .from('workspaces')
      .select('year, snapshot_data')
      .eq('user_id', user.id);
    if (error) throw error;

    return Object.fromEntries((data || []).map((row) => [row.year, decryptData(row.snapshot_data)]));
  } catch (error) {
    console.error('Could not load saved years.', error);
    return null;
  }
};

/** Saves one half of a year and keeps the other. Returns the saved year, or null on failure. */
export const saveSnapshot = async (year, fullState, type = 'plan', status = 'open') => {
  try {
    const user = await getUser();
    const merge = (existing) => ({ plan: {}, actuals: null, ...existing, [type]: fullState, status });

    if (!user) {
      const years = readLocal();
      years[year] = merge(years[year]);
      writeLocal(years);
      return years[year];
    }

    const { data: row, error: readError } = await supabase
      .from('workspaces')
      .select('snapshot_data')
      .eq('user_id', user.id)
      .eq('year', year)
      .maybeSingle();
    if (readError) throw readError;

    const saved = merge(decryptData(row?.snapshot_data));
    const { error } = await supabase
      .from('workspaces')
      .upsert({ user_id: user.id, year, snapshot_data: encryptData(saved) }, { onConflict: 'user_id, year' });
    if (error) throw error;
    return saved;
  } catch (error) {
    console.error('Could not save the year.', error);
    return null;
  }
};

export const deleteSnapshot = async (year) => {
  try {
    const user = await getUser();
    if (!user) {
      const years = readLocal();
      delete years[year];
      writeLocal(years);
      return true;
    }
    const { error } = await supabase.from('workspaces').delete().eq('user_id', user.id).eq('year', year);
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Could not delete the year.', error);
    return false;
  }
};

export const renameSnapshot = async (oldYear, newYear) => {
  try {
    const user = await getUser();
    if (!user) {
      const { [oldYear]: moved, ...rest } = readLocal();
      if (!moved || rest[newYear]) return false;
      writeLocal({ ...rest, [newYear]: moved });
      return true;
    }
    const { error } = await supabase
      .from('workspaces')
      .update({ year: newYear })
      .eq('user_id', user.id)
      .eq('year', oldYear);
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Could not rename the year.', error);
    return false;
  }
};

export const clearAllSnapshots = async () => {
  try {
    const user = await getUser();
    if (!user) {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    }
    const { error } = await supabase.from('workspaces').delete().eq('user_id', user.id);
    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Could not delete the saved years.', error);
    return false;
  }
};

/** Loads a demo. An account that already has years is refused, because demo years would replace real ones. */
export const loadDemoProfileIntoStorage = async (demoData) => {
  if (!demoData) return null;
  try {
    const user = await getUser();
    if (!user) {
      writeLocal(demoData);
      return demoData;
    }

    const existing = await getSnapshots();
    if (!existing || Object.keys(existing).length > 0) return null;

    const rows = Object.entries(demoData).map(([year, data]) => ({
      user_id: user.id,
      year,
      snapshot_data: encryptData(data),
    }));
    const { error } = await supabase.from('workspaces').upsert(rows, { onConflict: 'user_id, year' });
    if (error) throw error;
    return demoData;
  } catch (error) {
    console.error('Could not load the demo.', error);
    return null;
  }
};
