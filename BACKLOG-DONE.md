# Backlog: done

Archive of finished work, newest first. `/close-feature` adds to it.

## December 28, 2026: Back to standard

- **fn1** · Every save keeps both the plan and the actuals, and rows stay the same size. Plans buried by the old bug are found again when a year is opened. A year that can't be read is never overwritten.
- **yr1** · Closing a year waits for the save, keeps every year on screen and opens the review. If the save fails, the numbers stay put. Starting a year from one that's still open uses its projected December 31 balances, marked as estimates.
- **ck1** · Ticked tasks and the day of the month are saved with the year.
- **pl1** · Tax brackets and limits for 2024-2027 from IRS documents, for all four filing statuses. Social Security tax stops at the yearly cap. The app says when it's using another year's figures.
- **fn2** · Kept the Save button, with a clear saved / unsaved / failed status and a warning before leaving with unsaved changes. New years are stored right away.
- **fn3** (most of it) · Settings no longer logged, Google button removed, honest wording on the login page, and `npm run check:privacy` written. Running it is still open.
- **fn6** · Decimals can be typed, the cursor stays put, new items scroll into view, and renamed items stay matched in reports.
- **fn7** · Clearer summary label, and no emergency fund warning on an empty year.
- **fn4** · Lint is clean. Tests cover taxes, projections, saving and starting a new year (`npm test`).
- **fn5** · `App.jsx` split into screens under `src/screens`.

## Before this backlog (February to May 2026)

Versions 1 to 4.5, planned in Notion: the features under "Already built" in [`PRD.md`](./PRD.md) §5, ending with accounts and cloud saving.
