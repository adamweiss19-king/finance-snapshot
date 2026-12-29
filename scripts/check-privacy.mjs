// Checks that one account can't reach another account's rows.
//
//   npm run check:privacy -- you@example.com
//
// Signs up two throwaway accounts (you+finshots-...@example.com) and has the second
// one try to read, change, delete and add rows belonging to the first. It only ever
// touches rows of those two accounts, and removes them afterwards. The accounts
// themselves have to be deleted by hand in Supabase, under Authentication > Users.

import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const email = process.argv[2];
if (!/^[^@\s]+@[^@\s]+$/.test(email || '')) {
  console.error('Usage: npm run check:privacy -- you@example.com');
  process.exit(2);
}

const connect = () => createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// Anything that goes wrong here means "not checked", which must never look like a pass.
const must = ({ data, error }, step) => {
  if (error) throw new Error(`${step}: ${error.message}`);
  return data;
};

const [name, domain] = email.split('@');
const signUp = async (label) => {
  const client = connect();
  const address = `${name}+finshots-${label}-${Date.now()}@${domain}`;
  const { user, session } = must(await client.auth.signUp({ email: address, password: randomUUID() }), `Signing up account ${label}`);
  if (!session) throw new Error(`Account ${label} needs its email confirmed before it can be used.`);
  console.log(`Created ${address}`);
  return { id: user.id, rows: () => client.from('workspaces') };
};

const YEAR = '1900';
const ADDED_YEAR = '1901';
const original = { note: 'privacy check' };
const results = [];
const check = (label, passed) => {
  results.push(passed);
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${label}`);
};

let owner;
try {
  owner = await signUp('a');
  const stranger = await signUp('b');
  const ownRows = async () => must(await owner.rows().select('year, snapshot_data').eq('user_id', owner.id), 'Reading own rows');

  must(await owner.rows().insert({ user_id: owner.id, year: YEAR, snapshot_data: original }), 'Saving a row');
  check('An account can read its own row', (await ownRows()).length === 1);

  const seen = must(await stranger.rows().select('user_id'), 'Reading as the second account');
  check("Another account sees nobody else's rows", seen.length === 0);

  const signedOut = await connect().from('workspaces').select('user_id');
  check('Signed out, no rows are visible', Boolean(signedOut.error) || signedOut.data.length === 0);

  // These may be refused with an error or quietly do nothing. What counts is what the owner sees after.
  await stranger.rows().update({ snapshot_data: { note: 'changed' } }).eq('user_id', owner.id);
  check("Another account can't change the row", (await ownRows())[0]?.snapshot_data?.note === original.note);

  await stranger.rows().delete().eq('user_id', owner.id);
  check("Another account can't delete the row", (await ownRows()).some((row) => String(row.year) === YEAR));

  await stranger.rows().insert({ user_id: owner.id, year: ADDED_YEAR, snapshot_data: original });
  check("Another account can't add a row in the owner's name", !(await ownRows()).some((row) => String(row.year) === ADDED_YEAR));
} catch (error) {
  console.error(`\nNOT CHECKED. ${error.message}`);
  process.exitCode = 2;
} finally {
  if (owner) await owner.rows().delete().eq('user_id', owner.id);
}

if (!process.exitCode) {
  const passed = results.every(Boolean);
  console.log(passed ? '\nAll good: accounts are kept apart.' : "\nPROBLEM: don't let anyone else sign up until this is fixed.");
  process.exitCode = passed ? 0 : 1;
}
console.log('Delete the two test accounts in Supabase, under Authentication > Users.');
