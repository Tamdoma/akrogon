---
name: draw-issues
description: Recheck an open chart's claims with the door's consultants and draw a dated HTML page showing the planned system. Runs only on the operator's request, inside a chart door, with an open chart.
---

# Draw issues

## Recheck

Before drawing anything, run a blind peer recheck following the chart-issues `## Blind peer exchange` section and its `scripts/exchange.ts` runner. Every step not listed here follows that section.

- **Chart:** use the chart named with the command when it is an open chart (no end marker) this door session works on; otherwise use the chart the door is working on. With no door Open in this session, a mismatch, or more than one candidate, stop before contacting anyone and say why.
- **Folder:** use the chart-issues skill folder this door session resolved at Open for both `## Blind peer exchange` and `scripts/exchange.ts`. A session that no longer holds that path (after compaction or in a fresh session) stops and says so. Never re-resolve the installed link.
- **Batch:** use `page-recheck-<n>`, where `<n>` is one above the highest existing `page-recheck-*` in the chart's `slots/` (or `1` when none exists). This name is this skill's own: it meets the batch-name rule the runner enforces and stands in for the Relabelling list in `## Blind peer exchange`, while every other step follows that section.
- **Mode:** pass the door session's Charting mode as `no`, `semi`, or `full`. An empty Mode record means `no`. Old record words map as the chart-issues `## Autopilot` section states.
- **Seats:** pass each consultant this door session uses as `<letter>=<address>`, using each letter's live address from the chart's latest `seats.yaml` entry for that letter. Leave out any consultant the session dropped. This skill never starts or restarts a consultant. With no consultant, stop before send.
- **Deadline:** pass `--deadline 570` under a 600 s shell timeout. Rerun the same form on `pending`.
- **Task file:** write `slots/page-recheck-<n>-task.md` with:
  - the chart files to read (`CHART.md`, the fork files, `slots/merged/map.md`);
  - every claim the page will show (each price, quantity, date, duration, and count in the plan);
  - for each price, the vendor's own page with date and URL, else `unverified`;
  - for every other fact, one class: decided input (a fork's Taken), estimate, or calculation from named inputs;
  - the instruction that each seat starts 2 or 3 helper agents through hc (`hc run subagent "<task>"`) to check the claims independently.
- **Return parts:** require every seat to return one line per claim with verdict and source, URL and date, or class, and a `Helpers:` list naming each helper's hc address and what it read.
- **A's note:** write A's own note with the same claim lines and a `Helpers:` list naming A's 2 or 3 completed hc helpers the same way.
- **Plan change:** if a fork, price, or quantity changes after send, abandon the batch and run a fresh batch on the new plan. Resuming covers interruption only.
- **Draw gate:** draw only when collect returns `collected`, every prompted seat returned, no seat dropped, and every return and A's note holds its `Helpers:` list with 2 or 3 entries. Otherwise stop and report the gap.
- **Merged file:** write `slots/merged/page-recheck-<n>.md` holding the claims with verdicts, each participant's helper list by label (or by seat letter when relabelling was skipped with one consultant return), and a last line reading `Result: complete` or `Result: stopped, <gap>`.
- **As-of moment:** record the UTC time collect returned `collected` in the page's as-of line and in the file name.
- **Prices:** show a price read on its vendor page with date and source link. Show an unread price as `unverified` and keep it out of verified totals; label any total mixing verified and unverified prices as partial. Omit an empty price table.

## Content

- **Plan:** draw taken decisions as decided; draw open forks and mark them open.
- **Pass 1 (first principles):** start from the smallest unit, ask what must be true, and map each condition to a part of the system. Build up in this order: boundary, actors, flow, gates, loops, shared and different parts, limits, time, money, failures, build.
- **Pass 2 (simplification):** rewrite in plain words an 18-year-old follows. Use shorter sentences and state each fact once. Keep the structure, assumptions, and caveats.
- **Purpose:** purpose decides what stays: how the system will look and work once built. Include no operator to-do list, no slogans, no selling, no hype headlines, and no analogies.
- **Diagram set:** a diagram stays only when it helps show how the built system will look and work. Skip any kind the plan has no content for, and draw the diagrams the plan calls for from this set:
  - context and boundary diagram with labelled lines;
  - actor swimlanes with a moving token;
  - stocks-and-flows funnel (counts going in, blocked, or through);
  - gate grid;
  - slowing loop and growing loop;
  - shared parts versus different parts;
  - the limit that binds at each stage;
  - timeline with delays;
  - failure modes, each with its safeguard and its status;
  - build waves;
  - checked-facts table.
- **Diagrams and controls:** write diagrams as inline SVG or HTML markup, never generated by script. Use script only for controls that recalculate, with each control opening on the plan's checked value.
- **Motion and styles:** motion comes only from the head's motion classes (`.flow-line`, `.flow-line-sage`, `.flow-token`, `.loop-ring`, `.bar-fill`, `.segment`, and variants of the last two) and only to show which way things flow. Put `.flow-token` on an SVG circle, moved by the fragment's inline `offset-path` geometry along a swimlane path. A fragment carries no `<style>` element, no `@keyframes`, no SMIL element, and no animating script. A fragment sets geometry only (sizes, positions, path data, and that `offset-path`).
- **Components:** read `assets/components.md` in this skill folder at build time for the component classes and the five fact marks. Use only classes it names.
- **Illustrations:** in any illustration, the person leads and the robot follows.
- **Assembly:** write the fragment to a temp path, then run one `cat` joining this skill's `assets/head.html`, the fragment, and `assets/tail.html` into `issues/chart/<slug>/page-<YYYYMMDDTHHMMZ>.html` inside the registered repo. The fragment's first element is the as-of line with the same UTC time as the file name.
- **Per-page check:** run one headless Chromium pass on the page, read its console errors, and look at one full-page screenshot once. Fix overlaps or script errors in the fragment and rejoin.
- **Lifetime:** the page is local and goes when the chart folder is pruned. Return the page's path at the end.
