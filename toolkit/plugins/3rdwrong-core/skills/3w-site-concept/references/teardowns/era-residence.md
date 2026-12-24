---
title: "Teardown: ERA Residence (era-residence.com)"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Teardown: ERA Residence (era-residence.com)

Awwwards Site of the Day (Aug 31). Made by Thefirstthelast. Studied 2026-12-04.

## Evidence sources

- Our own screen recording (28 scene-aware frames, 0:00 to 0:35), kept private.
- Shipped code fetched 2026-12-04. The site's own animation module is
  `https://assets.slater.app/slater/20164/60900.js?v=567206` (59 KB, hand-written, loaded by an inline Slater loader).
  REA static analysis: 8 JS sources parsed with complete syntax and 12 modules (session Evidence
  `ev_249f7b98…68f9`, session-scoped).
- Function names below are the shipped names. They are stable and can be found by grepping the fetched file.
- Labels: **[code]** means read in the shipped code; **[frame]** means seen in the recording; **[inference]** is our reading of intent.

## 1. Concept [inference, from the client's own copy]

The copy says "A place to return to" and "Inspired by the atmosphere of Marbella's golden era". The site behaves like
**a Mediterranean summer you walk into**:

- Arches, circles and windows are the transition shapes.
- Bougainvillea is alive on the page.
- The type is 1960s Riviera poster glamour.

Brand verbs performed on the page: *return* (loops, day/night, a spinning sun-like badge), *open* (windows and arches
opening), *bloom* (flowers), *enter* (flying through a window).

## 2. Stack [code]

- Webflow, jQuery 3.5.1, Barba (page transitions).
- GSAP 3.15 with ScrollTrigger, SplitText and CustomEase.
- Lenis 1.3.21, Lottie 5.12.2 (the studio logo), Typekit.
- Fonts (CSS vars):
  - display `ambroise-francois-std`: a condensed Didone, used uppercase
  - accent `sloop-script-three`: a 1960s brush script
  - body `"Maison Neue Extended"`

## 3. Motion tokens [code: top of module]

```text
CustomEase: InOut 0.75,0,0.25,1 | Out 0.25,1,0.5,1 | In 0.5,0,0.75,0 | Ease 0.25,0.1,0.25,1
            Write 0.333,0,0.667,1 | diveIn 0.6,0,0,1 | horScroll 0.25,0,0.75,1 | loaderEase (custom path)
durS .4 | durM .8 | durL 1.2 | stagger .1 | delayReveal .3 | breakPoint 992
Lenis: duration 1.2, easing t => min(1, 1.001 - 2^(-10t)) (expo-out), driven by gsap.ticker, lagSmoothing(0)
```

The whole site runs on **three durations and seven named curves**. That consistency is why it feels designed.

## 4. Reveal grammar [code: animateTextA/H/P, animateCtn, animateLine, animateSlide, initScrollElementsReveal]

Each element declares its content type with `data-scroll-reveal="a|h|p|ctn|line|slide"` (or `data-text`/`data-part`).
Each type has `initial`, `reveal` and `hide` states. Hide mirrors reveal, and the page transitions reuse it.

| type | used for | reveal (all ease "Out", durL) | hide (ease "In", durS) |
| --- | --- | --- | --- |
| `a` | script accent words ("Live in", "yours") | chars: opacity 0, rotateX 90, x 10rem, origin center bottom; stagger .1 | rotateX -90, x -10rem |
| `h` | display headings | SplitText words+chars: opacity 0, yPercent 50, rotateY 90; stagger .05 | yPercent -50, rotateY -90 |
| `p` | paragraphs | SplitText lines with `mask:"lines"`: yPercent 110 to 0; stagger .1 | yPercent -110 |
| `ctn` | blocks/cards | opacity 0, y 3.333rem (11.54rem mobile) | fade |
| `line` | rules/dividers | clip-path inset(0 0 100% 0) to inset(0) | inset(100% 0 0 0) |
| `slide` | images | clip-path polygon(100% 0,100% 0,101% 100%,125% 100%) to the full rect, inner image scale 1.5, xPercent 25 to 0 (InOut) | slanted wipe out, image scale 1.5, xPercent -25 |

A trigger wrapper `data-scroll-reveal="w"` groups children so they stagger together. Triggers fire `once`.
Inside horizontal sections they use `containerAnimation`.

## 5. Signature moves

### 5.1 Hero dive [code: initTranistionFlow, `.hero-scroll-area`] [frames 0–2, 0:00–0:04: "ERA RESIDENCE / A PLACE TO RETURN TO"]

- The scroll area is 4×100vh + 50rem + 100vh tall.
- In one scrubbed timeline, the hero text moves up at 1.25× the image's speed (parallax split).
- The background then scales 1 to 2 from `transformOrigin: "50% 75%"` with ease "In". The camera dives into the pool.
- Hero tabs "A place [by day | by night] to return to" crossfade day and night photos (0.8s InOut) [code: initTabsHero].
  The copy itself is interactive, and it performs "return".

### 5.2 Ring of words [code: `.benefits-intro-w` timeline; markup `<textPath>`] [frame 3, 0:05: "THREE REASONS TO CHOOSE ERA"]

