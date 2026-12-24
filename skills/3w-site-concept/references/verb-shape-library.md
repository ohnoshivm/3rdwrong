---
title: "Verb → shape → motion library"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Verb → shape → motion library

This is a lookup table for step 2 of the thinking toolkit (the Verb × Surface matrix). Find the brand's verb, read its
**shape** (geometry), its **feel** (physics and easing), the **surfaces** it suits, and a **primitive** you can build.
`lab:` names a working recipe in `../lab/index.html`.

- A verb not listed? Find its nearest family and adapt.
- Two verbs in one brand? Use one for the hero and one for the signature device.

**Feel → ease cheat-sheet:**

- **weighty/deliberate:** in-out-quart `0.77,0,0.175,1`
- **arrival/settle:** out-quart `0.165,0.84,0.44,1` or expo-out
- **acceleration into something:** in-quad/"In" `0.5,0,0.75,0`
- **mechanical/precise:** `steps(n)` or linear
- **organic/elastic:** a spring or `elastic.out(1,0.4)`, used sparingly
- **scrubbed by scroll:** always `ease:"none"`; let scroll be the curve
- **one long, soft landing for everything:** Bulletproof's three curves `0.44,0.01,0,1`, `0.53,0.02,0,0.99` and
  `0.19,1,0.22,1`

## Reveal and conceal

