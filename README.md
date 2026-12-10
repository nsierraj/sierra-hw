# Hello World App

A ServiceNow scoped application (`x_8897_hello_world`) built with the [ServiceNow Fluent SDK](https://www.npmjs.com/package/@servicenow/sdk). Metadata is written as TypeScript `.now.ts` files and compiled into platform records by `@servicenow/sdk` 4.14.0.

The app is a scaffold: it builds and installs, but it doesn't define any tables, rules or other metadata yet.

## Prerequisites

- Node.js and npm
- Access to a ServiceNow instance (a personal developer instance works)

## Setup

```bash
npm install
npx now-sdk auth --add <instance-url> --type basic --alias <alias>
```

Credentials are stored per user, not in this repo. Use `npx now-sdk auth --list` to see saved aliases and `--use <alias>` to change the default.

## Commands

| Command | What it does |
|---------|--------------|
| `npm run build` | Compiles `.now.ts` files into `dist/app` and packs to `target/` |
| `npm run deploy` | Installs the most recent build on the authenticated instance |
| `npm run transform` | Pulls instance changes back into `.now.ts` files (overwrites local edits) |
| `npm run types` | Fetches platform type definitions into `@types/servicenow` |

Always run `npm run build` and make sure it passes before deploying.

## Project layout

```
src/fluent/                 .now.ts metadata definitions
src/fluent/generated/keys.ts  $id → sys_id registry (generated, committed)
src/server/                 server-side modules imported by .now.ts files
src/client/                 client-side files
.claude/skills/             Claude Code workflow skills
```

## Claude Code workflow

This repo includes Claude Code skills from [ServiceNow-SDK-CC-Starter](https://github.com/ServiceNowDevProgram/ServiceNow-SDK-CC-Starter) for an issue-driven workflow:

```
/find-issues → /issue-interview → /git-issues-start → /git-issues-end
```

| Skill | What it does |
|-------|--------------|
| `/find-issues` | Audits the codebase and files selected findings as GitHub issues |
| `/issue-interview` | Turns an issue into a spec through Q&A and labels it `ready` |
| `/git-issues-start` | Implements `ready` issues in isolated worktrees and leaves changes uncommitted for review |
| `/git-issues-end` | Commits each issue on a feature branch, opens a PR that closes the issues when merged, and removes the worktrees |
| `/deploy [dev\|uat\|prod]` | Builds and installs to an instance. Only `dev` is configured; it uses the `snkb-pdi` auth alias. A `uat`/`prod` instance must share the dev instance's vendor code |
| `/push` | Commits everything on a feature branch, pushes it and opens a PR |
| `/teams-issue-summary <range>` | Produces a Teams-ready markdown table for a range of issues |

Project conventions for Claude Code are in [CLAUDE.md](CLAUDE.md). Release notes are in [RELEASES.md](RELEASES.md).

## Contributing

`main` is protected: every change goes on its own branch and merges through a pull request. Direct pushes and force-pushes to `main` are blocked for everyone. No approvals are required, so you can merge your own PR.

## References

- [ServiceNow SDK documentation](https://www.servicenow.com/docs/r/application-development/servicenow-sdk/servicenow-sdk-landing.html)
- [Build Anywhere, Run on ServiceNow: Deploying from External IDEs](https://www.servicenow.com/community/product-launch-blogs/build-anywhere-run-on-servicenow-deploying-from-external-ides/ba-p/3522466)
- [Building ServiceNow Apps via Claude Code and the ServiceNow SDK](https://www.servicenow.com/community/developer-advocate-blog/building-servicenow-apps-via-claude-code-and-the-servicenow-sdk/ba-p/3525677) (summarized in [docs/claude-code-sdk-quick-reference.md](docs/claude-code-sdk-quick-reference.md))
- [What's New in Now Assist for Creator: Australia Early Access](https://www.servicenow.com/community/servicenow-otto-for-creator/what-s-new-in-now-assist-for-creator-australia-early-access/ta-p/3506210)
- [More Calls, More Builds: The #BuildMoreWithBuildAgent Challenge](https://www.servicenow.com/community/developer-advocate-blog/more-calls-more-builds-the-buildmorewithbuildagent-challenge-is/ba-p/3525083)
- [ServiceNow SDK: Claude Code Starter](https://github.com/ServiceNowDevProgram/ServiceNow-SDK-CC-Starter): source of the skills in `.claude/skills/`
