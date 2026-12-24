---
title: "Creative brief: <client / project>"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Creative brief: <client / project>

Date: <YYYY-MM-DD> · Seed: <seed printed by tools/seed.py> · Owner: <who decides>

## 1. The site's one job

<one sentence: who should do what after visiting, and how we'll know>

## 2. Physical truth (sourced; ban adjectives)

| Heading | Facts (source) |
| --- | --- |
| Verbs | |
| Materials | |
| Shapes | |
| Places | |
| Time | |
| Rituals | |
| Tools | |
| Senses | |
| People/gesture | |
| Tension | <A × B> |

Assumptions to confirm with the client: <list, or "none">

## 3. Seed pack (from `python3 tools/seed.py --matrix "<verbs>"`)

<paste the cards drawn: domains, lenses, constraint, operators, tension>

## 4. Verb × Surface matrix (≥ 24 cells; scored with the five tests: truth, screen-record, system, feasible, fresh)

| Cell (surface × verb → idea) | T | S | Sy | F | Fr | Total |
| --- | --- | --- | --- | --- | --- | --- |

## 5. Concept

- **One line:** "The site is <metaphor>, so <surface> <verb>s …"
- **The post someone would write after screen-recording it:** "<…>"
- **Hero moment:** <surface × verb, one sentence; lab recipe to start from>
- **Signature devices (2–3, each recurring 2–4×):** <device → where it recurs>
- **Small life (2–4 forgotten surfaces):** <cookie banner, 404, cursor, badge…>
- **The default we are refusing on each key surface:** <surface: default → our choice>

## 6. Storyboard

| # | At rest | ENTERS / LEAVES | Verb | Transition shape | vh | Pin | Mobile end state | Reduced-motion |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

## 7. Motion tokens

```text
curves: <names + bezier> · durations: s/m/l = <…> · staggers: char/word/line = <…>
scrubbed scenes use ease "none" · reveals once · gating: desktop ≥ <px>, reduced motion = end states
```

## 8. Type, colour, assets (Art director)

- Display / text faces (licence): <…>
- Palette, with the material each colour comes from: <…>
- Photography and cut-outs (exact sizes; who makes them; generated or owned): <…>
- Living material loop (if any): <subject, length, formats: WebM-alpha + HEVC-alpha + poster>

## 9. Risks and budgets

| Risk | Mitigation | Budget |
| --- | --- | --- |
| Intro scroll lock | skippable, once per session | ≤ 3.5s |
| Heavy scene on mobile | end state | — |
| Performance | transforms/clip only | 60fps · INP < 200ms · CLS < 0.1 |
| Accessibility | real text, keyboard through pins, focus = hover | WCAG 2.2 AA |

## 10. Acceptance

- The fresh critic scores ≥ 8.0, with Concept integrity ≥ 8 (`references/critic.md`). Scores are reported for every
  round.
- Every motion names its verb (zero orphans).
- The reduced-motion and mobile versions still communicate the concept.
