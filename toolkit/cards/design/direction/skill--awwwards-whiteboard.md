---
title: Awwwards motion whiteboard
type: tool-card
status: proposed
owner: founder
last_reviewed: 2026-12-25
tool_id: skill:awwwards-whiteboard
department: design
sub_department: direction
job: inspiration-taste
role: specialist
trigger: "Use when a website brief needs moving references for each page section and screenshots or link lists are not enough."
kind: skill
availability: both
distribution: fetch
source: ~/.3rdwrong/fetch/pack-ohnoshivm-agentkindlabs-mit/awwwards-whiteboard (pinned 0a397c9e106034ce3d17583c9a5fdc1c15261189)
invoke: "awwwards-whiteboard skill"
pairs_with: [skill:3w-taste-graph, skill:3w-site-concept, skill:3w-effect-study]
---
# Awwwards motion whiteboard

Records real scroll, hover and transition clips from award-level sites and lays them out on one playable board, section by section. The studio wrote it; it lives in a separate public repository.

## What it does

- Records each reference as a short MP4 clip.
- Checks the shipped code before it says how a movement was built.
- Puts the clips on one pan-and-zoom HTML board with notes on what to learn.

## When to use

- Before a redesign or flagship site, when the direction depends on motion.
- When several research agents must feed one shared board.

## When not to use

- A small page with little motion: a few links in the Taste Graph are enough.
- As a source of assets, code or layouts to copy.

## Inputs it needs

- The brand name, what it does and a preset: agency, SaaS or e-commerce.
- macOS, Python 3.10+, Node 18+, FFmpeg, and Playwright with Chromium and WebKit.

## How to run it

1. Fetch the skill with `scripts/install.sh`, then create a workspace outside this repository.
2. Start the recorder, give each research lane its prompt, and audit the board before sharing it.

```text
Use the awwwards-whiteboard skill for {{brand}}, which {{what it does}}. Preset: {{preset}}. Work in {{private folder}}. Show me the audit result and both montages before you publish anything.
```

## What good output looks like

- Every section has playing clips, each with its source, an evidence label and one lesson.
- The audit reports no findings, and the montages show no blank or cookie-wall frames.

## Quality checks

- [ ] Each "how it works" note names code, asset or frame evidence.
- [ ] Private people's names are removed; studios and designers are credited.
- [ ] No recording enters this repository.

## Pairs with

- `skill:3w-taste-graph`: principles and don'ts.
- `skill:3w-site-concept`: turns references into an original concept.
- `skill:3w-effect-study`: re-authors one effect.

## Limits and cautions

- MIT covers the kit, not the recorded sites. Keep recordings private unless the rights are clear.
- Recording is slow on shared networks and uses a lot of disk space.
