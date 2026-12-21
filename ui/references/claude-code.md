# Claude Code notes

Detail for running this skill in Claude Code. Other agents can skip this file.

- In auto mode, the permission check can refuse a subagent's paid image-generation call, such as Figma's `generate_image`, even after the user's approval was relayed to the subagent. The same call worked from the main session, where the approval is in the conversation.
- Do not work around a refusal with another image tool. Make the call from the main session, or ask the user to allow the tool in Claude Code's permission settings.
- Give subagents the result by its node ID, and let them build from there.