| Verb | Shape | Feel | Surfaces | Primitive |
| --- | --- | --- | --- | --- |
| frame | rectangle with a hole (evenodd polygon) | weighty | intro, CTA, image reveals | `clip-path: polygon(evenodd, outer, inner)` tween the inset. lab: `frame-open`, `passe-partout` |
| open / unveil | door or curtain halves | weighty, then settle | intro, section transitions | two halves `xPercent ∓100`, or `inset()` from the centre |
| peel | corner curl, diagonal edge | quick start, slow end | image reveal, cards | slanted `polygon()` wipe (ERA's `slide` reveal) |
| unwrap | band or ribbon removed | linear, then release | product hero, gifts | clip a band away, `rotate` the wrapper |
| slice | thin straight cut | fast, precise | headline, section edge | a 1px line draws, then the halves offset ±y |
| uncover / dig | layers removed top-down | slow, with resistance | storytelling, history brands | stacked layers clip `inset(0 0 100% 0)` one by one. lab: `stack-wipe` |
| focus | blur to sharp, aperture circle | settle | hero, product detail | `filter: blur()` → 0 plus `clip-path: circle()` growing (use sparingly) |
| break open / split | a word or mark parted by a gap, its halves riding the corners of an opening | stepped, weighty | loader, footer, menu | the wordmark in two spans pinned to the corners of a window that grows in steps. lab: `stepped-window-flipbook` |
| reveal through the mark | the logo's counter or outline used as the mask | draw, then a weighty grow | the single biggest transition | draw the outline (`stroke-dashoffset`), then grow a `polygon()` clip sampled from it to the viewport. lab: `mark-mask-takeover` |
| spotlight (one at a time) | one horizontal reading line | instant on, slow off | indexes, lists, team, cities | the row crossing the middle of the viewport gets an ink copy in `mix-blend-mode: difference`; the rest fade back. lab: `reading-line-index` |

## Make and shape

| Verb | Shape | Feel | Surfaces | Primitive |
| --- | --- | --- | --- | --- |
| sculpt / carve | material removed from a mass | deliberate, random order | headline/manifesto | words fade or crumble `stagger {from:"random"}`, survivors recompose. lab: `verb-sentence` |
| assemble / arrange | scattered pieces gather on a line | scrubbed | category titles, logos | letters start at a pattern of offsets, then `y:0`. lab: `scatter-assemble` |
| disrupt / pull apart | lines driven in opposite directions | scrubbed | headline exits | each line gets its own `xPercent`, ± by line, scrubbed. lab: `opposing-lines` |
| close / join (a gap) | a gap shrinking to nothing | scrubbed, or a weighty settle | headline, footer wordmark, nav | the pull-apart run backwards: lines or halves start apart and meet. lab: `opposing-lines` |
| stack / build | blocks land in order | gravity: out with slight overshoot | stats, timelines | `yPercent -100 → 0` with `back.out(1.2)`, stagger |
| weave / knit | interlaced lines over and under | rhythmic | grids, textures, loaders | two SVG strokes alternate z-order. `stroke-dashoffset` draw |
| fold | panels hinge | hinge rotations | menus, cards, page transitions | `rotateY/rotateX` with perspective, origin on the edge |
| mould / press | squash then hold the form | heavy | buttons, product hero | `scaleY 0.9 → 1` with an impression shadow |
| forge / temper | heat colour to cool colour | slow cooling | material brands | colour interpolation driven by scroll progress |
| set (type) / print | letters drop into place | mechanical, `steps()` | headlines, editorial | chars `yPercent -100 → 0`, linear, tiny stagger, like a press |
| stitch / mend | a dashed seam closes | linear | section joins, forms | `stroke-dasharray` seam draws across the section edge |

## Grow and change

| Verb | Shape | Feel | Surfaces | Primitive |
| --- | --- | --- | --- | --- |
| grow / branch | a tree of lines | organic, staggered | about pages, networks | SVG path draw with staggered branches |
| bloom | a radial unfolding | out-expo, petals stagger | ornaments, CTAs | alpha-video flowers (lab: `alpha-video-ornament`) or radial `scale` stagger |
| ripen / age | colour or texture shifts over time | slow, continuous | section backgrounds | colour tied to scroll or time-in-view |
| steep / brew | colour diffuses from a point | slow, out-quad | section reveal, scroll state | radial-gradient stop grows. `--steep` CSS var tied to time-in-view |
| rise (bread, sun) | an arc upward | out-quart | hero, section edges | arch section rises over a sticky layer. lab: `shape-section-rise` |
| melt / soften | edges round off | ease-in-out | image corners, type weight | `border-radius` or a variable-font weight axis |
| evolve / iterate | versions replace versions | stepped | case studies, product history | the same frame crossfades through versions on scrub |

## Move and journey

| Verb | Shape | Feel | Surfaces | Primitive |
| --- | --- | --- | --- | --- |
| enter / arrive | an opening you fly through | accelerating ("In") | section transitions, intro | the hole grows plus `scale` ~1.8. lab: `frame-open`, `dive` |
| dive / immerse | zoom toward a point | accelerating | hero exit, gallery entry | `scale 1 → 2`, meaningful `transformOrigin`. lab: `dive` |
| return / cycle | a loop, toggle, or day ↔ night | gentle, reversible | tagline, theme, badge | inline toggle inside the sentence. lab: `sentence-toggle` |
| orbit | circle path | constant, linear | badges, ring text | `<textPath startOffset>` tween or `rotate` loop. lab: `ring-text`, `velocity-badge` |
| travel / journey | horizontal track, map line | steady, `horScroll`-like | location, process chapters | pinned horizontal track plus opposing title lines. lab: `opposing-lines` |
| flow / pour | a liquid curve front | out-sine | page transitions, section joins | SVG path morph of the wave edge, or `clip-path: path()` |
| drift / float | slow multi-depth parallax | none (scrubbed) | ornaments, image clusters | `yPercent` at 3 rates (−10/+10/−20). lab: parallax in `depth-sandwich` |
| climb | a stepped diagonal | stepped | timelines, pricing tiers | stagger along a diagonal grid |
| navigate | compass, wayfinding marks | crisp | nav, progress | a progress rail plus coordinates. lab: `progress-rail` |

## Connect and relate

| Verb | Shape | Feel | Surfaces | Primitive |
| --- | --- | --- | --- | --- |
| connect / link | lines between points | draw-on, out-quart | team, network, partners | SVG lines `stroke-dashoffset` between elements, measured at runtime |
| translate | words swap language in place | crossfade per word | headlines, i18n brands | stagger word swaps, preserve width with `fitText` |
| gather / host | items move to a table or centre | settle | events, hospitality | Flip items into a shared container. lab: `flip-plinth` |
| match / pair | two halves meet | springy | dating, matching, comparison | halves slide in `xPercent ±50 → 0` with a small overshoot |
| listen | waveform responds | reactive | podcasts, audio, care | pointer- or scroll-velocity-driven bars |
| converse | alternating left and right | rhythmic | testimonials | alternating offsets, a reveal per speaker |

## Care and protect

| Verb | Shape | Feel | Surfaces | Primitive |
| --- | --- | --- | --- | --- |
| protect / shelter | enclosing curve, umbrella | slow close | trust sections, insurance | a frame closes around content (the reverse of `frame-open`) |
| heal / repair | a crack seals (kintsugi) | slow, deliberate | before/after, health | a gold seam path draws as the image halves rejoin |
| clean / clarify | haze wipes off | squeegee-linear | product reveal, B2B clarity | a blur layer masked by a sweeping `inset()` |
| restore | faded to full colour | slow | heritage, restoration | `filter: grayscale(1) sepia(.3)` → none on scrub |
| hold / support | an object rests on a surface | settle with a tiny bounce | product cards | plinth shadow scales with the object's `y` |

## Measure and precision

| Verb | Shape | Feel | Surfaces | Primitive |
| --- | --- | --- | --- | --- |
| measure | rulers, ticks | mechanical | specs, pricing | tick marks count up with scroll, a number ticker |
| calibrate / tune | a dial or needle settles | damped spring | settings, finance, audio | `rotation` with an overshoot that settles |
| align | elements snap to a grid | snappy | agencies, engineering | a grid overlay appears and items snap (`steps`) |
| balance | a seesaw evens out | damped | finance, wellness | `rotation` from ±6° to 0 tied to the section's progress |
| sharpen | blur to crisp, edges defined | quick settle | optics, design studios | blur removal per word, stagger |

## Light and senses

| Verb | Shape | Feel | Surfaces | Primitive |
| --- | --- | --- | --- | --- |
| illuminate | spotlight circle | soft | galleries, product focus | radial-gradient mask following the pointer or scroll |
| backlight / lit by | the type as a screen the footage shines through | follows the footage | hero headline over video | a top copy with `filter: hue-rotate(180deg) invert(1)` and `mix-blend-mode: multiply` over the video; the one-layer cousin is `mix-blend-mode: difference`. lab: `footage-lit-type` |
| reflect | a mirrored copy | calm | water, glass, hospitality | `scaleY(-1)` copy with a gradient mask |
| warm | cool to warm colour temperature | slow | hospitality, food | colour variables interpolate on scroll |
| glow | edge light | breathing loop | night states, energy | a `box-shadow`/`filter` breathing loop (cheap only on small elements) |

## Time

| Verb | Shape | Feel | Surfaces | Primitive |
| --- | --- | --- | --- | --- |
| wait / patience | a slowed scroll section | heavy | rituals, luxury | longer pin with sparse content, the soft-snap glide |
| remember / archive | a stack of past states | paper-like | history, about | cards stack with slight rotations, scrub through years |
| count down | numbers decrease | steps | launches, events | ticker with `steps()`, real-time remaining |
| step | discrete sizes or formats, each held for a beat | `steps()`, about .7s a beat | loaders, galleries, format changes | a timeline of discrete window sizes, with a flipbook accelerating inside. lab: `stepped-window-flipbook` |
| season | the site changes with the date | — | whole theme | choose the palette and assets by month (no animation needed) |

## Choosing between candidates

Prefer the primitive that:

1. uses the brand's **real** material
2. can **repeat** in 2–4 variations
3. animates only `transform`, `opacity` or `clip-path`
4. has an obvious **reduced-motion end state**
