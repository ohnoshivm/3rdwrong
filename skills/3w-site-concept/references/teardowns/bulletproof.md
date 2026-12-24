---
title: "Teardown: Bulletproof (wearebulletproof.com)"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Teardown: Bulletproof (wearebulletproof.com)

Independent brand agency with studios in several cities. Its intro copy reads "The world's largest independent brand
agency" [frame, OCR 0:27]. Studied 2026-12-04.

## Evidence sources

- Our own screen recording (58.6 s, 60 fps), kept private. The site loads at 0:06, and times below are recording seconds.
- Shipped code was fetched 2026-12-04 with `teardown_fetch.py --beautify --extra`: the Webflow page
  plus the runtime-loaded app (`bulletproof-webflow.vercel.app/app.js` and `index.css`), 96 files. Line numbers below
  are in the beautified `pretty/` output.
- Census gap: the two lazy chunks `HeroParallax-Cz963P24.js` and `Intro-Cmrvi8KR.js` were missing from that run. They
  were read from an earlier manual fetch of the app's chunks. Each is one minified line, so they are cited by file only.
- REA was not run for this site. Every moment below was read directly in the beautified chunks.
- Labels: **[code]**, **[frame]** (recording), **[inference]** (our reading of intent or of blend maths).

## 1. Concept [inference, from the copy and the repeated devices]

The copy says "Create desire through disruption", "Unrivalled creativity. Global reach." and "Always making headlines".
The site behaves like **a brand that breaks open its own name to let the work out**:

- the name splits around a window, and the work flickers inside it (loader)
- the headline is literally pulled apart by the scroll ("disruption")
- the B mark draws itself, then *becomes* the window the featured work fills
- the giant wordmark splits again in the footer (a bookend)

Brand verbs performed on the page: *break open*, *disrupt (pull apart)*, *reveal through the mark*, *spotlight one at a
time*.

## 2. Stack [code]

- **Webflow** (jQuery 3.5.1). The page carries no Webflow IX2 interaction data, so all motion is custom code.
- **Runtime-loaded custom app.** An inline script loads `app.js` and `index.css` from Vercel. On `*.webflow.io` it first
  tries a local Vite server (`localhost:4321`, 500 ms timeout), so designers in Webflow and developers in Vite share
  one page. Barba routes pages: `app.js` L5199 switches on `data-barba-namespace`, and a name-to-chunk module loader
  starts at L5216.
- **GSAP 3.12.5** (the CustomEase version string, `app.js` L6370), with ScrollTrigger, SplitText, Flip, Draggable and
  CustomEase. MorphSVGPlugin is bundled inside the `BScroll` chunk.
- **Lenis** with `duration: 1`, expo-out easing `1 − 2^(−10t)`, `smoothWheel: true` and `syncTouch: false`
  (`app.js` L6015).
- **One clock.** A shared RAF manager calls `lenis.raf` and `gsap.updateRoot`, and GSAP's own ticker update is removed
  (`gsap.ticker.remove(gsap.updateRoot)`, `app.js` L6015–6020).
- **Video:** 15 Cloudflare Stream HLS clips (hls.js), each with an AVIF poster set as a CSS background image [html].
- Smooothy (lerp sliders), js-cookie (loader cookie), Finsweet cookie consent.
- **No WebGL on the homepage.** 0 of 96 fetched files match the WebGL signature grep. The `InitThree` module only
  imports Unicorn Studio (`cdn.unicorn.studio/v1.2.7`) on the "us" page.
- **Fonts:** Sequel Sans (Book, Light, Medium) and Mixta Pro (Light, Light Italic) [census declarations].
- **Mobile switch:** `isMobile = innerWidth < 480` (`app.js` L6377). The mark takeover, the reading line and the footer
  scroll are desktop-only.

## 3. Motion tokens [code]

```text
CustomEase main     0.44, 0.01, 0, 1     loader steps, name halves
CustomEase reveal   0.53, 0.02, 0, 0.99  big reveals: window opens, mark morph, headline words, title lines
CustomEase slow-out 0.19, 1, 0.22, 1     slides, clips, stamps, Flip into details (app.js L6374)
CSS hovers/letters: cubic-bezier(.19,1,.22,1) (= slow-out), fades .4s cubic-bezier(.84,0,.16,1)
Most frequent durations (census, includes some bundled vendor code): 1 (53) · .8 (29) · .4 (24) · 1.2 (15) · .6 (15)
Scrubbed scenes: ease "linear" / "none"
```

All three custom curves share one idea: a slow, hesitant start and a very long, soft landing. Everything big *arrives*;
nothing bounces.

