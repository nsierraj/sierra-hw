---
name: push
description: Commit all changes on a feature branch, push it, and open a pull request into main. Use when ready to push work to the remote. Never pushes to main directly.
user-invocable: true
---

Commit all changes on a feature branch, push it, and open a pull request.

`main` is protected: every change must go through its own branch and a pull request. Never push to `main`.

Run the following steps in sequence:
1. **Get on a feature branch.** If the current branch is the default branch (`main`), create a new kebab-case branch named after the change and switch to it: `git switch -c <branch-name>`. If you're already on a feature branch, stay on it.
2. **Commit.** `git add -A && git commit` - Stage and commit all changes.
3. **Push.** `git push -u origin <branch-name> --follow-tags` - Push the branch to the remote (includes any deployment tags).
4. **Open a PR.** If the branch has no open pull request (`gh pr view` fails), create one with `gh pr create --base main` and a body with two sections: **Summary** (3–5 bullets on what changed and why) and **Test plan** (a checklist of what to verify). If a PR already exists, the push updates it.

Report the result of each step and the PR URL.

## Rules
- Never push to `main`, and never use `--force`.
- Do NOT merge the pull request. Merge only when the user explicitly asks, and then use `gh pr merge --squash --delete-branch`.
