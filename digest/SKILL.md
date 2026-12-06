---
name: digest
description: "Summarize where the current session stands as a one-screen TL;DR in plain words: the original request and the current one, what was done and what proves it, what is left and why, and every open question, decision, approval, or action waiting on the user. Use when the user asks for a digest, recap, status, \"where are we\", \"what's left\", or \"what's waiting on me\" for the work in this session. Read-only. Not for handing work to a new session, which is `handoff`, or for a spoken team update, which is `standup`."
---

# Digest

The user has lost the thread of a long session, or wants to check it. They read the digest once, maybe on a phone, and then decide what to do next. It answers four questions: what was I asking for, what's finished, what's left, and what are you waiting on me for.

The request is whatever the user typed after the command. It may narrow the digest, such as "just the open decisions". It may be empty.

## Boundaries

- Read-only. A digest reports; it does not start, retry, or finish work. If the digest shows something you should be doing, say so as its last line and do it after the user replies, or in the same turn only if the user's standing instructions already cover it.
- Report, don't re-decide. A decision the user made stays made. A recommendation you already gave keeps its wording unless something new changed it, and then say what changed.
- No new findings. If gathering the facts turns up something new, such as a failing check, report it as new and mark it as found just now.

## 1. Gather from the record

Read the whole conversation, including any summary left by a context compaction. The summary is the oldest source and the likeliest to be stale.

- **The requests.** Find the user's first request in this session and every later message that changed the goal, its scope, or a decision. Use the user's own words for each, shortened. If the goal shifted, the current request is the latest one, and the digest names both.
- **Done.** Count something as done only when the conversation shows it happened: merged, deployed, sent, passed, created. Give each item its proof in a few words, such as "merged", "live", or "all checks passed". Something you started but did not see finish is "in progress", not done.
- **Left.** Every step still needed for the current request. For each one, say why it is not done: waiting on the user, waiting on someone else, waiting on a running job, blocked by a named problem, or simply not started.
- **Waiting on the user.** Every open question you asked and they have not answered, every decision or approval only they can give, and every action only they can do, such as signing in, typing a password, or approving on another site. A question buried in an earlier reply still counts. Pair each with your recommendation when you have one.

Check anything that changes on its own before you state it: a running job, a deployment, a pull request's status. Use one cheap read per item. If you cannot check, say "last seen" with the time. Do not run long checks; the digest should come back quickly.

## 2. Write it

Write the whole digest in plain words. If the `plain` skill is available, follow it. Otherwise: everyday words with the real term in brackets after them the first time, no file paths or internal labels unless the user must act on them, and everything you name either named first by the user or explained in a few words.

Use this shape, in this order:

```
**TL;DR:** <one or two sentences: where things stand and the single most important thing waiting on the user>

**Asked for:** <the original request>. Now: <the current request, if it changed, and who changed it>.

**Done**
- <item> (<proof>)

**Left**
- <item>: <why it is not done>

**Waiting on you**
1. <question, decision, or action> (<recommendation, if any>)
```

- Order "Left" by what happens next, and "Waiting on you" by what unblocks the most work.
- If nothing waits on the user, write "Nothing is waiting on you." Never leave the section out.
- Merge small items. Three to five bullets a section is the most a reader holds; group the rest, such as "three cleanup steps".
- Fit one screen, about 200 words. Cut background and how things work inside before you cut any item the user must act on.
- End with one optional line offering detail, such as "Want the reasons behind the go-live list?"

## 3. Check before sending

1. Every "done" item has proof from the conversation, not from what you meant to do.
2. Every "left" item says why.
3. Every question you asked the user that is still unanswered appears under "Waiting on you".
4. Nothing reads as settled that the user has not decided.
5. It makes sense to someone who skimmed the earlier messages.
