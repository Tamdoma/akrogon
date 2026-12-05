# Speed Map Rebuttal — Slot C

## Disagreements & Missing

- **M5 / P4 violate model-neutrality and target the wrong turns.** In Claude Opus 5.5 Run 1 (`scratchpad/claude-run/timings-*.jsonl`, 155 turns), the max turn was **37.1s** (0 > 60s). `>=290s` cache expiry is a `devin/swe-2-1-max` quirk, and even on Pi **47/63 (75%)** of `>=290s` turns are `bash`, only **12/63 (19%)** `write`. Splitting `plan.md` writes adds turns (hurting fast models) while missing 75% of Pi's slow turns. Drop P4; let P1/P3 shrink thinking.
- **Missing from P1:** batching the missing-behavior red run into **one command**. Unbatched per-criterion `run-check` loops (`plan-issue/SKILL.md:55`) caused 322 plan checks (10.7/leaf) and 170.9m (21% plan time) in `run_checks_tests`.
- **M6 precision:** A was the *sole* `fix` verdict on only **1/30** leaves (`warm/refactor/review-A.md:15`); other A-unique Fixes sat on leaves B already sent to `check.repair`, and `fresh` had **0/10**.

## Open Items (O1–O3)

- **O1 → (b).** Run a deliberate break only when adding cases to already-working behavior; missing behavior gets one batched red run. **(a)** moves temp-edit churn and dirty-tree risk into `implement`; **(c)** invites subjective multi-probe bloat back in.
- **O2 → Drop A's solo review + add B's gap-decision list + fallback only on B error.** The gap list directly addresses M9 (`docs`) cheaply; B-only review saves 18% cost and 4m median review latency with 0 `fresh` loss (backed by SatisFix, `arXiv:2611.16289`). Restart fresh B (or fall back to A) only on provider error/block (`sub/http`).
- **O3 → Side with B on magnitude, keep P3 as #3.** `write_plan` is **11% of plan cost / 15% of plan time** (224k output across 30 leaves, ~7.5k/leaf with thinking — not half). Keep P3 anyway for cold `/new` + B re-read savings and clearer specs (`fresh/docs` `plan.md:89-91`).
