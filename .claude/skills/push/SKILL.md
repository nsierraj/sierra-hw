---
name: push
description: Commit all changes on a feature branch, push it, and open a pull request into main. With nothing to commit, push only the local tags missing from origin (such as deployment tags). Use when ready to push work to the remote. Never pushes to main directly.
user-invocable: true
---

Commit all changes on a feature branch, push it, and open a pull request. If there is nothing to commit, push only the local tags that aren't on `origin` yet.

`main` is protected: every change must go through its own branch and a pull request. Never push to `main`.

Run the following steps in sequence:
0. **Check for changes.** Run `git status --porcelain`. If it prints anything, continue with steps 1–4. If it prints nothing, skip steps 1–4 and follow **Nothing to commit: push tags only** below.
1. **Get on a feature branch.** If the current branch is the default branch (`main`), create a new kebab-case branch named after the change and switch to it: `git switch -c <branch-name>`. If you're already on a feature branch, stay on it.
2. **Commit.** `git add -A && git commit` - Stage and commit all changes.
3. **Push.** `git push -u origin <branch-name> --follow-tags` - Push the branch to the remote (includes any deployment tags).
4. **Open a PR.** If the branch has no open pull request (`gh pr view` fails), create one with `gh pr create --base main` and a body with two sections: **Summary** (3–5 bullets on what changed and why) and **Test plan** (a checklist of what to verify). If a PR already exists, the push updates it.

Report the result of each step and the PR URL.

### Nothing to commit: push tags only
Don't create a branch, commit, or open a PR. This works from any branch, `main` included, because the `main` ruleset covers branches, not tags.
1. **List unpushed tags.** Compare `git tag` with `git ls-remote --tags origin`. The remote lists annotated tags twice (`refs/tags/<tag>` and `refs/tags/<tag>^{}`), so strip the `refs/tags/` prefix and the `^{}` suffix before comparing. Every local tag not on the remote is unpushed. Show the full list, including tags not created by `/deploy`. If the list is empty, report "Nothing to commit and no unpushed tags" and stop without changing anything.
2. **Push each tag explicitly.** For each unpushed tag, run `git push origin refs/tags/<tag>`. Never use `git push --tags`, and don't push a branch.
3. **Report** the name of each tag pushed.

## Rules
- Never push to `main`, and never use `--force`.
- Do NOT merge the pull request. Merge only when the user explicitly asks, and then use `gh pr merge --squash --delete-branch`.
