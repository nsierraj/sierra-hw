# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A ServiceNow Fluent SDK application (`Hello World App` on the instance, scope `x_8897_hello_world`). Metadata is authored as TypeScript `.now.ts` files and compiled by `@servicenow/sdk` (pinned to 4.14.0 in `package.json`).

The app is **Compliance Docs**, a US truck Bill of Lading demo with a React UI page. `PRD.md` holds the requirements, and `README.md` describes the features and what has been verified on an instance.

Docs are versioned with the installed SDK. Use `npx @servicenow/sdk explain <topic> --format=raw` (add `--peek` to preview) rather than relying on memory.

## Commands

```bash
npm install            # one-time; installs @servicenow/sdk and @servicenow/glide
npm run build          # now-sdk build: compiles .now.ts and writes output to dist/app, pack to target/
npm run deploy         # now-sdk install: pushes the most recent build to the authenticated instance
npm run transform      # now-sdk transform: pulls instance changes back into .now.ts files (overwrites local edits)
npm run types          # now-sdk dependencies: fetches platform type definitions into ./@types/servicenow
```

- There is no lint or test script defined. Don't invent one.
- Local tests for the platform-free logic run with `node --import ./test/resolve-ts.mjs --test test/*.test.ts`. They don't exercise the platform, and neither does the build.
- Always run `npm run build` and confirm it passes before `npm run deploy`. A failed build leaves stale artifacts that deploy would push.
- Don't deploy unless the user asks. Scaffolding or editing code should end at build.
- Auth is per-user, not per-project: `npx now-sdk auth --list`, `--add <url> --type basic|oauth`, `--use <alias>`.
- Run `npx @servicenow/sdk <subcommand> --help` before first use of a subcommand; flags are not listed at the top level.

## Layout and configuration

`now.config.json` does not override the defaults, so these paths apply:

- `src/fluent/` — `.now.ts` metadata definitions (`fluentDir`)
- `src/fluent/generated/keys.ts` — auto-generated `$id` → sys_id registry (`generatedDir`). Commit it.
- `src/server/` — server-side TypeScript modules imported by `.now.ts` files (`serverModulesDir`). `domain/` is platform-free and tested locally; `services/`, `rules/` and `rest/` call Glide APIs
- `src/client/` — client-side files (`clientDir`)
- `metadata/` — XML metadata, used only for brownfield conversion via `transform`
- `dist/` and `target/` — build/pack output (gitignored)

Editor: `.vscode/extensions.json` recommends `servicenow.fluent-language-extension`.

## How the pieces fit together

- A `.now.ts` file calls an API such as `BusinessRule`, `Table`, `Record`, or `ScriptInclude` from `@servicenow/sdk/core`. The build turns each call into platform XML records. Only the import from `@servicenow/sdk/core` is needed; the `Now` global and data helpers such as `Duration()` and `FieldList()` are ambient and must not be imported.
- Script logic lives in `src/server/` as modules that `.now.ts` files import and pass to `script:` properties. Modules need explicit `@servicenow/glide` imports for `gs`, `GlideRecord`, and similar APIs. The exception is Script Include class files, which must not import them.
- APIs whose script field is string-only (ScriptInclude, ClientScript, UiPolicy, SPWidget, Record data) must use `Now.include('<relative path>')` or inline strings instead of module imports. Client scripts and HTML/CSS always use `Now.include`.
- `keys.ts` is the identity layer. Each `$id: Now.ID['key']` maps to a sys_id on first build, and every later build reuses it. Removing a definition from source with its key still in `keys.ts` makes the build emit a delete record that propagates to every instance on upgrade.
- `package.json`'s `imports` map `#now:*` to `./@types/servicenow/fluent/*/index.js`, which `npm run types` generates.

## Rules that aren't obvious from the code

- **Relative imports between server modules must end in `.ts`** (`from './records.ts'`). The build passes without it, but the instance can't resolve the import, so every rule and endpoint using it fails at runtime.
- Table names are limited to 30 characters, which leaves 11 after the `x_8897_hello_world_` prefix.
- BOL validation is advisory: don't make columns `mandatory`. The only hard blocks are editing a non-draft BOL, deleting a finalized or voided one (including its lines and PDFs), and changing audit events, all enforced by business rules.
- Properties and freight classes install with `installMethod: 'once'`, so changing their values in source doesn't update an instance that already has them.
- **Never invent sys_ids.** Use `Now.ID['descriptive-key']` for new records. Reference same-project records by passing the exported variable (or `.$id`), not a raw sys_id or `Now.ID` in a data field.
- **Do not delete a `Table()`, `BusinessRule()`, `Record()`, or similar call without asking the user first.** Whether the deletion should propagate depends on install history, which the code can't show. If the record was never installed or the deletion is already done, the matching `keys.ts` entry must also be removed.
- Don't change the versions of existing dependencies in `package.json`. Add new entries only.
- Use `new GlideDateTime()` rather than `gs.nowDateTime()`, which is disallowed in scoped apps.
- Only call Glide methods that exist in the generated `@servicenow/glide` types.
- Use `$override` only for columns the typed API doesn't model. Keys are database column names, and `sys_id`, `sys_scope`, `sys_update_name`, and `sys_domainpath` are build-managed and can't be set.
- Demo data goes in `Record()` with `$meta: { installMethod: 'demo' }`.
- Records in both `src/fluent` and `metadata/` XML use the XML version on build. Remove converted XML after `transform`.
- **`main` is protected.** A GitHub ruleset with no bypass requires a pull request for every change (0 approvals) and blocks force-pushes and deletion. Put every change on its own kebab-case branch, push it, and open a PR with `gh pr create`. Never push to `main`. Merge a PR only when the user explicitly asks, with `gh pr merge --squash --delete-branch`.
