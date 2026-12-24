# ORCHESTRATOR OS

A hierarchical orchestrator–worker system for AI agents: one accountable **Head Agent** compiles your intent into
**DELEGATE-12** task contracts, dispatches a small number of specialists, verifies their work **blind**, and keeps
**durable state** so work survives long runs and new sessions.

A prompt can't enforce access control, parallelism limits or memory, so this ships three layers:

| Layer | What | Where |
|---|---|---|
| Prompts | Master Head Agent prompt v1.0 + runtime binding | `prompts/ORCHESTRATOR.md` |
| Claude Code integration | `/orchestrator-os` skill + 4 subagents | `claude/skills/`, `claude/agents/` |
| Runtime (`aos` CLI) | contracts, pre-flight, state machine, schema gates, blind briefs, memory, metrics, evals | `bin/aos`, `schemas/`, `templates/` |

`aos` is a single Python 3.9+ file, standard library only.

## Install

```bash
cd ~/3rdwrong/systems/orchestrator-os
./install.sh            # symlinks skill + agents into ~/.claude   (--project DIR for one project)
./install.sh --bin      # also put `aos` on ~/.local/bin
./install.sh --uninstall
python3 -m unittest discover -s tests   # 16 end-to-end tests
```

## The loop

```
aos init                                   # agent-os/ memory layout in the project root
aos task new T-001 --title "…" --specialist research --owns agent-os/ARTIFACTS/T-001/
$EDITOR agent-os/TASKS/T-001.contract.md   # fill the 12 fields
aos preflight T-001                        # gate: PASS required to dispatch
aos start T-001 && aos brief T-001         # → prompt for the aos-researcher subagent
# worker writes artefacts + handoff JSON, submits: aos handoff T-001 file.json   (schema gate)
aos brief T-001 --verifier                 # → blind prompt for aos-verifier (no maker rationale)
aos review T-001 --file agent-os/TASKS/T-001.verdict.json   # accept, or reject → repair brief
aos plan | aos next | aos resume | aos metrics
```

In Claude Code you just say *"run this through orchestrator os"* or `/orchestrator-os`; the skill drives the loop.

## What each gate enforces

| Gate | Rules |
|---|---|
| `preflight` / `start` | all 12 sections present; no `{{placeholders}}`; OBJECTIVE/SCOPE/DELIVERABLES/ACCEPTANCE/VERIFICATION/HANDOFF never N/A; SCOPE has Included **and** Excluded; acceptance is a list; subjective words ("good", "clean", "modern"…) flagged; backticked INPUTS exist (or are produced by an accepted dependency); dependencies accepted; no cycles; no `Owns` overlap with in-flight tasks; concurrency and retry caps |
| `handoff` | JSON shape; every artefact exists on disk; pass/fail checks carry evidence; `completed` needs ≥1 pass and 0 fails; partial/failed/blocked must list unresolved issues |
| `review` | one entry per criterion with evidence; accept only if all pass; reject needs a category and focused repairs → writes `TASKS/<id>.repair.N.md`, injected into the next brief; retry limit → `failed` |
| `learn` | a lesson is *validated* only with evidence from ≥2 tasks; otherwise a candidate that must not change enduring instructions |
| `validate` | STATE.json integrity: history continuity, accepted-only-with-review, files exist, no cycles |

Task states: `pending → active → review → accepted`, with `blocked` / `failed` and repair loops (`review → pending`).

## Workspace layout (`aos init`)

```
agent-os/
  SYSTEM.md      Head Agent operating rules (copy of the master prompt)
  PROJECT.md     stable project context            STANDARDS.md  checkable quality bars
  AGENTS.md      registry + routing rules          PLAN.md       compiled objective + stages
  STATE.json     task ledger (written only by aos) DECISIONS.md  approved decisions (aos decide)
  LEARNINGS.md   validated lessons (aos learn)     RISKS.md      open risks (aos risk)
  EVALS/         cases + results.jsonl             SKILLS/       project procedures
  TASKS/         contracts, handoffs, reviews, repairs
  ARTIFACTS/     work products
```

Load files just in time; `aos resume` tells a fresh context what to read.

## Measuring it

`aos metrics` reports the scorecard from live work: acceptance rate, first-pass quality, delegation precision
(no scope/routing rejections), recovery reliability, and cost / tokens / minutes per accepted deliverable
(from handoff `cost`).

To test whether the system beats your current setup, write cases in `agent-os/EVALS/cases/`, run each through both
configurations ≥3 times, score blind, and record with `aos eval add`; `aos eval report` compares them.
The master prompt is a starting specification, not a benchmarked result.
