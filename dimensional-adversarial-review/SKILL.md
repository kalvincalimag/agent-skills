---
name: dimensional-adversarial-review
description: "Review one thing, such as notes, a strategy, a document, a spreadsheet, a pull request, or a design, by trying to disprove it on a few named dimensions, with evidence for every finding. Asks what to review and on which dimensions, and recommends dimensions when the user names none. Use only when the user invokes it by name, such as /dimensional-adversarial-review, or when another skill points to its method. Not for attacking an implementation plan, which is `plan`, or for proving that a change works, which is `verify`."
disable-model-invocation: true
---

# Dimensional adversarial review

A dimension is one question the work must survive, such as "would a new reader do the right thing from this alone?". Naming a few dimensions keeps the review on what matters. The purpose is precision. A review that finds little and says so has done its job.

## 1. Settle the target and the dimensions

Take both from the user's message when they are there, and do not ask again. Otherwise ask one question that covers what is missing:

- **Target.** When the conversation points to one obvious target, propose it. Otherwise ask what to review.
- **Dimensions.** When the user names none, recommend three or four, each with one line on what it would catch here. Draw them from what the target is for, who uses it next, and what the conversation shows the user cares about or has already corrected. Let the user accept, change, or replace them.

Use these as starting points, not a checklist:

| Target | Dimensions to consider |
| --- | --- |
| Notes or a handoff | Coverage, drift, fidelity |
| A strategy or decision | Missing evidence, hidden assumptions, scope beyond the goal, what is hard to undo |
| A document for other people | Accuracy, clarity to a first-time reader, sentences that read two ways |
| A spreadsheet or test list | Duplicates, gaps, expected results that are wrong or cannot be checked |
| Code or a pull request | Correctness, failure handling, effects outside the diff, unneeded code |

When another skill points here with its own target and dimensions, skip this step.

## 2. Set up the reviewers

- Use a reviewer that did not write the work, such as a subagent with a clean context. One reviewer is the default. Add a second only when a dimension needs different information, for example a cold reader who must not see the conversation.
- Give each reviewer the target, the source of truth to check it against, its dimensions, and what is already agreed and not up for debate. Do not give it your own opinion of the work or the findings you expect.
- Make the reviewer read-only. Remove secrets from anything you hand over.
- Tell it to try to disprove the work, to report at most about ten findings, to suggest the smallest fix for each, and to say plainly when a dimension is clean.

If no reviewer can be started, do the review yourself, one dimension at a time, and say that it was not independent.

## 3. Require evidence

Each finding names its dimension, its place in the target, the evidence, the consequence, and the smallest fix. Evidence is a quote, a file and line, a source, or a result that can be reproduced. Drop a finding that has none.

| Severity | Meaning |
| --- | --- |
| P0 | Someone acting on this does the wrong thing, or undoes a decision |
| P1 | Someone has to guess, or meaning that matters is lost |
| P2 | Polish |

## 4. Check the findings, then fix

1. Check each P0 and P1 against its source yourself. Reviewers can be wrong.
2. If the user asked only for a review, report the findings and change nothing. If the user asked for fixes, or the work is yours to finish, fix the confirmed P0 and P1 findings.
3. Correct or cut text before adding any. Do not add process, sections, or scope to answer a finding.
4. Bring the user any finding that would change something they decided. Never settle it silently in an edit.
5. Stop after one round. Run a second only when a fix changed the meaning of a decision, or the user asks for one.

## 5. Report

Keep it to one screen. Lead with the verdict in one sentence. Then give what was found under each dimension and what was fixed, name the clean dimensions, and list what the user must decide. Mention rejected findings only when the reason would matter to the user.
