---
title: "Teardown: Elicyon (elicyon.com)"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Teardown: Elicyon (elicyon.com)

London luxury interior-design studio. Studied 2026-12-04.

## Evidence sources

- Our own screen recording (31 scene-aware frames), kept private.
- Shipped code fetched 2026-12-04 with `teardown_fetch.py --beautify` (Next.js pages router).
  Line numbers below are in the js-beautify 1.15.4 `-s 2` output that the tool writes to `pretty/`.
  - `pages/index-317a21aa7e251623.js` (37.5 KB): the homepage scenes
  - `pages/_app-1e764a756a8a827b.js` (357 KB): shared code plus bundled libraries
  - `4733-6e00e4981c07e63e.js`: the CTA component
- Page data: the `__NEXT_DATA__` JSON (Sanity CMS) in the HTML.
- Asset checks: PNG headers read from `cdn.sanity.io` (first 4 KB only).
- REA static analysis: session Evidence `ev_cd7c3286…2dbd`. It is partial, because the React framework chunk exhausted
  the analysis heap. The scenes below were read directly from the beautified chunks.
- Labels: **[code]**, **[data]** (`__NEXT_DATA__`), **[asset]** (file header), **[frame]** (recording),
  **[inference]** (our reading of intent).

## 1. Concept [inference, from the copy and the repeated devices]

Elicyon's own words are "Our STUDIO SCULPTS SPACES", "OBJECTS of DESIRE" and "REFINED VISION MEETS EXTRAORDINARY
EXECUTION". The site behaves like **a curator arranging and framing a room**:

- frames open (hero, CTA)
- letters are placed in a room between the furniture (projects)
- a sentence is chiselled down to its essence (statement)
- a picked object travels to its plinth (page transition)

Brand verbs performed on the page: *frame*, *place*, *sculpt (remove)*, *curate (select and move)*.

## 2. Stack [code]

- Next.js pages router with React and Sanity CMS. Images come from `cdn.sanity.io`, and Mux video is present.
- **Bundled, with no CDN URL:**
  - GSAP **3.13.0** (version string in `_app`), with ScrollTrigger, SplitText, Flip and CustomEase
  - Lenis (its classes `lenis-smooth`/`lenis-stopped` are in `_app`)
  - framer-motion (internals `framerAppearId` and `data-framer-portal-id`, plus the `data-motion-pop-id` hook)
- **No WebGL**: no `getContext("webgl")`, no GLSL and no three.js in any fetched chunk.
- **Fonts**: `--font-elicyon` (custom display, set uppercase) and `--font-antique-legacy`, both self-hosted through
  `next/font`.

## 3. Motion tokens [code]

```text
CustomEase: out-quart 0.165,0.84,0.44,1 | elicyon-ease (same curve) | in-out-quart 0.77,0,0.175,1
Most-used eases in site code: power2.out, none (scrubbed), in-out-quart, out-quart
Signature durations: 1.8 (intro) | 1.1 (Flip travel) | 1.2 (hero words) | 0.8 (statement moves) | 0.7 (CTA mat)
CSS hover transitions reuse in-out-quart as cubic-bezier(0.77,0,0.175,1)
```

One curve family (quart) is used everywhere. Scrubbed scenes use `ease:"none"`, so scroll position maps directly to
the pose.

## 4. Signature moves

### 4.1 The blue wall opens like a window [code: index L217, L299–383]

The recording starts after this intro. Frame 0 (0:00) shows only the settled hero, with the words "TIMELESS / TAILORED /
SPACES". Everything about the opening comes from code.

- Hero layers, back to front:
  - background photo (z-1, scale 1.2)
  - word 2 (z-2)
  - overlay image (z-3, scale 1.2)
  - words 1 and 3 (z-3)
  - a **brand-blue cover** (z-5)
  - the logo (z-100, scale 2, centred)
