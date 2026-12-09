---
name: ask-pstack
description: Router over every pstack skill. Use for /ask-pstack, pstack, poteto-mode, or when a task needs rigor and you are unsure which pstack skills to combine. Pick the playbook and two to four skills, read each SKILL.md, and follow them together without asking.
---

# Ask Pstack

You don't remember every pstack skill, so ask.

**Auto-routing.** This skill loads when the user types `/ask-pstack` or asks to run the work through pstack. Match the task to a **playbook** plus the extra skills in the tables (a task usually needs two to four skills). Read each named skill's `SKILL.md` in this session, then follow them together **without asking first**. Do the work. Do not stop at a recommended prompt.

Before stating what a skill does or skipping a step, read that skill's `SKILL.md`. Summaries here are orientation only. Skills live at `.cursor/skills/<name>/SKILL.md`. Playbooks live at `.cursor/skills/poteto-mode/playbooks/<title>.md`. If two skills disagree, `poteto-mode` and `AGENTS.md` win. This repo's Flutter `/tdd` stays; pstack's `tdd` was not copied.

This is not `/poteto-help`. Help answers a question and hands a prompt. This skill **starts the run**.

## Precondition

If `~/.cursor/rules/pstack-models.mdc` is missing, mention once that every role uses skill defaults until they run `/setup-pstack`, then continue. Do not block the task on setup.

If the project has no `verify-*` skill and the task must prove app behavior, load `/create-verification-skill` after the first proof gap, not before the first line of work.

## Chassis: `/poteto-mode`

Almost every task runs **on** `/poteto-mode`. Read that skill first. Copy the matching playbook's steps into the todo list. `/poteto-mode` already pulls `architect`, `arena`, `swarm`, `interrogate`, `unslop`, `no-comments`, `technical-writing`, `tdd`, and the `principle-*` skills when a step needs them. Name extra skills when the task needs more than that playbook, or less.

Large, cross-cutting, or unattended work with no fitting playbook → `/figure-it-out` instead of forcing a playbook.

## Main flow: match a playbook, then extras

| When the user wants | Playbook | Always load with it |
| --- | --- | --- |
| How or why the code is this way, no change | Investigation | `/how`; add `/why` for rationale or history |
| A bug, flake, or regression | Bug fix | `/why` for history; `/architect` if the fix crosses a boundary; local `/tdd` when a cheap test exists |
| Slow, jank, a number to trust | Perf issue | `/benchmark-checklist`; `/principle-explain-the-number` |
| Make a metric better on purpose | Hillclimb | `/benchmark-checklist`; `/show-me-your-work` if unattended |
| Crash, ANR, live process | Runtime forensics | `/principle-fix-root-causes` |
| A recorded trace or dump | Trace forensics | `/principle-fix-root-causes` |
| New behavior | Feature | `/architect`; `/arena` when several shapes are valid; `/interrogate` if the design is contested |
| Structure changes, behavior must not | Refactoring | `/architect` when it crosses a boundary; `/blast-radius` before ship |
| Settle a design by throwaway code | Prototype | `/principle-exhaust-the-design-space`; then Feature for the real build |
| Pixel match to a baseline | Visual parity | matching control / verify skill |
| Write or change a skill | Authoring a skill | `/unslop`; `/eval` playbook to test it blind |
| Drive a PR to merge-ready, no merge | Babysit | `/interrogate` on the diff; `/blast-radius` if the diff looks small |
| Land a green stack | Shipping | `/technical-writing` on the PR body |
| One task until a pass/fail check | Autonomous run | `/show-me-your-work`; `/correct` if the same mistake repeats |
| A queue, merge when green | Autopilot-full | `/show-me-your-work` |
| A queue, stop before merge | Autopilot-stack | `/show-me-your-work` |
| Resume this branch or chat | Session pickup | `/recall` |
| Stop without losing the thread | Pause safely | `/ketchup` if they need the waiting calls |
| A plan across PRs, no code | Multi-phase plan | `/architect` for shape; Prototype for empirical forks |
| Leftover worktrees | Worktree cleanup | chassis only |
| Open the PR | Opening a PR | `/technical-writing`; `/unslop` |
| Foggy, huge, or no playbook fits | *(none)* | `/figure-it-out`, `/show-me-your-work` |

