# Claude Code + ServiceNow SDK: Quick Reference

Summary of [Building ServiceNow apps via Claude Code and the ServiceNow SDK](https://www.servicenow.com/community/developer-advocate-blog/building-servicenow-apps-via-claude-code-and-the-servicenow-sdk/ba-p/3525677) by Earl Duque (ServiceNow Developer Advocate), published 2026-04-15.

**The idea:** you prompt Claude Code, the SDK build skills teach it how ServiceNow works, and `now-sdk` builds and deploys the result as a native scoped app. An SDK-built app is the same artifact as a Studio-built one.

---

## 1. Setup checklist

| Need | Command / note |
|------|----------------|
| Instance | Zurich or later, or a free PDI |
| Node.js 20+ (with npm) | `node -v`; get the LTS version from nodejs.org |
| ServiceNow SDK | `npm install -g @servicenow/sdk` → `now-sdk --version` |
| Claude Code (native installer, self-updates) | Mac/Linux: `curl -fsSL https://claude.ai/install.sh \| bash`<br>Windows: `irm https://claude.ai/install.ps1 \| iex`<br>(`npm install -g @anthropic-ai/claude-code` still works but is deprecated) → `claude --version` |
| Claude account | Pro, Max, Team or Enterprise; `claude` walks you through signing in |
| ServiceNow SDK plugin | Inside Claude Code: `/plugin install servicenow-sdk@claude-plugins-official` then `/reload-plugins` |
| Git + GitHub CLI | `git config --global user.name/user.email`, `gh auth login` (HTTPS), then smoke-test with `gh repo view` |

**Gotchas**
- **Install the plugin at project scope.** Run the install from inside your project directory. Installed globally, Claude Code doesn't reliably load it, and the explain skill silently fails.
- The old `/plugin marketplace add servicenow/sdk` + `/plugin install fluent` steps are replaced by the single command above.
- `now-sdk: command not found` right after installing: close and reopen the terminal (on Windows, restart the whole shell).
- Use `gh` rather than SSH keys or personal access tokens, because Claude Code uses the same CLI to push and open PRs.
- Windows: line-ending noise in diffs. Add a `.gitattributes` with `* text=auto eol=lf`, plus an explicit LF rule for the TypeScript files the SDK generates.

The plugin adds two skills: **SDK Project Setup** and **SDK Metadata Documentation**. The documentation covers when to use a Before or After business rule, async rules, client script types, client-callable script includes and so on, and it versions with the installed SDK.

## 2. Credentials

- For SDK work you only need the **instance URL, username and password**. `now-sdk` asks for them the first time you deploy and stores them locally.
- GitHub tokens, credential records and Source Control setup are **Studio** features, not SDK requirements.
- If a deploy fails after you've authenticated, check: (1) the instance URL is spelled correctly, and (2) the user has the roles to install applications.
- To switch instances, use `now-sdk auth --use <alias>`. Don't edit `now.config.json`.

## 3. Starting a project

**From scratch**
```bash
now-sdk init          # alias: now-sdk create
# prompts: template (now-sdk boilerplate) → app name → npm package name (lowercase-dashes)
#          → logs into instance → Scoped (recommended) → scope name
npm install
claude                # then run /init to generate CLAUDE.md
```
`init` gives you a minimal skeleton with no tables or logic. You or the agent build from there.

**From Build Agent (in-platform AI, inside Studio)**
1. Describe the app in detail: what's tracked, who uses it, the fields, the roles and the UI. "Build me a task tracker" gets you something generic.
2. Review what it generates: tables, fields, relationships, roles and navigation.
3. Pull the project locally by connecting source control **from Build Agent** (not Studio).
4. Iterate in Claude Code.
- Free Build Agent calls: **100** for customer instances (up from 25), **25** for PDIs (up from 10).

**Existing app (brownfield)**
```bash
now-sdk init --from <your-app-sys_id>   # downloads metadata as XML into metadata/
now-sdk transform --from .              # converts the XML into .now.ts Fluent files
```
- Use CLAUDE.md to describe *what already exists*: tables, key fields, relationships, naming conventions.
- Have the agent read before it writes, e.g. "Read the existing Business Rules and summarize the patterns."
- Mark the high-risk areas in CLAUDE.md (production data, rules that run on every update, integrations).

## 4. Project structure

| Path | What it is |
|------|------------|
| `src/fluent/` | The app: `.now.ts` files (TypeScript-based Fluent), usually grouped by type (`tables/`, `business-rules/`, ...) and named in kebab-case |
| `src/fluent/generated/keys.ts` | SDK-managed sys_id registry, regenerated on build; don't hand-edit it |
| `now.config.json` | Scope, scope ID, app name and build settings; **no instance URL** |
| `package.json` | Pins `@servicenow/sdk` and `@servicenow/glide`; scripts `build`, `deploy`, `transform`, `types` |
| `CLAUDE.md` | The agent's context. Not created by the SDK; `/init` creates it |
| `.now/`, `dist/`, `@types/`, `node_modules/` | Build output and plumbing |

## 5. Core workflow rules of thumb

**Write a PRD or GDD first.** A one-to-two-page doc covering purpose, users and roles, key tables and fields, business rules and flows, and integrations. Put it in the repo and reference it from CLAUDE.md, then prompt against it: *"Build the app described in PRD.md, starting with the core tables and the business rules."* You can also have AI interview you to write the PRD.

**CLAUDE.md**
- Loaded automatically every session. Include a one-line project summary, the build and deploy commands, codebase rules, and a pointer to PRD.md.
- **Keep it short** and link out to detailed docs; the whole file is read every conversation.
- `/init` generates a starting version; keep it updated as the app grows. There's a hierarchy (home, parent, project) and the most specific file wins.

**Prompting**
1. Be specific: table names, field types, lengths, references.
2. Say *why*, so the agent handles edge cases well.
3. Break big asks into steps and review each one.
4. Define what "done" looks like so the agent can check its own work.
5. Reference your docs ("Add the next table from the PRD").

**Plan mode** (Shift+Tab): use it when the task is big, the stakes are high (auth, migrations, core logic), or the requirements are fuzzy. Skip it for small, clear changes. Rule of thumb: if a wrong approach would mean significant rework, plan first.

**Three-pass planning for larger features**
1. *Task planning:* "Before writing any code, list all the tasks required to build this feature."
2. *Execution planning:* "For each task, describe what files you'll create or modify, the dependencies, and any risks."
3. *Execute.*

**Models and effort** (the author's preferences)
- `/model opusplan`: Opus plans, Sonnet executes. The author's default.
- Pure Opus for hard architecture, or after Sonnet gets it wrong twice. Sonnet for small, routine changes; Haiku for narrow, fast tasks.
- Effort levels are low, medium, high, xhigh and max (`/effort`, `/effort high`, or the arrow keys in `/model`). Skills can set `effort` in their frontmatter.
- **Raise effort before switching models.** Lower it for routine edits. Don't leave everything on max.
- Save tokens by starting a fresh conversation for each new feature and keeping context files tight.

**Debugging**
1. Paste the **full** error (not a summary) plus what you were doing.
2. Let Claude investigate in plan mode.
3. Use `now-sdk build` as the feedback loop: fix, build, paste any new error.
- Common build errors: Fluent syntax, references to fields that don't exist, type mismatches.
- For runtime problems, describe the symptom ("assignment rule isn't firing").
- If the thread gets tangled, start a fresh conversation; CLAUDE.md reloads automatically.

## 6. Git

| Task | Command |
|------|---------|
| See what's staged before approving a commit | `git diff --staged` |
| New branch | `git switch -c fix-priority-calculation` (kebab-case, optional `feature/` or `bug/` prefix) |
| Pull request | `gh pr create` with a body of **Summary** (3–5 bullets) and **Test plan** (checklist) |
| Parallel workstream | `git worktree add ../my-app-hotfix hotfix/quick-fix` → `git worktree remove ../my-app-hotfix` when done |
| Discard uncommitted changes to a file or everything | `git restore <file>` / `git restore .` |
| Undo a pushed commit safely | `git log --oneline`, then `git revert <hash>` |
| Reset a local, unpushed branch | `git reset --hard <hash>` (destructive) |
| Recover from a messy multi-file change | `git stash`, then `git restore --source=<hash> .` or `git stash drop` |

- Commit small and often, after each logical unit. Telling Claude "commit after every major change" at the start of a session works.
- `.gitignore` should cover `node_modules`, `.env` files and build output.
- Solo iteration: pushing to `main` is fine. Open a PR for big refactors or multi-file features, review the diff on GitHub, then delete the branch after merging.
- Clean up worktrees you're done with; stale ones can confuse the SDK build.
- **A code rollback doesn't undo what the deployed app already did** (records created, schema changes, automations that ran).

## 7. Build and deploy

```bash
now-sdk build                  # compiles Fluent, generates ATF tests, runs a readiness scan (no alias)
now-sdk install                # canonical name; `now-sdk deploy` is an alias
now-sdk install --auth <alias> # deploy to a specific instance
now-sdk --help                 # shows aliases side by side
```
- Use `install` (not `deploy`) and `init` (not `create`) in scripts and shared docs.

**Multiple instances:** one auth alias per environment (dev, uat, prod). Promote dev → UAT → prod, and don't skip UAT. After each deploy, tag it:
```bash
git tag -a prod/2026-05-21-abc1234 -m "prod deploy"   # <env>/<date>-<short hash>
git push --follow-tags
```
To roll back: check out the previous tag for that environment, then rebuild and redeploy.

**After deploying:** find the app in Studio and check the scope and tables, check field types, confirm any agents appear in AI Control Tower, and create a test record to confirm the rules fire.

**If a deploy fails:** check (1) credentials, (2) whether the instance version supports the features, and (3) whether another app already uses the scope.

## 8. Skills and the issue pipeline

**Skills:** `.claude/skills/<name>/SKILL.md`, picked up automatically with no registration.
- Three layers: a **description** (how the agent decides to load it), **instructions** (steps) and **specialized knowledge** (the rules a senior developer has internalized).
- Knowledge skills load automatically when relevant. Workflow commands are skills with a user-invocable flag in the frontmatter, and you run them yourself.
- `$ARGUMENTS` holds whatever you type after the command and is available in every step. Steps can launch parallel sub-agents, and the last step can point to the next command.

**Get the starter commands** (prompt for Claude Code; needs `gh`):
> Use gh repo clone and git sparse-checkout to pull only the .claude/skills/ folder from the repo ServiceNowDevProgram/ServiceNow-SDK-CC-Starter into this project. Skip any files we already have in .claude/skills/. Do not copy READMEs.

**The pipeline**
```
/find-issues → /issue-interview → /git-issues-start → (review diff) → /git-issues-end → /teams-issue-summary
```
| Command | What it does |
|---------|--------------|
| `/find-issues` | 5 parallel audit agents (bugs, inconsistencies, incomplete work, performance, UI/a11y); deduplicates; files the issues you pick. **Doesn't** add `ready`. |
| `/issue-interview <n>` | Researches the code, then asks one question at a time (goal, behavior, scope, acceptance criteria, edge cases, out of scope); writes the spec into the issue body; adds `ready`. |
| `/git-issues-start` | Batches `ready` issues by file overlap, runs agents in isolated worktrees, runs the build; leaves everything **uncommitted**. |
| `/git-issues-end` | One commit per issue (imperative summary, `Closes #N`, never `git add -A`), `push --follow-tags`, comments the hash on each issue, removes the worktrees. |
| `/teams-issue-summary` | Release notes and a Teams message from closed issues and commits. |

Run `git diff --stat` and `git diff` **before** `/git-issues-end`; that review is your sign-off.

**Agent orchestration:** rather than steering prompt by prompt, design the workflow once (what runs in parallel, what's sequential, where a human reviews) and encode it as a skill. Put a human review gate before anything destructive.

## 9. Prototype to production

- Run a hardening review: "Review this app for production readiness. Look for missing error handling, places where a bad input could break the form, any Script Includes that assume the record always exists."
- Business rules and client scripts must not fail silently; an uncaught error can abort a save without telling the user.
- **Commit and push before you deploy**, so the code always matches the instance.
- Write down a rollback plan: the commit to return to and the exact deploy command for prod.

## 10. Known limitations (as of the post)

- Branch management from external tools is limited for **Studio Source Control**. Terminal git branching with Claude Code works fine, and the two can coexist.
- Full CI/CD and test pipelines run entirely outside the platform are still evolving; build and deploy from the terminal works well.

## How this repo differs from the post

- The post spells the frontmatter flag `user_invocable: true`; this repo's skills use `user-invocable: true`.
- This repo's `/deploy` maps `dev` to the `snkb-pdi` auth alias and always builds first; `uat` and `prod` aren't configured. A second PDI can't serve as UAT: each PDI has its own vendor code, and an instance whose code doesn't match the app's scope prefix (`x_8897_`) rejects `now-sdk install` as a "third party application".
- The post's example shows SDK 4.6.x; this repo pins `@servicenow/sdk` 4.14.0.
- The post pushes straight to `main` for solo work. This repo protects `main`, so `/push` and `/git-issues-end` open pull requests instead.
