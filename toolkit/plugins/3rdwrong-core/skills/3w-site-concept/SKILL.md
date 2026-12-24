---
name: 3w-site-concept
description: Use before layout or motion code when starting, redesigning or rescuing a website, landing page, portfolio, hospitality, studio or product site; when a site looks generic, templated or AI-made; or when someone wants creative website ideas, including ideas modelled on a site they admire. Finds a concept from the brand's own facts, verbs and materials, presents a Concept Card and waits for approval before any build.
metadata:
  type: skill
  status: experimental
  owner: founder
  last_reviewed: 2026-12-25
  version: 0.1.0
---
# 3w-site-concept

## Purpose

Find the idea a website is built on. Memorable sites are not creative because they move more. They are creative because **the site's own surfaces perform the brand's verbs, using the brand's real materials and shapes.**

**Test every motion by naming the brand verb it performs. If no verb fits, cut the motion.**

This skill decides the idea. It does not choose the visual system or replace the approved strategy.

## When to use

Use at the start of a website, landing page or redesign, before layout or motion code; when a page looks generic; or when someone asks only for creative website ideas.

## When not to use

- App interfaces, dashboards, forms and internal tools, where speed and clarity come first.
- Brand strategy or identity routes: use `3w-creative-direction`.
- Working out how a reference site is built: use `3w-motion-teardown`, then return here.

## Inputs

The site's one job, the approved strategy or brief, the client's own copy and assets, sourced brand facts, audience, budget, stack and any reference sites. Mark an invented fact `[assumption]` and ask about it.

## Dependencies

- Load a reference pack with `3w-taste-graph` before creative output, as the repository rules require.
- Python 3 for `tools/seed.py` (standard library only).
- A browser for `lab/index.html`; it loads pinned GSAP and Lenis files from public CDNs. Check each library's licence before client use.
- One design lead owns the visual system for the build.

## Procedure

**Concept Gate: write no layout, component or motion code until the founder or client has seen the Concept Card and approved a concept.** If they explicitly skip the gate, write "Gate skipped at user request" at the top of the brief.

Copy [creative-brief.md](templates/creative-brief.md) into the project and fill it as you go.

1. **Physical truth.** Write the site's one job, then sourced facts under ten headings, with no adjectives. Read [thinking-toolkit.md](references/thinking-toolkit.md) section 1.
2. **Seed.** From this skill's folder, run `python3 -I tools/seed.py --matrix "<3-5 brand verbs>" --surfaces 8`. Record the seed number.
3. **Matrix.** Fill at least 24 cells literally: "<surface> <verb>s using <material or shape>". Then add one cell for each habit in toolkit section 0.5. Use [verb-shape-library.md](references/verb-shape-library.md); open [moves.md](references/moves.md) only after the first pass, so known moves do not anchor you.
4. **Converge.** Score each cell 0 to 2 on truth, screen-record, system, feasible and fresh. Keep cells at 8 out of 10 or above. Pick one hero moment, two or three signature devices and two to four small details. Fewer than six of the eight habits means going back to the matrix.
5. **Concept Card.** Show the card described under Output, then wait.
6. **Storyboard and tokens.** After approval, give every row its verb, mobile end state and reduced-motion state. Read [team.md](references/team.md) and [motion-system.md](references/motion-system.md).
7. **Assets.** List real or art-directed images and at least one real brand material, with rights and consent recorded.
8. **Riskiest first.** Prototype the hero moment alone, starting from the nearest recipe in `lab/index.html`. Serve it with `python3 -I -m http.server 8765 --bind 127.0.0.1 --directory lab`; add `?motion=reduce` for the still version.
9. **Build.** Hand over to the design lead and Engineering under the [build loop](../../methods/agent-build-loop.md). Use one clock for scroll, animation and WebGL.
10. **Critique.** Run [critic.md](references/critic.md) with someone who has not seen the plan or code. Stop at 8.0 or above with Concept integrity at 8 or above, or after three rounds.

For "make it like this site", study it with `3w-motion-teardown` first, then map it beat by beat with toolkit section 7. Learn from structure and timing; never use its code, copy, logo, images, video or fonts.

## Evidence requirements

Label claims **Documented**, **Interpretation**, **Hypothesis** or **Unknown**. Give each brand fact a source. The three teardowns ([ERA Residence](references/teardowns/era-residence.md), [Elicyon](references/teardowns/elicyon.md), [Bulletproof](references/teardowns/bulletproof.md)) are dated studies from December 2026 and use finer tags: `[code]`, `[data]`, `[asset]`, `[frame]` and `[html]` are Documented, and `[inference]` is Interpretation. Critic scores are opinions, not proof of quality or results.

## Output

A Concept Card with these parts, in order:

1. One line: "The site is <metaphor>, so <surface> <verb>s ...".
2. The three to five physical facts it stands on, each with a source.
3. The hero moment in one sentence, and the post someone would write after recording it.
4. Signature devices, and where each recurs.
5. Small life on forgotten surfaces, such as the 404 page or footer.
6. Refused defaults: "<surface>: <usual choice> to <ours>".
7. What mobile and reduced motion show.
8. Two alternatives, one line each, from different matrix rows.
9. The riskiest assumption and the prototype that will test it.

After approval: the filled brief, storyboard, tokens, asset list, prototype result and every critic score, including drops.

## Quality checks

- Every motion names a verb; none is decoration.
- Nothing on the toolkit section 6 ban list appears without a written reason.
- The concept still reads with motion off and on a phone.
- Interface feedback stays under 300 ms; longer motion uses the shared tokens.
- No reference site's look, code, words or assets appear in the result.

## Failure conditions

Return to step 1 when facts are missing, the first idea was accepted without a matrix, or the concept was fitted after the layout. Stop when strategy is unapproved, asset rights are unclear or the hero prototype misses the performance budget. Report checks that could not run as not verified.

## Human review

The founder or client picks the concept. A person approves art direction, rights, accessibility and release. This experimental skill cannot approve its own idea.

## Example

**Fictional example.** An independent tea house blends and steeps by hand. From "steep x scroll" the card proposes: "The site is a slow steep, so the page deepens in colour the longer you stay." Circular pot-mouth openings recur three times, the 404 is an empty cup, and the reduced-motion version shows each section already steeped. The founder picks it before any code is written.
