---
title: Site concept
type: tool-card
status: proposed
owner: founder
last_reviewed: 2026-12-25
tool_id: skill:3w-site-concept
department: design
sub_department: direction
job: concept-direction
role: specialist
trigger: "Use when a website, landing page or redesign needs its idea before any layout or motion code, or when a site looks generic."
kind: repo-skill
availability: repo
distribution: repo
source: skills/3w-site-concept/SKILL.md
invoke: "3w-site-concept skill"
pairs_with: [skill:3w-creative-direction, skill:3w-taste-graph, skill:awwwards-whiteboard]
---
# Site concept

Finds the idea behind a website from the brand's own facts, verbs and materials, and stops for approval before any build. The skill is experimental.

## What it does

- Turns brand facts into verbs, shapes and scroll moments.
- Offers distinct concepts and presents the best on a Concept Card.
- Holds back layout and motion code until a person approves the card.

## When to use

- At the start of a website, landing page or redesign.
- When a site looks templated or AI-made.
- When someone wants ideas modelled on a site they admire.

## When not to use

- App screens, dashboards and forms.
- Identity routes: use `skill:3w-creative-direction`.

## Inputs it needs

- What the business does, for whom, and the facts it can prove.
- Real materials: photographs, products, words or places.
- Any reference sites, limits and must-keep content.

## How to run it

1. Collect the facts and references, and load a Taste Graph pack.
2. Run the skill and read the Concept Card.
3. Approve, change or reject it before anyone writes code.

```text
Use the 3w-site-concept skill for {{business}}. Facts and materials: {{list}}. Give me a Concept Card and stop for my approval. Write no layout or motion code.
```

## What good output looks like

- One sentence states the idea, and it would not fit a competitor.
- Each scroll moment comes from something true about the business.

## Quality checks

- [ ] Swap in a competitor's name: the idea should break.
- [ ] No borrowed layout, asset, copy or code.
- [ ] Reduced-motion and phone versions are described.

## Pairs with

- Upstream: `skill:3w-creative-direction`, `skill:3w-taste-graph`, `skill:awwwards-whiteboard`.
- Downstream: the [agent build loop](../../../../methods/agent-build-loop.md).

## Limits and cautions

- Experimental. A strong concept can still fail in the build, so test the hardest moment first.
- The move library describes other studios' work as lessons, never as parts to copy.
