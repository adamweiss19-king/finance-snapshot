# Finance Snapshot: Product Requirements

**Status:** Living document, first version rebuilt from the Notion roadmap and specs
**Last updated:** December 28, 2026

## 1. Summary

Finance Snapshot helps you make one money plan at the start of the year and stick to it. You record what you have, what you owe and what you expect to earn, then decide where every spare dollar goes. During the year you come back now and then to see whether you're on track. In December you close the year out, compare it with the plan, and start the next one from real numbers.

## 2. Goals and non-goals

**Goals**

- A plan you can finish in one sitting in January.
- A quarterly check-in that takes a few minutes and answers "am I on track?"
- A close-out that shows plan against reality and rolls into next year.
- Data you can trust: nothing lost, nothing silently overwritten.
- $0 a month to run.

**Non-goals**

- Not a budgeting app. No transactions or daily spending.
- Not an account aggregator. No bank connections; use it alongside something like Monarch.
- Not financial advice. The disclaimer stays visible.

## 3. Who it's for

Adam, on real numbers. Friends can make an account and use it too, but their needs don't drive what gets built. Onboarding, marketing and legal pages wait. Keeping each person's data separate doesn't: that has to be proven before a friend joins.

## 4. The year

| When | What you do | State today |
|---|---|---|
| January | Record balances and income, allocate until $0 is unassigned | Works |
| During the year | Tick off transfers, update balances, compare with the plan | **Mostly missing.** Ticks are saved, but there is no check-in |
| December | Enter final balances, close, review | Works |
| Next January | Start from last year's real balances | Works. If last year isn't closed yet, starts from its projected balances, marked as estimates |

## 5. Features

### Already built

Income, asset, debt and spending entry · tax estimate · contribution limit warnings · allocation with an unassigned-cash tracker · emergency fund runway · year-end projection, with and without property · cash flow chart · task list by month, quarter or one-time · home and mortgage wizard · close-out with a check for unchanged balances · year in review · history and plan-vs-actual reports · demo profiles · guest mode · accounts with cloud saving

### Milestone 1: Back to standard

*Fix what's already there before adding anything. Built, except for running the two-account test in `fn3`.*

- **fn1** Saving a year keeps both its plan and its actuals, and the saved size doesn't grow with each save.
- **yr1** Closing a year keeps every other year on screen, shows the year in review, and starts the next year from the closing balances. A year started while the last one is still open uses its projected December 31 balances, marked as estimates.
- **ck1** Ticked tasks are saved with the year.
- **pl1** Tax brackets and contribution limits are stored per year. The app uses the plan's own year and says so when it has to fall back to older figures.
- **fn2** A Save button with a clear saved, unsaved or failed state, and a warning before unsaved changes are lost.
- **fn3** Each person can only reach their own rows, confirmed by a test with two accounts. The app stops printing its settings to the browser console, and any wording about encryption matches what it really does. Sign-ups stay open.
- **fn6** Typing and editing behave: the cursor stays put, renaming an item keeps the same record, and a new item is brought into view.
- **fn7** Summaries say what they're summing, and nothing raises an alarm before there's data.
- **fn4** Lint is clean, and the tax, projection and saving code has tests.
- **fn5** `App.jsx` is split into screens, with no change in behavior.

### Milestone 2: Improvements

*Starts once Milestone 1 is done. The core is sticking to the plan: opening the app mid-year answers "am I on track?" Direction agreed; details get settled in a mockup.*

- **ck2** Check-in: enter today's balances in a few minutes. Built around quarters, with monthly as the most often anyone would need. Each check-in is dated and kept, and never changes the plan.
- **ck3** On-track view: where the plan says you'd be by now, where you are, and which accounts are behind.
- **ck4** Year home screen: once a plan is set, open on progress, what's due next and the last check-in, instead of the full entry form.
- **ck5** Mid-year changes: record a raise, windfall or large expense and re-plan the rest of the year, keeping the original plan for comparison.

### Candidates

Everything else from the Notion roadmap is listed in `BACKLOG.md` under Candidates. None of it is agreed.

## 6. Open questions

- **Q2** On a check-in, do you update every balance or only the ones that matter to the plan?
- **Q3** Should spending be part of a check-in, or do balances tell you enough?
- **Q5** Should saved data be encrypted so that even the database owner can't read it? Today the key ships inside the public app, so it adds little; the login and database rules do the protecting. Real encryption would mean a passphrase that can't be recovered if forgotten.
- **Q6** Keep the one long planning page, or split it into steps?

## 7. Technical notes

- React, Vite and Tailwind, with Supabase for login and storage and Vercel for hosting.
- One `workspaces` row per user per year, holding `{ status, plan, actuals }`.
- Projections are deliberately conservative: new contributions earn 0% in their first year, and debt interest is charged on the opening balance.
