# EVALS
Measure whether a prompting/orchestration configuration actually performs better.

1. Write representative cases in `cases/` (copy `_template.md`). Use real tasks with checkable rubrics.
2. Run every case through each configuration (e.g. `baseline` vs `orchestrator-os-v1`) at least 3 times — agent output varies.
3. Score blind where possible: the scorer should not know which configuration produced the output.
4. Record each run: `aos eval add --case C1 --config baseline --run 1 --passed yes --score 0.8 --usd 0.42 --blind`
5. Compare: `aos eval report`

Operational scorecard for live work: `aos metrics` (acceptance rate, first-pass quality, delegation precision,
recovery reliability, cost/tokens/minutes per accepted deliverable).
