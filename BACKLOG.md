# Backlog

Open work only. Requirements are in [`PRD.md`](./PRD.md) §5; finished work moves to [`BACKLOG-DONE.md`](./BACKLOG-DONE.md) through `/close-feature`.

`[ ]` to do · `[~]` in progress · `[-]` blocked. **Touches** lists the files a task mostly edits: tasks that share one shouldn't run at the same time.

## Milestone 1: Back to standard

Fix what exists before adding anything.

**First: needed to close 2026 and plan 2027, in build order**

- [ ] **fn1** · Saving loses the plan. When logged in, `saveSnapshot` merges into the still-encrypted row, so closing out drops the plan and each save wraps the last one (553 bytes to 48 KB in 12 saves). Fix, then check existing rows; older versions should be recoverable from the nested copies. **Touches:** `storageEngine`
- [ ] **yr1** · Close-out breaks the screen. `executeCloseOut` doesn't wait for the save and replaces all years with the result: the year picker empties, the review never opens, and the next year can't inherit balances until a reload. Starting a year from one that's still open also copies January balances; decide what it should do. **Touches:** `App.jsx`
- [ ] **fn2** · Autosave with a visible status. Replaces the Save button code that rewrites the focused element's HTML; if nothing is focused it wipes the page, which may affect Safari (untested). New years also aren't stored until the first save. **Touches:** `App.jsx`, `storageEngine`
- [ ] **ck1** · Save ticked tasks and the chosen day of the month. Both reset when you leave the page. **Touches:** `ActionChecklist`, `useFinancialState`, `App.jsx`
- [ ] **pl1** · Tax figures by year. Brackets and limits are fixed at 2024 values; add 2025-2027 from IRS sources. Also Head of Household and Married Filing Separately use Single brackets, and Social Security tax has no income cap. **Touches:** `taxEngine`, `AssetContributionManager`
- [ ] **fn3** · Privacy check. Signed-out access is refused (checked 2026-12-28); still to test that one account can't read another's rows (must pass before any friend joins), and to save the database rules in the repo. Remove the settings log in `supabaseClient`. Fix the "securely encrypt" wording on the login page, and hide the Google button (not enabled in Supabase). **Touches:** `supabaseClient`, `AuthLobby`

**Then: tidy up**
- [ ] **fn6** · Entry fixes: cursor jumping on backspace, renaming an item creating a new record, jumping to a newly added item, tab order. Recheck each first; the roadmap has some marked both fixed and open. **Touches:** entry rows in `components/ui`, `App.jsx`
- [ ] **fn7** · Summary wording, and a calmer emergency fund message when nothing is entered yet. **Touches:** `FoundationSummary`, `AllocationSummary`
- [ ] **fn4** · Fix the 6 lint errors and add tests for the tax, projection and saving code. **Touches:** `App.jsx`, `AuthLobby`, `WorkspaceLobby`, `YearInReviewModal`, new test files
- [ ] **fn5** · Split `App.jsx` (919 lines) into screens, so more tasks can run in parallel. Run it alone, last. **Touches:** `App.jsx`

**Can run together:** `fn1` + `pl1` + `fn3`, and `fn7` with any of them. `yr1`, `fn2`, `ck1`, `fn6`, `fn4` and `fn5` all touch `App.jsx`, so they go one at a time.

## Milestone 2: Improvements

After Milestone 1. Mock these up together before building any of them; picked candidates join here.

- [ ] **ck2** · Dated balance check-in, quarterly by default, monthly at most. Needs `fn1`. Q2, Q3.
- [ ] **ck3** · On-track view, plan against actual to date. Needs `ck2`.
- [ ] **ck4** · Year home screen with progress and what's due next. Needs `ck1`, `ck3`.
- [ ] **ck5** · Mid-year changes and re-plan. Needs `ck2`.

## Candidates (not agreed)

From the Notion roadmap, with overlapping items combined. Adam picks; picked items move up to a milestone.

**Planning**
- [ ] **pl2** · Guided step-by-step setup, and a shorter "what changed since last year?" version for returning years. Q6.
- [ ] **pl3** · Allocate by percentage with sliders, plus presets such as "max tax-advantaged first".
- [ ] **pl4** · Priority order: spare cash fills your list from the top down until it runs out.
- [ ] **pl5** · Goals such as "$50k for a house by 2029", tracked across years.
- [ ] **pl6** · Spending as a range, showing best and worst case.
- [ ] **pl7** · Planned overspending: allow a deliberate shortfall without alarms while the emergency fund is intact, and suggest cuts when it isn't.
- [ ] **pl8** · Growth presets: conservative, balanced, aggressive.
- [ ] **pl9** · Debt questions at setup, such as whether you carry a card balance.
- [ ] **pl10** · State and local tax by location instead of Low / Medium / High.
- [ ] **pl11** · Plan years that don't start in January.

**During the year**
- [ ] **ck6** · Calendar reminders for planned transfers.

**Charts and what-ifs**
- [ ] **in1** · What-ifs that never touch the saved plan: market drop, early retirement, refinancing.
- [ ] **in2** · Loan payoff schedule, principal against interest.
- [ ] **in3** · Cash flow chart improvements.

**Foundations and polish**
- [ ] **fn8** · Phone layout.
- [ ] **fn10** · Faster first load.

**Parked while this is mainly for Adam**
- [ ] **fn9** · Privacy policy and terms. Worth a short version before friends put real numbers in.
- [ ] **fn11** · A public page on why to use this.

**Suggest dropping:** user leaderboard (doesn't fit private finances), and moving Tailwind classes into a separate file (no benefit you'd notice).
