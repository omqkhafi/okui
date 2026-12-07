# skills/

Our own agent skills live here: `okui` (using the OKUI registry) and `okui-component` (authoring a component for it). They are added in later steps.

This folder is the source. Each skill is installed from here into the agent folders (`.agents/skills/` for Cursor and Codex, `.claude/skills/` for Claude Code) with the skills CLI, so there is one copy per agent folder and this folder stays the only place to edit them.

Third-party skills (`ui-sdk`, `shadcn`) are not stored here. They are installed straight into the agent folders and pinned in `skills-lock.json`. See "Agent skills" in `AGENTS.md`.
