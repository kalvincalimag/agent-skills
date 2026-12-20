# Reading sessions in Claude Code

Read this file at step 1, when the skill runs in Claude Code.

## List the sessions

Call `ListAgents`. Each row starts with the session's name. A subagent of this session is out of scope; its report already comes back here.

## Find a session's transcript

Each local session writes its transcript as a JSON Lines file under the Claude configuration folder: `projects/<project folder>/<session id>.jsonl`. The project folder is the session's working directory with path separators replaced by hyphens.

Find the file by the session's name or a phrase from its latest message. Search only the newest files, and only their last few megabytes. Transcripts grow past 50 MB, and a full-file search is slow and floods this session's context.

## Read what it is waiting on

Run [pending.js](pending.js) with Node:

```bash
node pending.js <transcript.jsonl> [since ISO time] [tail megabytes, default 8]
```

It reads only the end of the file and prints, in order:

- every question tool call with no answer yet, with its options;
- the session's assistant messages since the given time, so that a question asked in plain text is visible;
- the time of the last activity, so that an idle or stalled session shows.

Write its output to a scratch file and read the tail of that file.

## A cloud session

For a cloud session, read its events through the remote-session tool if one is connected. Otherwise say that its transcript is not readable from here and ask the user to paste its latest question.
