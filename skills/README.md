# skills/

Our own agent skills live here: `okui` (using the OKUI registry in a project), `okui-component` (authoring a component for it), `okui-showcase` (raising a component's page and examples to the showcase bar), `perf-review` (reviewing a change for size cost) and `perf-bench` (running and reading the size report).

This folder is the source. Each skill is installed from here into the agent folders (`.agents/skills/` for Cursor and Codex, `.claude/skills/` for Claude Code) with the skills CLI, so there is one copy per agent folder and this folder stays the only place to edit them. After a change, run this from the repository root and commit the copies and `skills-lock.json` with it:

```sh
bunx skills@latest add ./skills -s okui okui-component okui-showcase perf-review perf-bench -a claude-code cursor codex -y
```

The skills add no rule to `AGENTS.md`. They give the order of the steps and the traps, and point to `AGENTS.md` and the docs pages for the rules and facts. Keep it so: when a rule changes in `AGENTS.md`, check that the skills still say the same.

Third-party skills (`ui-sdk`, `shadcn`) are not stored here. They are installed straight into the agent folders and pinned in `skills-lock.json`. See "Agent skills" in `AGENTS.md`.