## 4. Signature moves

### 4.1 The name splits around a window that steps open [code: HomeLoader L12–208; Webflow CSS `.load_logo`] [frames 7.0–11.6 s; bp-01, bp-02]

- **First visit only.** A cookie `loaded` (2 days) picks `HomeLoader`; repeat visits get the short `SimpleLoader`
  (`ChooseLoader` L72–73). Lenis is stopped for the loader (L12).
- **The name rides the window's corners.** The window `.hero_bg` starts at 0×0 in the centre. "BULLET" is pinned to its
  top-left corner (`inset: 0 auto auto 0; translate(-100%,-50%)`) and "PROOF" to its bottom-right
  (`translate(100%,45%)`). At 0×0 they read as one word (7.0 s). As the window grows, the halves are carried apart.
- **Four uneven steps.** Each step takes .7 s `main` and they begin .75 s in: widths 28 → 30.8 → 51.1 → 58.8 vh and
  heights 20.3 → 30.8 → 39.2 → 53.2 vh (`[20, 22, 36.5, 42] × 1.4` and `[14.5, 22, 28, 38] × 1.4`, L46–50 and
  L127–134). The aspect changes every step (landscape, square, landscape, near-square), so the window *breathes*, then
  lunges.
- **An accelerating flipbook inside.** 18 images switch on (opacity 1, each stacked over the last) at 1.55, 1.8, 2.15,
  2.325, 2.5, … 4.01, 4.14 and 4.24 s. The gaps shrink from .35 s to about .1 s, like a drumroll (L168–204).
- **Hand-off without a cut.** The hero video stack is pre-clipped to exactly the final window,
  `inset(P vh, _ vh)` computed from the last step (L117–126). At 4.24 s the last flipbook image and the first video
  share that window. The clip then opens to `inset(0 0)` over 1.3 s `reveal` (L137–144), and the headline words slide
  out of their masks (x → 0, 1.3 s `reveal`, starting .1 s later, L144–148). Logo and nav rise, and the bottom
  gradient grows (`scaleY` → 1). BULLET exits to (+400 %, +400 %) and PROOF to (−400 %, −400 %), a diagonal flight
  off-screen (L158–167).
- On complete, Lenis starts and ScrollTrigger refreshes (L80–82). The clips then play in a shuffled sequence; each
  clip's `onended` shows the next and preloads the one after it (L51–58, L223–238).
- **Why:** the name breaks open to let the work out, so disruption is the entrance. The window *becomes* the hero.

### 4.2 The headline is lit by the footage [code: Webflow CSS `.hero_top`, `.bg-vid.is-top`, `.hero_content`; app CSS L1051, L1067–1076; HomeLoader L75, L233] [frames 11.6–22 s; bp-03]

- **Two copies of everything.** `.hero_bottom` (z 1, black) holds the window, one video stack, the loader name, the
  gradient and a headline copy (`.hero_content.is-bot`, normal blend; "Create" and "Desire" in `#acacac`). `.hero_top`
  (z 5) holds a second headline copy, white at opacity .7 ("Create", "Desire") and .4 ("through", "Disruption"), and a
  second copy of every video set to `mix-blend-mode: multiply`, all over a black background.
- **The top layer is inverted and multiplied.** `.hero_top { filter: hue-rotate(180deg) invert(); mix-blend-mode:
  multiply }`. Both video copies are started together (`p[r].play(), u[r].play()`, L75 and L233).
- **The maths** [inference]: inside the top layer, black × footage = black, and grey letters × footage = the footage
  seen through the letters. The filter turns the black to white, which multiplies to nothing, so the page outside the
  letters is untouched. Inside the letters the base text is multiplied by `1 − hue-rotated(α · footage)`. **Each letter
  carries a soft negative of the footage behind it.** Over bright footage it darkens and over dark footage it stays
  light, so it keeps its contrast while the film changes. α sets the strength per word (.7 or .4).
- [frame] At 12–22 s "THROUGH" and "DISRUPTION" read near-solid while "CREATE" and "DESIRE" look ghosted with the film's
  tones, which fits the weaker α on the solid words.
- **Why:** the headline is not laid over the work. It is printed in the work's own light.

### 4.3 The headline pulls apart on scroll [code: `HeroParallax-Cz963P24.js`; html; Webflow CSS `.hero_text`] [frames 12–22 s; bp-03]

