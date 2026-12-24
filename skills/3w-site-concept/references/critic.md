---
title: "Critic protocol: fresh eyes, fixed rubric, honest score"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Critic protocol: fresh eyes, fixed rubric, honest score

The agent that built the page defends its own decisions, so self-review over-scores. The critic must be **context-free**:
it sees the result, the references and the concept, and **never the code, the plan or earlier critiques**.

## 1. Who plays the critic

- **Preferred:** a fresh subagent, when the user's request or the project's instructions allow subagents. Otherwise
  ask once, at the Concept Gate: "May a fresh agent with no build context play the critic?" A yes covers every round.
- **Fallback, solo:**
  1. Write the critique in a new message *before* re-reading your own plan.
  2. Look only at the capture folder.
  3. Answer the rubric line by line.
  4. Only then compare with the brief.

## 2. What to capture (the critic's only inputs)

- **Desktop 1440×900 stills:**
  - top of page
  - the start, middle and end of every set-piece
  - every section transition midpoint
  - the CTA, with hover/focus if possible
  - the footer
- **Mobile 390×844 stills:** top, the hero set-piece's end state, the footer.
- **Reduced-motion:** one still of the top and one of the hero section.
- **Motion:** a 10–30s scroll recording, indexed with the `watch` skill (`watch-skill watch <file>`). The critic reads
  the frames and timestamps, which beats guessing motion from stills.
- **References:** 2–4 frames of the user's own references, labelled "quality bar, not a target".
- **Concept card:** the one-line concept, the verb list and the hero moment's one-sentence description.

**Tooling.** Functional checks (console errors, DOM state, recipes initialised, clicks and keys) use `agent-browser`,
which runs on Lightpanda by default. Lightpanda limits, measured on 2026-12-04 with agent-browser 0.41.2:

| Check | Lightpanda | Use instead |
| --- | --- | --- |
| DOM, JS state, console, clicks, key presses | works | — |
| Width media queries (`max-width: 991px`) | evaluate correctly | — |
| `prefers-reduced-motion`, `prefers-color-scheme` | every value reads false, even after `set media … reduced-motion` | a URL switch such as `?motion=reduce` (see `../lab/index.html`) |
| Layout of auto-sized boxes | stubbed: an auto-width block reports 1920px at a 390px viewport | Chrome, after asking the user |
| Computed styles from stylesheets | partial: `display` and custom properties resolve, but `padding`, `translate` and `transition` read as defaults (inline styles do resolve) | Chrome, after asking the user |
| Screenshots | not pixel-accurate | Chrome after asking, or the user's own recording |

So overflow, clipping and visual stills need Chrome, and Chrome needs the user's OK first.

## 3. Rubric (score each 0–10; the weights give the total)

| # | Dimension | Weight | Ask |
| --- | --- | --- | --- |
| 1 | Concept integrity | 25% | For every visible motion or effect, can you name the brand verb it performs? List the **orphans** (motion with no verb). Each orphan costs at least 1 point. |
| 2 | Hero moment | 15% | Would someone screen-record it? Write the one-line post they would write. No post means ≤ 5. |
| 3 | System coherence | 15% | Does a signature device recur 2–4× in varied forms? Are durations and curves consistent? Do transitions feel like one hand? |
| 4 | Typography | 15% | A distinctive display/text pairing? A real hierarchy at extreme sizes? Line lengths, rag, kerning on big type? Type used as image? |
| 5 | Assets and material | 10% | Are images real or specific and art-directed? Is a real brand material present? Anything that looks AI-generated or stock? |
| 6 | Craft and detail | 10% | Forgotten surfaces designed (cookie banner, 404, footer, focus states)? Spacing rhythm? No overlaps or clipping at either breakpoint? |
| 7 | Usable, accessible, fast | 10% | Does the reduced-motion still convey the concept? Contrast on the busiest frames? Jank or long scroll locks? Can keyboard users get through pinned or horizontal parts? |

**Score anchors:**

- **9–10:** stands next to the references. The concept is self-enacting (as in "the sentence sculpts itself"), and
  every surface is authored.
- **7–8:** a strong concept and a memorable hero, with one or two generic stretches or a weak forgotten surface.
- **5–6:** a competent template with effects. Motion is pleasant but interchangeable with any brand.
- **≤4:** a generic AI site: banned defaults present, motion unrelated to the subject.

## 4. AI-sameness flags (each flag present caps dimension 5 or 6 at 6)

- gradient or blob hero
- three equal cards
- every element fades up
- Inter or Space Grotesk display
- glass panels by default
- emoji icons
- "Unlock/Elevate/Seamless" copy
- stock smiling team
- identical section heights
- meaningless cursor follower
- 3D blob in the hero
- uniform 8px-radius cards everywhere

## 5. The critic prompt (use the same text every round)

```text
You are a senior jury member for an international web-design award. You will see screenshots and recording frames
of a website, 2–4 reference frames that set the quality bar (not a style to copy), and the site's one-line concept
and brand verbs. You have NOT seen the code or any earlier critique.

1. Rank all images (site and references) from most to least polished and distinctive. One line each.
2. Score the site on the 7 rubric dimensions (0–10 each) using the anchors. Show the weighted total out of 10.
3. List ORPHANS: every visible motion or effect for which you cannot name a brand verb it performs.
4. List AI-SAMENESS FLAGS you see, citing the image.
5. Name the 3 biggest gaps to reference level. For each, give one concrete fix tied to the concept
   (what changes, on which surface, which verb it should perform).
6. Name 3 things to KEEP.
7. Verdict: SHIP (≥ 8.0), ITERATE (6.0–7.9) or RETHINK CONCEPT (< 6.0, or Concept integrity < 6).
Be specific and terse. Cite image names. Do not soften scores.
```

## 6. Loop rules

- Fix the top 3 gaps, then capture again with **the same positions** and run the **same prompt** with a fresh critic.
- Stop at **≥ 8.0 with Concept integrity ≥ 8**, or after 3 rounds.
- Report every round's scores honestly, including drops.
- "RETHINK CONCEPT" means going back to the Verb × Surface matrix (`thinking-toolkit.md` §2). Don't polish a weak idea.
- Keep the critic's outputs in the project's `Claude/critic/round-N.md`. The builder may read them, but the next
  critic may not.
