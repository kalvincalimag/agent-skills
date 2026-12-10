# Dispatch in Claude Code

Read this file at step 4, when the Chief Agent runs in Claude Code.

## Find the target

Call `ListAgents`. Each row starts with the session's name, and the name is the address. Rows cover other local sessions, cloud sessions, and subagents of this session.

A subagent of this session is never a dispatch target. Its final report returns here, which breaks the no-callback contract.

Match `<X-AGENT-NAME>` against the session names. When two rows share the name you want, treat them as several plausible matches and ask the user.

## Send the brief

Call `SendMessage` with `to` set to the name exactly as its row prints it. Add the row's `[ref]` only when two rows share the name or an error asks for it. Put the whole brief in `message` as text. An `@` file reference attaches nothing on the receiving side.

Do not pass `notify_when_idle`. A completion notice is a callback.

## Read the result honestly

- A successful send means the message reached the session. A busy session reads it at its next tool round.
- A session in a different permission mode holds the message until its user approves it there. Tell the user to check that session when the result says so.
- The receiving session treats the brief as a message from another session, not as its user's own instruction. It may ask the user to confirm before it commits, pushes, deploys, or takes another outward action. That is expected. Do not word the brief to get around it.
- A delivery notice that reports a refusal means the brief did not land. Report it and leave the brief ready to copy and paste.

## Start a new session, only when the user picks that choice

A named background session starts with the command below, run from the directory the mission belongs to. Ask the user for that directory when the sources do not make it obvious.

```bash
claude --bg --name "<X-AGENT-NAME>" "<the brief>"
```

Write the brief to a temporary file first and pass its contents, so that quotes in the brief survive the shell. Remove the file afterward. The command prints the session id, which `claude attach` takes. Give that id to the user in the dispatch confirmation.
