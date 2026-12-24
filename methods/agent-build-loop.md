---
title: Agent build loop
type: method
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 90
---
# Agent build loop

How the studio builds a visual piece, such as a hero, a transition or a page, with AI agents. The founder makes the taste
decisions. Agents do the searching, building and measuring.

**Interpretation** — The order comes from the studio's own website work in December 2026. It has not been tested against
another way of working.

## The order

1. **Concept.** Write the idea in one sentence with the [site concept skill](../skills/3w-site-concept/SKILL.md). No layout
   or motion code before the founder approves it.
2. **References.** Collect many real examples of the movement or look. Record what each one does and what not to copy.
3. **Very minimal visuals.** Show the idea in its plainest form: a still, a rough frame or a bare demo.
4. **The founder's yes.** No answer means no build. A rejected direction is written down so that nobody brings it back.
5. **Two agents build the same piece.** They get the same brief and work apart.
6. **They attack each other's work.** Each lists the other's faults with proof, then fixes its own.
7. **The better one ships.** The founder, or a lead agent the founder names, picks one. Do not blend the two.
8. **Strip the AI defaults.** Use the list below.
9. **Measure.** The piece must meet the smoothness bar.
10. **Release.** Save the build in a timestamped folder with a rollback note.

## The brief for each builder

- Build one self-contained demo that opens without a build step or library, unless the brief names one.
- Edit only the files listed for you.
- Work in light and dark, with touch, and with reduced motion switched on.
- Add an auto-play mode, so that the piece can be judged and measured without a hand on it.
- Let the visitor interrupt any movement at any point.
- Allocate nothing per frame. Sleep when nothing moves. Clean up everything on removal.
- Write original code. References teach a principle; their code and assets stay out.
- Do at least three rounds of looking, criticising and fixing.
- Leave notes: how to move it into the site, what you measured, and its weak points.

## AI defaults to strip

Remove each of these unless the approved concept needs it:

- a small label above every title
- 01 / 02 / 03 numbers on things with no real order
- glows behind text or cards
- background grids
- glass panels
- one coloured word in a headline
- arrows in circles
- a coloured stripe down the side of a card

## Smoothness bar

Measure the real page in more than one browser engine, side by side with the version it replaces.

| Measure | Pass |
| --- | --- |
| Frames longer than 25 ms | 0 |
| 99th percentile frame time | 18 ms or less |

These figures suit a 60 Hz screen. Record the device, browser, screen rate and the path you scrolled. This bar adds to
the limits in [D-0023](../studio/decisions/0023-commercial-and-delivery-defaults.md); it does not replace them.

## Release folder

Name the folder with the date and time. Keep in it the exact build that shipped, the measurements, and a rollback note
that says which version came before and the steps to return to it. After release, check that the live page matches the
folder.

## Stop when

- the founder has not approved the concept or the minimal visuals
- neither build meets the bar: return to step 3 with what you learned
- an agent reports a check that it did not run: discard the result and run the check