## On-ramps (before the chassis)

Load these **instead of** jumping into Feature when they match. Then merge onto a playbook.

| When | Load | Then |
| --- | --- | --- |
| Goal is fuzzy; play back the problem first | `/in-your-own-words` | Feature, Bug fix, or Investigation |
| Prompt is thin; deepen it, don't run it | `/sharpen` | stop after the rewritten prompt |
| Catch up on this user's recent work on a topic | `/recall` | Session pickup or Feature |
| Catch up on this chat since their last message | `/ketchup` | whatever they decide from the list |
| Same as ketchup, as a short video | `/ketchup-video` | same |
| Last reply didn't land | `/bro` | continue the current playbook |

## Extra skills by job

The chassis already runs many of these. Load the row when the user asked for that job **by name**, or when the playbook would skip it and the task still needs it.

### Shape, parallel, review

| When | Load |
| --- | --- |
| Types, signatures, module shape before code | `/architect` |
| Several attempts at one brief, merge the best | `/arena` |
| Parallel slices, races, gauntlets | `/swarm` |
| Adversarial multi-model review of a diff or design | `/interrogate` |
| What else this small diff could break | `/blast-radius` |

### Proof

| When | Load |
| --- | --- |
| Cheap local test path for a bug or behavior | this repo's `/tdd` |
| Agents must drive the app like a user | `/create-verification-skill` |
| Verify skill or feature map is stale | `/maintain-verification-skill` |
| Race, invariant, retries, tests rarely hit it | `/create-formal-verification-skill` |
| Formal check drifted after the code moved | `/maintain-formal-verification-skill` |
| Product flow as states, shortest path to a broken rule | `/statechart` |
| A measured number before you report it | `/benchmark-checklist` |

### Prose and hygiene

| When | Load |
| --- | --- |
| Docs, RFC, README, PR body, commit message | `/technical-writing` |
| Atomic micro-commits after every logical edit + GitHub profile count check | `/micro-commit` |
| AI tells in prose | `/unslop` |
| Strip comments before review | `/no-comments` |
| `.ts` / `.tsx` (rare in this Flutter repo) | `/typescript-best-practices` |
| Long or unattended run, leave a decision log | `/show-me-your-work` |
| Same agent mistake keeps happening here | `/correct` |
| Session taught something; edit skills | `/reflect` |
| Turn their habits into a personal mode | `/automate-me` |

### Principles

`/poteto-mode` cites a principle only after you read `principle-<kebab-title>/SKILL.md` this session. Steer with the names (`prove it works`, `laziness protocol`, `model the domain`). Do not load every principle file. Load the leaf that the current step names.

## Close calls

- `/how` is runtime and placement. `/why` is the record of decisions. Investigation uses `/how`; add `/why` when they asked why.
- `/arena` is one brief, many candidates. `/swarm` is slices or a race, one report.
- `/interrogate` attacks the diff. `/blast-radius` proves what else could break.
- `/recall` is across recent chats. `/ketchup` is this chat since their last message.
- `/figure-it-out` designs one rigorous run. Autonomous run drives a known task to a check.
- `/ask-matt` is the Matt-skill router (grill, spec, tickets, Flutter craft). `/ask-pstack` is pstack rigor. If they named both, run pstack for how the work is done and Matt only for craft skills pstack does not cover (Flutter, Dart, device walk).
- `/poteto-help` if they asked which skill to use and **not** to start. This skill if they gave a task.

## This repo

Tsuzuri is Flutter, offline-first. Prefer real device or emulator proof over compile-green. `control-ui` / `control-cli` / `/deslop` live in `cursor-team-kit`, not pstack; use them when poteto-mode names them. Native `android/` work still uses the Android rows in `/ask-matt`, not pstack TypeScript skills. Follow `/micro-commit` (`.agents/skills/micro-commit/SKILL.md`) for small, atomic, revertible checkpoints pushed to `origin/master` after each logical step.