- Intro timeline (only on the homepage, and only if it hasn't run yet in this app session):
  1. Lenis is stopped (`C.stop()`), so the visitor can't scroll yet.
  2. After a 2s delay, a value `p` tweens 50 to 0 over **1.8s "in-out-quart"**. On every update the blue cover
     gets `clipPath = polygon(evenodd, <outer rect>, <inner rect at p%>)`. **A rectangular hole opens from the centre
     of the blue wall and grows to the edges.**
  3. At the same time the logo travels from centre at scale 2 to the header (top 16/32px, scale 1), and both photo
     layers settle from 1.2 to 1.
  4. 1.4s later the three words fade in and slide (xPercent ±20 to 0, stagger .1).
  5. On complete, Lenis starts again.
- On scroll, both photo layers drift `yPercent: 10` (scrubbed) as the hero leaves.
- **Why it works:** the first thing the studio does is *frame* a room for you, and the logo hands itself to the header.

### 4.2 Words placed inside the room [code + data + asset]

- Each hero variation has a `backgroundImage` (JPG) and an `overlayImage` with **identical pixel dimensions**
  (2440×3253) [data].
- The overlay PNGs carry a `tRNS` transparency chunk [asset]. They are **same-size transparent cut-outs of the
  foreground furniture**.
- Word 2 sits at z-2, *between* the photo and the cut-out. The furniture stands in front of the word, so the type
  reads as an object placed in the room.

### 4.3 Scattered letters assemble, the project lifts away [code: index L481–650] [frames 8–12, 0:09–0:15]

Frame 8 (0:09): "RESIDENTIAL" scattered over a bedroom. Frame 12 (0:15): "COMMERCIAL" assembled along the top edge.

- One full-screen stage holds three stacked `<article>`s (z 3/2/1): Residential, Development, Commercial.
- **Pin and scrub:** the stage is pinned for 3× its height (`pin:true, scrub:true, invalidateOnRefresh`).
- **Letter layout:** each title is split into letter spans at `11vw` (9.3vw for the long word). Letter positions follow
  a 3-beat pattern on desktop:
  - 1st of each three: top row
  - 2nd: `translateY(calc((100vh - 11vw) - 32px))`, the bottom edge
  - 3rd: `translateY(calc((50vh - 5.5vw) - 32px))`, the middle

  The word starts as a zig-zag constellation across the photo.
- **Timeline, repeated per project:**
  1. letters to `y:"0%"` (ease none), so they gather into one line at the top
  2. project info fades in (`power2.out`, overlapping by 40%)
  3. the whole article clips `inset(0% 0% 100% 0%)`, wiping upward to reveal the next project already waiting beneath
- **Depth sandwich:** behind-image z-1, letters z-3, overlay cut-out **z-10**. The letters travel *behind* the
  furniture.
- `onUpdate` maps progress thirds to the active-project index for the UI (debounced 100 ms).
- **Why:** letters become objects being arranged in a room. The cut-out makes it physical.

### 4.4 The sentence that sculpts itself [code + data: index L679–870] [frames 2–7, 0:01–0:08]

OCR at 0:04 already reads "STUDIO / SPACES that reflect / FORGING a…", which means words are mid-fade.

- Statement (CMS):
  "Our / STUDIO SCULPTS / SPACES that reflect / your vision, FORGING a / NEW LUXURY through CRAFT / VISION and
  unrivalled / GLOBAL EXPERTISE."
- Seven lines start indented at x = [53, 20, 0, 30, 65, 132, 211] px.
- **Pin:** for 2.8× the viewport height (2.2× on tablet, 0.8× on mobile).
- **Sculpting:** the words `["Our","STUDIO","SCULPTS","SPACES","that","reflect","your","vision"]` (L706) get class
  `fade-word` and fade out with `stagger {amount: 1, from: "random"}`. **The clause that says "our studio sculpts
  spaces" is chiselled away in random order.**
- The surviving words re-compose: lines move to new x/y (0, 0, -50, -450/+55, 161, -152, 429/-55), `0.8s power2.out`.
  What remains is "FORGING a NEW LUXURY through CRAFT, VISION and unrivalled GLOBAL EXPERTISE."
- Mobile skips the animation and shows only this post-sculpt text (`mobileStatement` in the CMS).
- Five small photos parallax past at different rates (yPercent -150% to -440% by breakpoint).
- Mixed case is the emphasis system. Uppercase words are the brand nouns, and no bold is used.
- **Why:** the text performs its own verb. It is the strongest idea on the site.

### 4.5 Passe-partout CTA [code: 4733 L68–119; data; asset] [frames 24–26, 0:33–0:36]

- Background: the CMS image "LAT", a **2250×2520 RGBA PNG** [asset], photographed hammered-bronze bowls [frame]. It
  is inside a parallax wrapper at `speed: 1.4`.
- **It is not a shader.** An earlier note in this library said WebGL. That was wrong, and the code has no WebGL.
- The "card" is a **hollow mat board**: an absolutely positioned box with a thick cream border
  (`border-y-[148px] border-x-[115px]` on desktop) and an empty centre. The "inner picture" is the parallaxing
  background seen through the hole.
- Hovering "LET'S BEGIN" thins the border to 132/103px over 0.7s `cubic-bezier(0.77,0,0.175,1)`. **The mat opens a
  little, inviting you in.** The link's invisible hit area (`after:` padding 220×195px) covers the whole window.
- The button underline scales to 0 on hover (300 ms).
- **Why:** a gallery framing device. It rhymes with the hero's opening frame, so the page starts and ends with a
  frame.

### 4.6 Curated page transition (Flip) [code: _app L6330–6425]

- The clicked project image is captured with `Flip.getState`, then re-parented into a **centre target**. The page
  content fades out (0.3s), and `Flip.from` runs (1.1s, absolute, in-out-quart).
- It is then re-parented into the next page's hero slot (`data-transition="project-flip"`) and Flip runs again
  (1.1s).
- **The picked object walks to the centre, pauses as if on a plinth, then becomes the next page.** Insights use the
  same pattern (`insight-flip`).

### 4.7 Menu [code: _app ≈L9040–9060]

Curtain menu: clip inset with `power4.inOut`, nav items stagger 0.08.

## 5. Engineering notes [code]

- Everything is wrapped in `gsap.context()` and reverted on unmount (React-safe).
- `ScrollTrigger.refresh()` runs only when the width changes by more than 50px without crossing the 768px breakpoint.
  This avoids refresh storms on mobile URL-bar resizes.
- The first timeline build waits 100ms (`setTimeout`) so images and layout settle before measuring.
- Hero intro state lives in React context (`introRun`), so returning to the homepage inside the app skips the intro.

## 6. What to learn (principles, not looks)

1. Make the text **do what it says**: "sculpts", so remove words.
2. One device, used at the start and the end: the **frame** (evenodd hole, mat board).
3. **Same-size transparent cut-outs** let type live inside photographs. Cheap and convincing, with no 3D.
4. One easing family (quart), plus `ease:"none"` for anything scrubbed.
5. The transition is a **story beat** (pick, present on a plinth, enter), not a fade.

Do not copy: their copy, fonts, photography, cut-outs or layout. Rebuild the principles with the client's own verbs.
