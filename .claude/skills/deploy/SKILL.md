---
name: deploy
description: Build and deploy the ServiceNow app to an instance. Supports dev/uat/prod environments with a confirmation gate for prod and an annotated git tag for each UAT/prod deploy.
user-invocable: true
---

Build and deploy the ServiceNow app to an instance.

Arguments: $ARGUMENTS (optional — target environment: `dev`, `uat`, or `prod`. Defaults to `dev` if omitted.)

## Step 1: Resolve target

Parse $ARGUMENTS to determine the deployment target. Map each target to its `now-sdk` auth alias (update this mapping when a target is configured). Do not write instance URLs into this file; the URL is looked up at runtime below.

- If empty or `dev` → alias = `snkb-pdi`
- If `uat` → not configured
- If `prod` → not configured
- If anything else → stop and report: "Unknown target '$ARGUMENTS'. Use: dev, uat, or prod."

If the target is not configured, stop before building and report: "Target '<target>' is not configured. Add an instance with `npx now-sdk auth --add <url> --type basic|oauth --alias <alias>` and map it in `.claude/skills/deploy/SKILL.md`."

A uat or prod instance must have the same vendor code as the dev instance (its `glide.appcreator.company.code` must match the app's scope prefix, `x_8897_`). An instance with a different vendor code, such as a second personal developer instance, rejects `now-sdk install` with "Unable to install third party application".

Look up the instance URL for the resolved alias by running:
```
npx now-sdk auth --list
```

The output lists one block per saved credential. Each block starts with a header line of the form `[<alias>]` (prefixed with `*` when it is the default), followed by indented `key = value` lines such as `host`, `type`, `username`, and `default`. Find the block whose header alias exactly matches the resolved alias and use its `host` value as the instance URL. Do not echo the username.

If no block matches the resolved alias, stop before building and report: "Auth alias '<alias>' was not found in `now-sdk auth --list`. Add it with `npx now-sdk auth --add <url> --type basic|oauth --alias <alias>`."

Report: "Deploying to **<environment>** (<instance URL>)"

## Step 2: Build

Always build before deploying, so the install never pushes a stale `dist/`. Run:
```
npm run build
```

If the build fails, stop and report the error. Do not proceed to deploy.

## Step 3: Confirm for production

If the target is `prod`, warn the user:

> **Production deployment.** This will update the live instance at <instance URL>. Proceed?

Wait for confirmation before continuing. If the user declines, stop.

If the target is `dev` or `uat`, proceed without confirmation.

## Step 4: Deploy

Run:
```
now-sdk install --auth <alias>
```

Where `<alias>` is the resolved credential alias from Step 1.

Report the result. If successful, report:

> Successfully deployed to **<environment>** (<instance URL>)

## Step 5: Tag (UAT and Prod only)

If the target is `uat` or `prod`, create an annotated git tag for audit trail:

```
git tag -a <env>/<YYYY-MM-DD>-<short-hash> -m "Deploy to <env>"
```

For example: `prod/2026-04-15-b0b8089`

If a tag with that exact name already exists (multiple deploys same day), append a sequence number: `prod/2026-04-15-b0b8089-2`

Report the tag name. Do NOT push the tag automatically — that happens when the user runs `/push` (which pushes tags with `--follow-tags` when there are changes to commit, or pushes only the unpushed tags when there are none).
