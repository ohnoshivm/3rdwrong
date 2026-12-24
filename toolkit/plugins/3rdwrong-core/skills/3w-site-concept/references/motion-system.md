---
title: "Motion system: the rules that make many moves feel like one site"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Motion system: the rules that make many moves feel like one site

The values come from the three studied sites, labelled [ERA]/[Eli]/[BP], or from the GSAP and Lenis docs (checked with
Context7 on 2026-12-04). A working version of everything here is in `../lab/index.html`.

## 1. One clock

Smooth scroll, ScrollTrigger and every tween must run on the same frame loop, or parallax jitters.

```js
gsap.registerPlugin(ScrollTrigger, CustomEase /*, SplitText, Flip */);
const lenis = new Lenis({ autoRaf: false, duration: 1.2 });       // [ERA] duration 1.2, expo-out easing
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
```

- With `prefers-reduced-motion: reduce`, **don't create Lenis**. Use native scroll.
- Stop scroll only for a choreographed intro (`lenis.stop()` / `lenis.start()` [Eli]), and never for more than 3.5s.
  [BP] goes past that on a first visit only: its loader holds scroll until its timeline ends, at least 5.6s (the last
  flipbook frame at 4.24s, then 1.3s reveals), and a 2-day cookie gives repeat visits a short loader. Keep the cap
  unless the brief defends a first-visit exception the same way.
- WebGL scenes render from the same `gsap.ticker`, never from their own `requestAnimationFrame` loop.
- [BP] reaches one clock the other way round: a shared RAF calls `lenis.raf` and `gsap.updateRoot`, after
  `gsap.ticker.remove(gsap.updateRoot)`. Its Lenis uses `duration: 1` with expo-out `1 − 2^(−10t)`.

## 2. Tokens: a small vocabulary used everywhere

```js
CustomEase.create("out",   "0.25,1,0.5,1");      // arrivals          [ERA "Out"]
CustomEase.create("inOut", "0.75,0,0.25,1");     // weighty moves     [ERA "InOut"]
CustomEase.create("in",    "0.5,0,0.75,0");      // dives, exits      [ERA "In"]
const DUR = { s: 0.4, m: 0.8, l: 1.2 };          // [ERA durS/durM/durL]
// [BP] three curves, one long soft landing: main 0.44,0.01,0,1 · reveal 0.53,0.02,0,0.99 · slow-out 0.19,1,0.22,1
// [BP] most used durations (census): 1, .8, .4, 1.2, .6
const STAGGER = { char: 0.05, word: 0.08, line: 0.1 };
```

Mirror the tokens in CSS:

```css
:root { --ease-out: cubic-bezier(.25,1,.5,1); --ease-inout: cubic-bezier(.75,0,.25,1);
        --dur-ui: .15s; --dur-s: .4s; --dur-m: .8s; --dur-l: 1.2s; }
```

**Two speed classes:**

- **UI feedback** covers hover, press, focus, toggles, menus and dialogs. It follows these caps:
  - 100–150ms for hovers and presses
  - 150–250ms for small UI
  - ≤ 300ms for dialogs
  - exits about 20% faster

  Use `--dur-ui`.
- **Narrative motion** covers reveals, set-pieces, page transitions and intros. It uses the s/m/l tokens.
- **A slow hover set-piece** is allowed only as a second layer. Elicyon's mat, which thins over 0.7s, is one. Three
  conditions apply:
  - something visible responds within 150ms
  - the slow layer uses the `out` curve
  - no click waits for it

**Rules:**

- **3 durations and 3–7 named curves.** [ERA] has 3 durations and 7 curves. [Eli] uses one quart family.
- No tween may use a curve or duration outside the token set without a written reason in the brief.
- Name curves by the brand's feel if you like (Elicyon even defines `elicyon-ease`).

## 3. Two kinds of motion (never mix them up)

| | Scrubbed (scroll = time) | Triggered (plays once) |
| --- | --- | --- |
| Use for | set-piece scenes, parallax, pinned stories | reveals, UI feedback, intros |
| Ease | **`"none"`** (scroll is the curve) [Eli, ERA]. Exception: a verb with its own acceleration, e.g. the dive uses "In" [ERA] | expressive token (`out`, `inOut`) |
| Duration | scroll length (`end`) | `DUR` tokens |
| Plays | both directions, in sync with the scroll | `once: true` for reveals [ERA] |
| Mobile | often simplified or end state | kept, but shorter |

## 4. The reveal grammar (everything that isn't a set-piece)

Declare the *content type* in markup, and let one function animate it.

```html
<h2 data-reveal="h">…</h2>  <p data-reveal="p">…</p>  <em data-reveal="a">accent</em>
<hr data-reveal="line">     <figure data-reveal="slide">…</figure>  <div data-reveal="ctn">…</div>
<div data-reveal-group>…children stagger together…</div>
```