- SVG with viewBox 1600, circle path r=676, `<text data-circle-text><textPath startOffset="25%">Three reasons to choose Era`.
- A separate small SVG (r=160) is used on mobile.
- Scrubbed from section top-bottom to bottom-top: `wordSpacing: "0rem"` to `"10rem"`, ease none. **The words travel
  apart around the arch as you scroll.**
- The section uses a negative top margin (`calc((50rem + 100vh) * -1)`), so the pale arch rises over the hero image.
  Arches are the building's architecture.

### 5.3 Fly through the window [code: `.arch-scroll-area` timeline, desktop only via matchMedia] [frames 17–20, 0:24–0:27: "ARCHI…" then "ARCHITECTURE"]

- Two sticky wall halves (`.arch-intro-s_bg_l/_r`) are each clipped by a **single polygon with a rectangular hole**
  (window frames).
- Scrubbed: the holes grow (top edge 36%/1% to 18.5%) and then open fully. The whole wall scales 1 to 1.84 (InOut).
  The flower cut-outs on each side scale 1.84 and push out (xPercent ±50). The next section scales 0.75 to 1 from the top.
  **You fly through a window into "ARCHITECTURE".**
- "ARCHITECTURE" uses `data-fit-text`: the font size is recomputed so the word fills its parent's width exactly
  [code: fitText].

### 5.4 Living bougainvillea [markup + code: initAllParallax, initPlayPauseVideoScroll] [frames throughout]

- The flowers are **transparent video loops**, not PNGs:
  - `<video muted playsinline loop>` with an AVIF poster
  - `.webm` (alpha) plus a `.mov` HEVC-alpha source for Safari
  - files `bougainvillea-flowers_01…07`
- They sit absolutely positioned (`.flower`, 10×80px squares, sometimes rotated 90°). They drift with
  `data-parallax="ctn-down|ctn-up"` (yPercent ±10, scrub .5) and pause off-screen.
- Result: the page's ornament is the real plant, and it moves gently.

### 5.5 Horizontal location chapter [code: `.loc-scroll-area`] [frames 8–9, 0:12–0:14: "NEW GOLDEN MILE", "THE COAST YOU WANTED"]

- Height is set to the track's scrollWidth. The track x is scrubbed with ease "horScroll" (scrub .25), desktop only.
- Title lines drift in opposite directions: xPercent wrap [-5,25,-15] to [5,-25,25].
- The route map image wipes in from the left inside the horizontal scroll: `inset(0 100% 0 0)` to `inset(0)`
  via `containerAnimation`.

### 5.6 Dive into amenities [code: `.amen-scroll-area`]

The card list scales 1 to 2 (ease In) while the overlay fades. This is the same "dive" verb as the hero, reused.

### 5.7 Postcard footer [code: `.footer-w` timeline] [frame 27, 0:35: phone number as display type]

- The last full-bleed photo is clipped from `inset(0%)` to `inset(8% 22% 8% 22%)` (mobile 4% 32%) and becomes a framed
  card at the top of the plum footer.
- Footer content scales 0.75 to 1 and fades in. The phone number is set as display type.

### 5.8 Small life everywhere [code]

- **Logo badge** [initLogo]: rotates continuously at 30°/s. Scroll velocity speeds it up (30 + 10×|v|) and the scroll
  direction reverses it. It eases back after 100 ms idle.
- **Progress rail** [initScrollBar]: `--progress` CSS var plus a "00 to 100" counter. The thumb is draggable (Lenis
  scrollTo, 3.2s).
- **Soft snap** [initSnapSections]: on desktop, 40 ms after scrolling stops, the page glides to the `[data-snap]`
  section that is more than 50% visible (Lenis scrollTo, durL, "Ease").
- **Header theme** [initThemeChange]: header items switch `theme_on-light|dark|color` as `[data-bg]` sections pass
  under each item's centre.
- **Map pins** [initPins]: rings pulse forever (scale to 1.6×, fade, stagger .2). The plus icon rotates on hover.
- Magnetic buttons, link hovers, circle-button hovers [initMagneticEffect, initLinkHover, initBtnCircleHover].

### 5.9 Page transitions [code: initPageTransitions, Barba]

- Leave: every visible element plays its `hide` state, then the container fades (durM, "In").
- Then all ScrollTriggers are killed, local Lenis instances destroyed and the page scrolled to the top.

## 6. Engineering notes [code]

- Effects are gated by `gsap.matchMedia()` at 992px. Heavy scenes (window fly-through, horizontal chapter) are desktop only.
- Measurements wait for hero image `load`. `ScrollTrigger.refresh(true)` runs on resize (40 ms debounce).
  `--_100svh` is set from innerHeight.
- `translateZ: 10` on parallax layers forces compositing.

## 7. What to learn (principles, not looks)

1. The transition shapes are the building's shapes: arch, window and frame.
2. The ornament is a real, living thing from the brand: alpha-video plants.
3. A small motion vocabulary (3 durations, 7 curves, 6 reveal types) applied everywhere.
4. Reuse the same verb ("dive") so the page reads as one system.
5. Interactive copy ("by day / by night") turns the tagline into a toy.

Do not copy: their code, fonts (licensed), photography, flower videos or layout. Rebuild the principles from scratch.
