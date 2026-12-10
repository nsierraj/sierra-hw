# Hello World App

A ServiceNow scoped application (`x_8897_hello_world`) built with the [ServiceNow Fluent SDK](https://www.npmjs.com/package/@servicenow/sdk). Metadata is written as TypeScript `.now.ts` files and compiled into platform records by `@servicenow/sdk` 4.14.0.

The app is **Compliance Docs**, Release 1 of [PRD.md](PRD.md): US truck Bills of Lading with advisory validation (required fields, freight class, FMCSA carrier authority), a PDF with Code 128 barcodes, a searchable repository, a compliance dashboard and an append-only audit trail. Validation results are not legal or regulatory advice.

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

## After the first deploy

1. Give users the `x_8897_hello_world.coordinator` role, or `x_8897_hello_world.admin` (includes coordinator).
2. The FMCSA carrier check is **off** for the demo, so carriers show "Not checked". To turn it on, register for a free webKey on the [FMCSA developer site](https://mobile.fmcsa.dot.gov/QCDevsite/), set it in `x_8897_hello_world.fmcsa.webkey` (never commit it), and set `x_8897_hello_world.fmcsa.enabled` to `true`.
3. The PDF Generation Utilities plugin (`com.snc.apppdfgenerator`) must be active.
4. Open **Compliance Docs > Dashboard** in the navigator (page `x_8897_hello_world_compliance.do`).

Demo data uses fictional companies and USDOT numbers (`999999xx`), and its carrier statuses (including those on the dashboard) are sample values. Demo finalized BOLs have no PDF until you use **Generate PDF**.

## Demo walkthrough (3 to 5 minutes)

Run it as a coordinator who is not a system admin.

1. **Dashboard:** counts by status, finalized per week, the out-of-service demo carrier, open findings.
2. **New BOL:** enter shipper and consignee, give one a four-digit ZIP to show the inline check, enter any USDOT number, and save.
3. **Add a line:** weight 960 lb, 48 x 40 x 48 in, one pallet, class 85. Validation suggests class 70 from the density.
4. **Fix and revalidate:** correct the ZIP. The result refreshes after each save.
5. **Finalize:** the dialog lists any open findings. Download the PDF and scan its barcode.
6. **Void:** give a reason. The VOID-stamped PDF is added and the original is kept. Then **Duplicate as new draft**.
7. **Audit:** show the timeline on the BOL, then the global audit log as a compliance admin.

## Checks still to run on an instance

The build and the local tests don't exercise the platform. After deploying, confirm:

- Saving a new BOL opens its view, and a new line is attached to that BOL.
- The PDF renders both barcodes and they scan; the file names end in `.pdf`.
- Only if the carrier check is turned on: the live FMCSA lookup returns a status for a real USDOT number, run as a coordinator.
- A finalized BOL, its lines and its PDF can't be edited or deleted; a draft can be deleted.
- Deploying a second time with demo data installs without errors.

Outbound HTTP logging on the instance can record the FMCSA request URL, which contains the webKey.

## Local tests

```bash
node --import ./test/resolve-ts.mjs --test test/*.test.ts
```

They cover the platform-free logic in `src/server/domain/` and `src/client/utils/` and need Node 22.18 or later.

## Project layout

```
src/fluent/                 .now.ts metadata definitions
src/fluent/generated/keys.ts  $id → sys_id registry (generated, committed)
src/server/                 server-side modules imported by .now.ts files
src/server/domain/          platform-free rules, barcode and PDF layout
src/client/                 React UI page
test/                       local tests for the platform-free logic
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