| Type | Initial → reveal [ERA values] | Hide (mirrors reveal; reused by page transitions) |
| --- | --- | --- |
| `h` display | chars: opacity 0, yPercent 50, rotateY 90 → 0; stagger .05; `out` 1.2s | yPercent −50, rotateY −90; `in` .4s |
| `p` paragraph | lines (`mask:"lines"`): yPercent 110 → 0; stagger .1 | yPercent −110 |
| `a` accent/script | chars: rotateX 90, x 10rem, origin bottom → 0 | rotateX −90, x −10rem |
| `line` rule | `inset(0 0 100% 0)` → `inset(0)` | `inset(100% 0 0 0)` |
| `slide` image | slanted polygon → full; inner image scale 1.5 → 1, xPercent 25 → 0 | slanted out |
| `ctn` block | opacity 0, y 3.3rem → 0 | fade |

Change the *values* per brand. The *structure* (types × states) is what makes a site feel authored.

- Split text with `SplitText.create(el, {type, mask:"lines", autoSplit:true, onSplit(self){ return tween }})`.
- Return the tween from `onSplit` so re-splits stay in sync.
- SplitText's default `aria:"auto"` labels the parent and hides the pieces. Text containing links needs
  `aria:"hidden"` plus a screen-reader copy.

## 5. Choreography rules

1. **One hero moment per viewport.** When a set-piece plays, nothing else competes. Other reveals wait or are
   already done.
2. **Overlap, don't queue.** Start the next beat before the previous ends (`"<+=1.4"`, `">-40%"` [Eli]). Queued
   beats feel like a slideshow.
3. **Stagger budgets.**
   - chars ≤ .06 [ERA .05]
   - words .08–.1
   - lines .1 [ERA]
   - random-order removal: `stagger {amount: 1, from: "random"}` [Eli]
   - a whole stagger longer than about 1.2s feels slow
4. **Pinned scenes run 2–4 viewport heights.** Measured: [Eli] projects 3×, statement 2.8× (desktop); [ERA] hero area
   4×100vh + 50rem + 100vh. Longer scenes need content changing at least every viewport of scroll.
5. **Intro ≤ 3.5s, skippable, once per session** [Eli: skipped when the intro has already run in that app session].
6. **Soft snap only on big scenes and only on desktop.** [ERA] waits 40ms after scrolling stops, then glides to a
   `[data-snap]` section that is more than 50% visible.
7. **Transitions are shapes or objects, never a plain crossfade:** clip wipes, frames, Flip travels.
8. **Restraint.** Between set-pieces, only the reveal grammar plays. Silence is what makes the hero land.

## 6. Responsive and preference gating

```js
const mm = gsap.matchMedia();
mm.add({ isDesktop: "(min-width: 992px)", isMobile: "(max-width: 991px)", reduce: "(prefers-reduced-motion: reduce)" },
  (ctx) => { const { isDesktop, reduce } = ctx.conditions; if (reduce) return showEndStates(); if (isDesktop) buildSetPieces(); });
```

- Heavy scenes are desktop-only. [ERA] gates at 992px; [Eli] at 768/1024px; [BP] at 480px, below which it skips the mark takeover and the reading line.
- **Mobile gets the end state, designed, not broken.** [Eli] ships a separate `mobileStatement`: the post-sculpt text.
- Reduced motion:
  - native scroll, no pins
  - every element shown in its final state
  - video replaced by its poster
  - fades ≤ 200ms or none
  - **The concept must still read in the still version.**

## 7. Performance rules

- Animate only `transform`, `opacity` and `clip-path`. Animating layout (`width`, `border-width`, `top`) is fine for
  **one** element at a time ([Eli] CTA border). Never do it on lists or scrubbed scenes.
- Pre-size images (width/height or aspect-ratio). Use AVIF/WebP. Lazy-load below the fold. Give the LCP image
  `fetchpriority="high"`.
- Alpha video:
  - short loops
  - `muted playsinline loop`
  - a poster
  - WebM VP9-alpha plus HEVC-alpha `.mov` for Safari [ERA]
  - pause with IntersectionObserver when off-screen
- Use `will-change` only while animating. `translateZ` hacks only on proven hot layers [ERA used translateZ:10 on
  parallax].
- Refresh ScrollTrigger after fonts and images settle. Refresh on resize only when the **width** changes by more than
  50px [Eli] or after a 40ms debounce [ERA]. This avoids mobile URL-bar refresh storms.
- In SPAs, wrap everything in `gsap.context()` and `revert()` it on unmount [Eli].
- Budget: 60fps on a mid laptop, INP < 200ms, CLS < 0.1. Measure LCP with the intro switched on.

## 8. Accessibility rules that set-pieces must still pass

- Real text stays real text. Decorative duplicates get `aria-hidden="true"`.
- Horizontal or pinned chapters must stay reachable by keyboard. Focus must never land inside a clipped-away panel.
- Every control in a sentence (`sentence-toggle`) is a real `<button>` with state (`aria-pressed`).
- A skip-intro control, or no scroll lock, for anyone navigating by keyboard.
- Contrast is checked on the busiest frame of every scene, not on a blank layout.
- Hover effects have a focus equivalent ([Eli] CTA hover should also run on `:focus-visible`).