- Scrubbed (`ease: "linear"`) from `.hero_wrap` top/top to `[data-hero-trigger]` top/top: the hero moves `y: 40vh`
  (slower than the page, so it parallaxes), and each word drifts sideways by its own amount. `#hero_text-4` "Create"
  moves −5vw, `-2` "Desire" +4vw, `-3` "through" −8vw and `-5` "Disruption" +25vw (−25vw on mobile). `-1` (+15vw) has
  no word on this page.
- Words are placed at fixed offsets (`.l2` 5vw, `.l3` 30.6vw, `.l4` 22.4vw, `.l5` 37.4vw), each inside its own
  `overflow: hidden` mask. On load they slide in from ±105 % (`[data-reveal="left"|"right"]`).
- **Why:** the line says "disruption", and the scroll disrupts the type.

### 4.4 Masked lines and a centre-out photo [code: `Intro-Cmrvi8KR.js`; Title L20–50] [frames 23–29 s; bp-04]

- At `top 45%`: `[data-reveal-line]` rises from yPercent 120 to 0 (stagger .1, .8 s `power4.out`), and `.h_img` opens
  from `clip-path: inset(50%)` to `inset(0%)` (1 s `slow-out`), a box growing from its centre. Leaving back above
  `top 80%` resets both, so the scene replays.
- The photo in the box changes several times (four different photos between 24 and 29 s) [frame only; the cycling
  code was not traced].
- Site-wide grammar: `[data-split="lines"][split-type="mask"][data-animation="split-lines"]` lines rise 110 → 0
  (stagger .1, 1.2 s `reveal`, once at `top 80%`).

### 4.5 The mark draws itself, then becomes the window [code: BScroll L330–531] [frames 29.4–33 s; bp-05, bp-06]

Desktop only (L332).

- **Draw.** When `[data-hero-trigger]`'s bottom reaches 90 %, the B's outer outline strokes in (`strokeDashoffset`
  2750 → 0, 1 s `power2.inOut`), and the inner line follows .25 s later (−1950 → 0) (L473–488). Scrolling back draws
  both off the other way (L489–500). The B rises `yPercent −30 → 0`, scrubbed from bottom 90 % to bottom 40 %
  (L461–504).
- **Takeover.** At bottom 40 %, Lenis stops and smooth-scrolls to `[data-work-anchor]` (1.2 s, `force`), and .35 s in
  the reveal timeline plays (L505–516):
  1. the outline fades (.1 s) and the work container fades in (.3 s)
  2. `#b-mask path` morphs from the B (an extruded, isometric B drawn as one path) to a 12-point full-screen rectangle
     1.4× the viewport tall, MorphSVG `shapeIndex: 18, type: "rotational"`, .9 s `reveal` (L337–351, L374–385)
  3. `.b-inner --scale` → 0 (.45 s), and `.work-wrap` grows from 35vw × 47vw to 100vw × 100dvh (.9 s) (L385–391)
  4. the slide title's letters are released at .7 s (`--x: 0vw`); a CSS transition (.8 s slow-out) does the travel
     (L392–395; app CSS L860–866)
  5. the bottom nav and the stamps rise (1 s, from yPercent 50 and 75) (L396–411)
  6. on complete, the featured slider may autoplay (`allowSlider = true`, L361–362)
- **Reverse.** Scrolling back past bottom 5 % plays a reverse timeline and scrolls to `.wfb_anchor` (1.4 s)
  (L417–454, L517–527).
- [frame] 29.4 s a single stroke starts; 30.6 s the B is half drawn (bp-05); 31.8 s the photo fills a wobbling,
  half-morphed outline (bp-06); by 32 s it is full-bleed.
- **Why:** the brand mark is the window onto the work, so the work arrives *through* the B.

### 4.6 Featured work: the frame bleeds in, letters converge from the edges [code: BleedSlider L14–162; app CSS L860–875] [frames 33–36 s; bp-07]

- 5 slides [html]. Autoplay every 4 s, paused while the pointer is on the CTA (L19–29, L157–162). On mobile a
  Draggable swipe changes slides when it travels more than 25 px (L37–61).
- **In:** the slide gets a higher z-index. Its top and bottom halves (`.wfb_full-top`, `.wfb_full-bot`) clip from
  `inset(0 0 0 100%)` to `inset(0)` (1.2 s `slow-out`) while its images slide xPercent 20 → 0. At +.45 s the letters'
  `--x` is set to 0, and the CSS transition (.8 s slow-out) carries them in. Stamps rise (yPercent 25 → 0, stagger .1
  from the end) (L91–155).
- **Out:** the old slide's letters go back to alternating −21vw and +21vw (`gsap.utils.wrap`), and its images drift
  xPercent −25 (L71–90).
