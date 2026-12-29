# Backlog

Open work only. Requirements are in [`PRD.md`](./PRD.md) §5; finished work moves to [`BACKLOG-DONE.md`](./BACKLOG-DONE.md) through `/close-feature`.

`[ ]` to do · `[~]` in progress · `[-]` blocked. **Touches** lists the files a task mostly edits: tasks that share one shouldn't run at the same time.

## Milestone 1: Back to standard

Built. One check is left:

- [ ] **fn3** · Prove accounts are kept apart, before any friend joins. Adam runs `npm run check:privacy -- <email>` (it creates two throwaway accounts), then the database rules get saved in the repo. **Touches:** `supabase/`

## Milestone 2: Improvements

After Milestone 1. Mock these up together before building any of them; picked candidates join here.

- [ ] **ck2** · Dated balance check-in, quarterly by default, monthly at most. Q2, Q3.
- [ ] **ck3** · On-track view, plan against actual to date. Needs `ck2`.
- [ ] **ck4** · Year home screen with progress and what's due next. Needs `ck3`.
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
- [ ] **pl12** · Closer tax estimate: pre-tax 401(k), HSA and FSA contributions lower taxable income, and the finer self-employment rules.

**During the year**
- [ ] **ck6** · Calendar reminders for planned transfers.

**Year end**
- [ ] **yr2** · When a year is closed after the next one was started from estimates, offer to swap in the final balances.

**Charts and what-ifs**
- [ ] **in1** · What-ifs that never touch the saved plan: market drop, early retirement, refinancing.
- [ ] **in2** · Loan payoff schedule, principal against interest.
- [ ] **in3** · Cash flow chart improvements.

**Foundations and polish**
- [ ] **fn8** · Phone layout. The top menu runs off the screen, which hides Logout.
- [ ] **fn10** · Faster first load.
- [ ] **fn12** · "Forgot password" on the login page. There's no way to reset one today.
- [ ] **fn13** · Autosave instead of the Save button.

**Parked while this is mainly for Adam**
- [ ] **fn9** · Privacy policy and terms. Worth a short version before friends put real numbers in.
- [ ] **fn11** · A public page on why to use this.

**Suggest dropping:** user leaderboard (doesn't fit private finances), and moving Tailwind classes into a separate file (no benefit you'd notice).
