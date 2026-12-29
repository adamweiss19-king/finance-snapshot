Finish a feature and open its PR.

Usage: `/close-feature <id>`

1. **Check the branch.** Must be the feature's own branch, not `main`. Run `git fetch origin` and confirm it isn't already merged. Look at `git status` so nothing is left behind.
2. **Check it works.** Run `npm run build`, `npm run lint` and `npm test`, and walk through the changed screen in guest mode. If saving changed, check the logged-in path with a test account too. Report failures and stop; don't close broken work.
3. **Move the backlog entry** from `BACKLOG.md` to `BACKLOG-DONE.md` with the date and what shipped. If part is still open, leave a shorter entry behind saying only that.
4. **Update `PRD.md`.** Fix the §5 bullet if what we built differs from it. For §6 questions this answered, confirm the answer with Adam, put it where it belongs and delete the question.
5. **Catch loose ideas.** Look back through the conversation for anything parked ("later", "not now") or left out of scope. Propose each through `/add-feature`, or say there were none.
6. **Check the in-app wording.** If this changed how a step works, update the Tour (`WelcomeModal.jsx`) and tooltips.
7. **Commit** the close-out as `chore: close out <id>`.
8. **Open the PR** into `main`: push the branch, then `gh pr create` titled `<id>: <short description>`, with 2-4 bullets on what changed and a short list of things to try. The repo is public, so nothing personal in the text or images. Don't merge.
9. **Finish with** the PR link and the next 1-2 tasks from the backlog, noting whether they can run in parallel. Don't start them.