- The client-name ticker moves `yPercent: −index × 100` (1 s `slow-out`, L65–69).
- **Why:** each project arrives like a headline being set in type from the edges of the screen.

### 4.7 Work index: a reading line, one poster at a time [code: Work L8–108; app CSS L153–171; Webflow CSS `.blend-difference`, `.is-lighten`] [frames 36–43 s; bp-08]

- Every row starts `.faded`. Each row has a trigger at `top 48%`, a reading line just above the middle. Entering
  makes that row `.active`, fades all the others and raises its z-index (`zIndex++`), so **the newest poster always
  stacks on top** (L71–108).
- The active row's poster fades in. Its name has two extra copies, `.blend-difference` (`mix-blend-mode: difference`)
  and `.is-lighten` (`lighten`). Both are clipped to the centre column (`inset(0 37.5vw)`) and shown only when active,
  so **the name changes colour exactly where it crosses the poster** (app CSS L157–171).
- Rows drift xPercent ±5 alternately as they pass (scrubbed), and get order numbers 01, 02… (L50–65).
- Hovering the grid toggle previews mini posters. Flip switches list ↔ grid (1.2 s `power4.inOut`), and Escape returns
  to the list (Work L23–49; WorkView L106–146).
- **Why:** reading the client list becomes a spotlight. One name at a time gets its poster.

### 4.8 "Always making headlines": a drag slider [code: SmoothSlider L79–81] [frames 43–48 s; bp-09]

Smooothy with `infinite: false, snap: false, lerpFactor: .1`: free drag with a soft follow. The heading words spread
across the row [frame only].

### 4.9 Cities over a portrait, and the fling [code: Locations L10–138] [frames 48–54 s; bp-10]

- City names sit over a portrait. The background, a large B (`[data-location-b]`) and a blend layer
  (`[data-location-blend]`) move y −30vw → 30vw, scrubbed (L27–42). The curved outline crossing the portrait at 50 s
  fits the B layer [inference].
- Hovering a city fades the others (L57–64). Clicking one flies the cities in its row out ±180vw (1.2 s `slow-out`)
  and the other rows ±200vh with opacity 0 (.8 s `power3.inOut`, stagger .02). The chosen city Flips into the details
  panel (1 s, delay .4, `slow-out`) while its paragraphs rise from yPercent 110 (stagger .05) (L65–133). Escape closes
  it (L136–138).

### 4.10 The wordmark splits at the end [code: Footer L105–175] [frames 54–58 s; bp-11]

Scrubbed over `[data-footer="spacer"]` (top bottom → bottom bottom):

- the giant wordmark halves move apart (`.bpf_logo.is-left` xPercent 0 → −51 and `.is-right` 0 → +50, `power1.out`)
- the link blocks rise (yPercent 100 → 0, fading in)
- the B box slides y −2vw → −25.5vw, and the footer wrapper moves yPercent 0 → −50

**Why:** a bookend. The page opened with the name splitting around the work and closes with it splitting around the
links.

## 5. Engineering notes [code]

- **One RAF loop** drives Lenis and GSAP (`app.js` L6015–6020), so nothing ticks twice.
- **Modules per page.** Each module registers `resize` and `destroy` handlers (e.g. BScroll L332–334), and the hero
  parallax rebuilds itself on resize (`RebuildOnResize`).
- **The single scroll takeover is time-boxed.** Lenis stops for 1.2 s while `scrollTo` lands the anchor, then control
  returns, and it reverses cleanly (BScroll L513–527).
- **Video budget.** Only the current and next clips are loaded (HomeLoader L56–58, L233). Two copies of each clip play
  in the hero, which doubles decode work during the hero.
- **Mobile (< 480 px)** skips the mark takeover and the reading line. It gets mobile clips, row drift and a swipe slider.

## 6. What to learn (principles, not looks)

1. **The name is the stage.** The wordmark opens (loader), the mark becomes the window (takeover), and the wordmark
   splits again (footer). One device, used three times.
2. **Make the copy happen:** "disruption" pulls the headline apart.
3. **Hand-offs without cuts:** the last flipbook frame and the first video share one window, the outline becomes the
   mask, and each poster lands on the last.
4. **One landing for everything:** three custom curves, all with a long, soft tail. Scrubbed moves stay linear.
5. **One thing at a time:** a reading line in the index, one featured project, one city.
6. **Earn the one scroll takeover:** a single forced landing (1.2 s), at the single biggest moment, and it reverses.

Do not copy: their copy, B mark, wordmark, photography, video, fonts or code. Rebuild the principles with the client's
own mark and verbs.
