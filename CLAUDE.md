# CLAUDE.md

Context for Claude Code working on Finance Snapshot (shown in the app as **FinShots**).

## What this is

A yearly money planner. You make a plan in January, check in a few times during the year to see if you're on it, and close the year out in December. It is not a budgeting app and not an account aggregator. Personal side project, low pressure, free tiers only. Full definition: [`PRD.md`](./PRD.md).

## Workflow

- **`PRD.md`** says what the app should do and why. **`BACKLOG.md`** says what's open, in what order. **`BACKLOG-DONE.md`** is the archive; grep it for an ID, don't read it through.
- Every feature has one ID, used in all three files, the branch and the commits.
- `/add-feature` records an idea. `/pick-task` recommends what to do next, including what can run at the same time. `/close-feature <id>` finishes one and opens the PR.
- Ideas we park go in PRD §6 as a question before the conversation ends.
- Backlog entries stay at 1-3 lines. Build history goes in the PR or `BACKLOG-DONE.md`.
- Anything under **Candidates** in the backlog is not agreed. Don't build it until Adam picks it.

| Prefix | Area |
|---|---|
| `pl` | Planning: income, accounts, spending, allocation |
| `ck` | Check-ins and tasks during the year |
| `yr` | Close-out, carry-over, history |
| `in` | Charts, projections, what-ifs |
| `fn` | Foundations: saving, login, security, code health |

## Git and parallel work

- `main` is the base for all new work. Never commit to it directly: one branch per task, `feature/<id>-short-name`, then a PR. Adam merges.
- Before starting something new, run `git fetch origin` and branch from `origin/main`. A checked-out branch may already be merged.
- **One session per task, each in its own worktree.** `.worktreeinclude` copies `.env.local` into it; run `npm install` there once. The dev server takes a free port on its own (`.claude/launch.json`).
- **Check the "Touches" note in the backlog before running two tasks together.** Tasks that share a file go one after the other. `src/screens/Workspace.jsx` holds the open year and all saving, so it is the usual clash.
- On a feature branch, edit `PRD.md` and the backlog files only through `/close-feature` or `/add-feature`. That keeps parallel branches from conflicting.
- All sessions share one Supabase project. Two sessions must not change the database setup at the same time.

## Data safety

- Rows in `workspaces` may be Adam's real finances. Ask before anything that rewrites, migrates or deletes them, and export a copy first.
- Test in guest mode (stored in the browser only) with a demo profile, or with a separate test account. Never on Adam's account.
- **The GitHub repo is public.** No real balances, account names, emails, keys or passwords in code, docs, commits, PRs or screenshots.
- Anything named `VITE_*` ships to every visitor's browser. Never put a secret there.
- Don't change `VITE_MASTER_KEY`: saved rows can't be read without the original value.

## Code

- React 19, Vite, Tailwind 3, plain JavaScript. Supabase for login and storage. Hosted on Vercel.
- `src/App.jsx` is only the login gate. `src/screens/Workspace.jsx` holds the years and every action on them; `PlanScreen` and `HistoryScreen` display them. `src/hooks/useFinancialState.js` holds the open year's data.
- `src/utils/` has the logic, without React: `planTotals`, `projectionEngine`, `taxEngine`, `yearLogic` (starting and closing years) and `storageEngine` (saving). Tests sit next to each file.
- A year is stored as `{ status, plan, actuals }` in one row per user per year.
- Saving has two paths, guest and logged in. Check both when you touch it.
- A new field on a year goes in `normalizeYear` (`yearLogic.js`), or it won't be loaded.
- Before a PR: `npm run build`, `npm run lint` and `npm test`, all clean.
- Keep the current look (white cards, slate and indigo, bold headings). Larger UI changes get a mockup first.
- Tax and contribution figures live in `src/utils/taxTables.js`. Changing one needs its IRS source noted there.
