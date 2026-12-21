# Delegation brief template

Fill in every part. Write for a reader who has no memory of the Chief Agent session: real paths, real names, whole sentences. Leave out the CTO review, your reasoning about the braindump, and anything the user rejected.

For a braindump marked `[run here]`, write "This session" under "Target agent", and replace the text under "Ownership and no-callback contract" with: "This session owns the mission end to end after the user approves this brief. It reports to the user here."

The first line is what the target session's user sees as a preview, so keep it one self-contained sentence.

```
Mission brief, approved by the user in their Chief Agent session: <mission title>

## Target agent
<X-AGENT-NAME>

## Mission and target impact
<One or two sentences: the business or product outcome, and what is different when the mission is done.>

## Context starting points
<Exact brain paths, decision records, links, and repository entry points found during reconnaissance, each with a few words on why it matters.>
<Work in flight or earlier decisions that touch this mission.>
<Sources named in the braindump that the Chief Agent could not read, marked as unread.>

## Refined objectives and execution scope
1. <Objective, most important first, concrete enough to verify.>
2. <...>

Candidate parallel workstreams:
- <Independent repository, module, or audit surface, when the work splits that way. Otherwise "None found".>

## Non-goals and guardrails
- <What not to touch, change, or over-engineer.>
- Your session's standing rules and approval gates still apply. This brief gives you ownership of the work, not new permissions.

## Definition of done and verification
- <A check the agent can run or observe, with the result that proves the objective.>

## Parallel execution and subagent autonomy
You are authorized and encouraged to run subagents in parallel for independent workstreams, such as auditing separate repositories or services, researching distinct subsystems, or making implementation and documentation changes that do not overlap. Keep coordination, integration, and conflict resolution in your own session. At every checkpoint (a merge, a passed gate, an answer from the user, a finished worker, or the start of a wait), check again for work that is now independent and does not conflict with anything running, and start it. Start nothing just to keep work running in parallel.

## Brain write-back
<Where to record key findings, architectural decisions, and changes in the brain, following the brain's own rules. Write "Not applicable" when the mission has no brain.>

## Ownership and no-callback contract
You now have full autonomous ownership of this mission. Execute end-to-end, spin up and manage parallel subagents for independent workstreams where applicable, make and document reasonable engineering trade-offs, and keep all subagent coordination, progress, deliverables, and any human-decision blockers in your own session. Neither you nor any subagent you spawn should message, ping, report status, or escalate back to the Chief Agent.
```
