---
name: micro-commit
description: >-
  Commit and push small, atomic, revertible checkpoints after every logical edit
  so history stays clear, safe to roll back, and counted on the GitHub profile
  graph. Use whenever modifying code, tests, docs, configs, or skills in this
  repo, or when checking monthly commit pace and GitHub contribution attribution.
---

# Micro-Commit Checkpoints

Commit at the smallest **atomic**, **revertible** boundary after every completed step. Fine-grained history makes every change easy to read, cherry-pick, bisect, or revert later—and keeps work safely backed up on GitHub.

A **secondary** nice-to-have goal is pacing toward **3,000 counted commits/month** (~100/day) on the owner's GitHub profile (`Jatinprajapati7869`). Real, meaningful, revertible commits always come first; split legitimate work cleanly rather than batching it, and leave fake or empty commits out.

## When to cut a checkpoint

Cut a commit immediately after finishing **any** single logical unit, before starting the next edit:

- **Tests:** one failing test, one passing test fix, or one test helper.
- **Code:** one model/type, one helper/function, one widget/component, one bug fix, or one small refactor.
- **Docs & config:** one doc section, one ADR, one skill file, or one config/script tweak.
- **Assets & cleanup:** one asset addition, one unused-file removal, or one formatting/lint cleanup.

If a task spans 5 files or 5 sub-steps, land 5+ small **atomic** commits in sequence rather than 1 large commit at the end.

## Checkpoint loop

Run this loop after every completed slice. A slice is **done** only when pushed and **counted**.

1. **Verify the slice.** Run the required checks for what changed (`dart format` + `flutter analyze` + `flutter test` for Dart, or the repo's pre-commit hook). See [`docs/WORKFLOW.md`](../../../docs/WORKFLOW.md).
2. **Stage named paths only.** Run `git add <path1> <path2>` for the exact files in this slice (keep unrelated working-tree changes unstaged). Exclude secrets (`google-services.json`, keystores, `.env`) and build/failure dumps.
3. **Commit with a clear conventional message.** Use `<type>(<scope>): <what and why>` (e.g., `fix(kana): clamp stroke width on small screens`, `docs(skills): add micro-commit workflow`) so future `git log` / `git revert` is self-explanatory. Let Husky pre-commit hooks run normally.
4. **Push to `origin` in the same turn.** Run `git push` immediately so no checkpoint is stranded locally.
5. **Confirm the commit is counted.** Verify every item in **Counted criteria** below.

## Counted criteria (GitHub profile graph)

A commit registers on `https://github.com/Jatinprajapati7869` only when **all** of these hold (full rules in [`docs/GITHUB-CONTRIBUTIONS.md`](../../../docs/GITHUB-CONTRIBUTIONS.md)):

1. **Author email matches:** `git log -1 --format="%ae"` outputs `hanxingzi862@gmail.com` (verified in GitHub → Settings → Emails).
2. **On the default branch:** Commit is pushed to `master` (or on a PR merged to `master` the same day—prefer **merge** or **rebase** over squash when merging multi-commit PRs so each atomic commit stays counted).
3. **Private contributions enabled:** Profile → Contribution settings → **Private contributions** is on (this repo is private).
4. **Commit date is real-world current:** GitHub's graph only renders squares up to real-world UTC today.

Quick verification (PowerShell):

```powershell
git log -1 --format="%h | %an <%ae> | %ad | %s"
git branch --show-current
git status -sb
```

## Optional monthly pace check (secondary)

Check how many commits by `hanxingzi862@gmail.com` have landed on `master` this month (PowerShell):

```powershell
$monthStart = Get-Date -Format "yyyy-MM-01"
$count = git rev-list --count --author="hanxingzi862@gmail.com" --since="$monthStart" master
Write-Output "Month-to-date counted commits on master: $count / 3000"
```

Use this only as visibility—never pad history with no-op commits to hit the number.
