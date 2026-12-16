---
name: wrap-up
description: "Prepare the current session to close: sync every piece of durable knowledge from it into the project's brain and deliver that writeback, record what changed outside the machine and what is still open, clean up what the session created, and end with a short close-out report that says whether it is safe to close. Use only when the user invokes it by name, such as /wrap-up. Not for moving unfinished work to a new session, which is `handoff`, or for a read-only recap, which is `digest`."
disable-model-invocation: true
---

# Wrap-up

The user is about to close this session. Once it closes, anything that lives only in the conversation is gone, and anything the session left running or lying on disk stays behind. Wrap-up fixes both. The brain ends up holding everything worth keeping, the machine holds nothing the session no longer needs, and the user gets one short report that says it is safe to close, or names what is in the way.

## Boundaries

- **Work that will continue goes through `handoff`.** Wrap-up writes no pickup note and no opening prompt. If the work is unfinished and the user means to pick it up later, record the open items (step 3) and offer `handoff` in the report. Run it only if the user asks.
- **The only outward action is delivering the brain writeback,** as the brain's rules and the user's standing instructions allow. Do not push, merge, deploy, post, or delete anything else to tidy up. A loose end outside the brain goes in the report.
- **Writeback is not a done-gate.** If a write, commit, push, or merge fails, report the exact failure and carry on with the rest.

## 1. Find the brain and read its rules

Follow `handoff` Part 1. Read the brain's `AGENTS.md` and memory index before writing anything. Its rules decide where each kind of knowledge goes and what must stay out.

If the session touched several projects that each have a brain, sync each one into its own brain. If there is no brain, say so once and offer `new-brain`. If the user declines, list the durable items in the report so none is lost without notice.

## 2. Take the inventory

Follow `handoff` Part 2 for every repository the session touched and for the whole conversation, from its first message. Add two lists that matter at close:

- **Outward actions.** Everything the session changed outside this machine: pushes, merges, pull requests, deployments, settings, secrets, uploads, messages, deletions. For each, give the target, what changed, and the proof, such as a link, an id, or a read-back.
- **What the session created.** Worktrees, branches, scratch and downloaded files, build output, containers, background tasks and monitors, dev servers, browser tabs.

If the conversation was compacted, mark the items that come only from the summary, and check each against its source before writing it down.

## 3. Sync what the brain does not already hold

Before writing an item, search the brain's default branch for it, and any writeback branch this session already pushed. Update an entry that covers it in place. Add a new entry only when none does. Place each item by the table in `handoff` Part 3, leaving out the pickup note row.

- Facts about the project, decisions, and what happened in the session go in the brain.
- Facts about this machine or the user's own setup go where the user's instructions put them, often the agent's own memory, when the brain's rules keep them out.
- Unfinished work goes where the brain keeps open items, such as the session file's open list or an active plan. Say what is left, who it waits on, and why.
- Never write a secret, a signed URL, or a session credential. Name where it lives instead, if the brain's rules allow that.

Then tick off the inventory. Every item now lives in a named file, or you dropped it on purpose because it will not stay true.

## 4. Check and deliver the writeback

Run the writeback review in `handoff` Part 3 when the writeback meets its condition. Then run the checks the brain's `AGENTS.md` names, plus `git diff --check`. Stage only this session's files and review the staged diff. Deliver as the brain's rules and the user's standing instructions say, for example a branch, a pull request, and a merge once its checks pass. Then read the result back from the remote: the merge commit, or the pushed branch and its open pull request.

## 5. Clean up

Remove what the session created and no longer needs, following the user's cleanup rules:

- Stop the background tasks, monitors, and servers this session started, by their own ids.
- Close the browser tabs it opened.
- Delete its worktrees, temporary branches, scratch files, downloads, and build output.

Look before deleting. Check a folder for links that point outside it, and remove those links in a way that does not follow them. Keep anything that holds work saved nowhere else, such as uncommitted changes or an unpushed branch, and say why. Never remove what the user or another session created.

## 6. Check for loose ends

Make one cheap read for each:

- Each repository the session touched: uncommitted changes, unpushed commits, and pull requests this session opened that are still open.
- Jobs still running whose result matters, such as CI, deployments, or long commands.
- Questions the user has not answered, and approvals or actions only the user can give.

## 7. Report

Keep it to about six lines, in this shape:

```
**Safe to close.**  or  **Not yet: <the one thing in the way>.**
Brain: <what was written, with links to the files or the merged pull request>
Changed outside this machine: <short list, or "nothing">
Open: <items left and who each waits on, or "nothing">
Waiting on you: <questions or actions, or "nothing">
Removed <what>; kept <what> because <why>.
```

Say "Safe to close" only when closing loses nothing: the writeback is delivered, no work exists only in this session, and no running job's result is still needed. Otherwise name what is in the way. When unfinished work will continue, add one line offering `handoff`.
