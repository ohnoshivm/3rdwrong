---
title: "The studio: run the work as a team of roles"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# The studio: run the work as a team of roles

Award sites come from teams where each person guards one thing. One agent can play every role as **separate passes**,
or roles can be split across subagents **when the user allows**. Either way, each role produces a named artifact, and
the next role starts from that artifact, not from memory.

| Order | Role | Guards | Produces (file in the project's `Claude/` folder) | Can veto |
| --- | --- | --- | --- | --- |
| 1 | Strategist | truth | `facts.md`: 12–30 sourced facts, ≥ 6 verbs, audience, the site's one job, the success measure | any idea built on an `[assumption]` fact |
| 2 | Creative director | the idea | `matrix.md` (≥ 24 cells, scored), `concept.md`: one line, hero moment, 2–3 signature devices, small-life list | anything off-concept |
| 3 | Copywriter | the words | `copy.md`: headlines written *for* the motion (self-enactment needs the right sentence), microcopy for forgotten surfaces | motion that fights the copy |
| 4 | Art director | the look | `DESIGN.md`: type pairing, colour from the brand's materials, grid, photography and cut-out list, asset sources | generic or stock assets |
| 5 | Motion director | the feel | `storyboard.md` (table below) plus the token block from `motion-system.md` | off-token motion, over-long pins |
| 6 | Technologist | it works | `spike/`: a prototype of the **riskiest** moment first (start from the `lab/` recipe), perf and a11y notes | anything that fails budgets |
| 7 | Builder | the site | the code, plus a capture folder at the critic positions | — |
| 8 | Critic (fresh) | the bar | `critic/round-N.md` (`critic.md`) | ships below 8.0 |
| 9 | Producer | scope | a cut list. Says no to a fourth signature device | scope creep |

## The storyboard table (Motion director)

One row per section. Read it top to bottom as a story:

- **arrival:** the intro
- **rhythm changes:** dense → airy → full-bleed → quiet
- **one peak:** the hero moment
- **a closing ritual:** the footer

| # | At rest the user sees | What ENTERS / LEAVES | Verb performed | Transition shape | Scroll length (vh) | Pinned? | Mobile end state | Reduced-motion state |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Hand-offs (keep them short and literal)

- **Strategist → CD:** "The verbs are X, Y, Z. The tension is A × B. The site's one job is …"
- **CD → everyone:** the concept card (one line), the hero-moment sentence, the device list, and the 5-test scores.
- **Copywriter → Motion:** the exact strings the motion acts on (words to remove, words to swap, the variable word in
  the tagline).
- **Art director → Builder:**
  - type files and licences
  - the palette, with each colour's material source
  - the asset list with sizes
  - cut-outs at the photo's exact pixel size (the depth-sandwich rule)
- **Technologist → Builder:** a spike that runs, with numbers (fps and JS weight), plus the lab recipe IDs used.

## Studio rituals

- **Riskiest first.** Prototype the hero moment in isolation (a lab recipe) before building pages around it.
- **Crit on the wall.** The critic sees stills side by side with the references, never one at a time.
- **Kill your darlings.** If a device fails the five tests in a later round, cut it, even if it took hours.
- **Keep the taste.** Every correction from the user goes into the project's `DESIGN.md`. Every new reference site
  goes through `3w-motion-teardown` and becomes cards in `moves.md`.
