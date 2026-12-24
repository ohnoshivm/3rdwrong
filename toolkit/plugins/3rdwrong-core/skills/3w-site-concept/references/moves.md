---
title: "Move library v2 (evidence-checked)"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Move library v2 (evidence-checked)

Every card was checked against the shipped code, the recording, or both. Details and line numbers are in
`teardowns/era-residence.md`, `teardowns/elicyon.md` and `teardowns/bulletproof.md`. Codes such as `era-02` name stills from our
private study recordings. They are not published, because the pictures belong to the studios.
Evidence labels:

- **[code]**: read in shipped JS/CSS
- **[data]**: CMS JSON
- **[asset]**: file header
- **[frame]**: seen in the recording only

**How to use this file.** A card is a *mechanism with a reason*, never a look to copy. Use it in four steps:

1. Find the brand verb in `verb-shape-library.md` first.
2. Pick a card only if its *why* matches that verb.
3. Mutate it with the card's "Transform" line or with `thinking-toolkit.md`.
4. Build it from the matching `lab/` recipe.

If the reason doesn't fit, the move is decoration. Leave it out.

Card format: **What you see**, **Mechanism** (verified), **Why it works**, **Transform** (ways to make it yours),
**Cost/risks**, **Lab recipe**.

v1 of this file had two errors that are now fixed:

- It said Elicyon's CTA was a WebGL liquid shader. It is a photograph seen through a CSS-border mat (card 15).
- It said ERA's arch was a circle clip-path wipe. It is a section with a fully rounded top scrolling over a sticky
  hero (card 1).

---

## ERA Residence: "a Mediterranean summer you walk into"

### 1. The arch rises (era-02, era-03) [code + frame]

**What you see:** a giant pale arch climbs over the full-bleed hero photo and becomes the next section.
**Mechanism:**

- The section has `border-top-left/right-radius: 50rem` (class `.section.arch`).
- A negative top margin pulls it over a sticky hero, so normal scrolling does the "animation". No clip-path is needed.

**Why:** arches are the building's architecture, so the site moves in the building's shapes.
**Transform:** use the client's own signature outline (a bottle shoulder, a lens circle, a gable roof) as the
section's top edge. Use `clip-path: path()` when border-radius can't draw it.
**Cost:** almost free. Keep the sticky layer in place, without transforms, so mobile doesn't jank.
**Lab:** `shape-section-rise`.

### 2. Ring of words that spread (era-02) [code + frame]

**What you see:** "THREE REASONS TO CHOOSE ERA" set around the arch. The words drift apart along the curve as you
scroll.
**Mechanism:**

- `<svg viewBox="0 0 1600 …">` holds a circle path (r=676) and `<textPath startOffset="25%">`.
- `gsap.to(text, {wordSpacing: "10rem", ease: "none", scrollTrigger: {scrub: true}})`.
- A separate small circle (r=160) is used on mobile.

**Why:** the reasons literally open out like an embrace. The curve repeats card 1's arch.
**Transform:**

- tween `letterSpacing` to make a name breathe
- tween `startOffset` so the words orbit (a clock or tide brand)
- shrink the radius as the section ends so the words gather
**Cost:** a single SVG text node, very cheap. SVG text is accessible if it is real text; keep a visually hidden
`<h2>` if it is not.
**Lab:** `ring-text`.

### 3. Dive into the picture [code + frame]

**What you see:** the hero photo zooms toward one point as you scroll, as if you step into the pool.
**Mechanism:** a scrubbed `scale: 1 → 2` with `transformOrigin: "50% 75%"` and ease "In" (accelerating). It is reused
on the amenities cards.
**Why:** "enter / arrive". Reusing it turns a trick into a verb the site speaks.
**Transform:** choose the origin on the meaningful pixel (a door, a lens, a product's logo). Pair it with a sound or a
colour change at full zoom.
**Cost:** scale a pre-sized image, never `width`. Cap the scale so it doesn't pixelate (ship a 2× source).
**Lab:** `dive`.

### 4. Fly through the window (era-05) [code + frame]

**What you see:** a wall with two window openings. The openings grow, the wall rushes past, and you land on
"ARCHITECTURE".
**Mechanism:**

- Two sticky wall halves are each clipped by **one polygon with a rectangular hole**. The vertex order traces the
  outer edge, then the hole.
- Scrub: the hole edges move from 36% to 18.5%, the wall scales to 1.84 (InOut), flower cut-outs push out at ±50%,
  and the next section scales 0.75→1.
- `data-fit-text` sizes the word to fill its container exactly.

**Why:** you are literally entering the building. It is the most "spatial" beat on the page.
**Transform:**

- a keyhole (heritage, security)
- a camera aperture (photo, optics)
- a mouth opening (food)
- a book spread (publishing)

Choose the hole shape from the brand.
**Cost:** clip-path polygon animation is cheap. Keep the vertex count identical between keyframes so it
interpolates. Desktop only (≥992px) on ERA.
**Lab:** `frame-open` (evenodd variant) plus `dive`.

### 5. Living ornament: alpha-video plants (era-04) [code + frame]

**What you see:** bougainvillea branches in the corners that gently sway, over both images and paper.
**Mechanism:**

- Seven `<video muted playsinline loop>` cut-outs, each with an AVIF poster.
- Sources: `.webm` (VP9 alpha) plus `.mov` (HEVC alpha, for Safari).
- `data-parallax="ctn-up|ctn-down"` drifts them yPercent ±10. They pause when off-screen.

**Why:** the brand's real plant is the ornament. The page feels like a place, not a template.
**Transform:** steam from a cup (café), smoke (whisky), drifting fabric (fashion), slow ink (studio). It has to be a
*material the brand actually has*.
**Cost:**

- each loop is a real download, so keep them short, small and few
- always use posters
- pause off-screen
- with `prefers-reduced-motion`, show the poster instead
**Lab:** `alpha-video-ornament`.

### 6. Title lines drift against each other in a horizontal chapter (era-04) [code + frame]

**What you see:** "NEW GOLDEN MILE" lines slide in opposite directions while the chapter scrolls sideways.
**Mechanism:**

- The section is as tall as the track's `scrollWidth`. Track `x` is scrubbed with ease "horScroll".
- Lines move `xPercent` from wrap([-5,25,-15]) to wrap([5,-25,25]).
- The inner map wipes in with `containerAnimation`.

**Why:** a coastline seen from a moving car: travel, location.
**Transform:** lines move at speeds that encode data (distance, price, years).
**Cost:** horizontal sections break keyboard and touch expectations. Give them vertical fallbacks on mobile (ERA does).
**Lab:** `opposing-lines`.

### 7. Letters turn in like pages; the script accent tilts up (era-06, era-03) [code + frame]

**What you see:** display letters rotate into view one by one. The brush-script words ("Live in") swing up from below.
**Mechanism:** this is the reveal grammar.

- `h` type: chars go from `opacity 0, yPercent 50, rotateY 90` to rest, stagger .05, ease "Out", 1.2s.
- `a` type (script): chars go from `rotateX 90, x 10rem`, origin bottom, to rest.
- Hide states mirror these and are reused by page transitions.

**Why:** a vintage poster being hung, or a sign flipping. Two type voices get two distinct entrances.
**Transform:** derive the axis from the brand's motion. Hinge (doors, packaging) → rotateY. Rise (sun, bread) →
yPercent. Unroll (textiles) → clip.
**Cost:** SplitText with `mask:"lines"` for paragraphs. Keep the stagger under 0.06/char or long words drag.
**Lab:** `reveal-grammar`.

### 8. Postcard footer [code + frame]

**What you see:** the last full-bleed photo shrinks into a framed card at the top of a plum footer, with the phone
number set huge.
**Mechanism:** `clip-path: inset(0%)` → `inset(8% 22% 8% 22%)` (mobile `4% 32%`), scrubbed. Footer content scales
0.75→1.
**Why:** the visit ends with a souvenir. The page "prints" itself as a postcard.
**Transform:** a ticket stub (events), a receipt (restaurant), a polaroid (family business), a stamp (craft).
**Lab:** `inset-postcard`.

### 9. Interactive tagline (era-01) [code + frame]

**What you see:** "A place [by day | by night] to return to". The middle words are tabs that crossfade the hero
between day and night photos.
**Mechanism:** tab buttons inside the sentence trigger a 0.8s InOut crossfade (`initTabsHero`).
**Why:** the claim "a place to return to" becomes something you do: you return at night.
**Transform:** let the variable word in the tagline be the control (season, material, size, mood).
**Cost:** tabs need real buttons with `aria-pressed`/`aria-selected`. Never hide meaning only in hover.
**Lab:** `sentence-toggle`.

### 10. Small life that never stops [code + frame]

- **Badge:** the logo rotates at 30°/s, speeds up with scroll velocity (30+10×|v|) and reverses with scroll
  direction.
- **Rail:** a progress rail with a 00–100 counter and a draggable thumb.
- **Soft snap:** 40ms after scroll stops, the page glides to the section that is more than 50% visible.
- **Header:** header colours swap per `[data-bg]` section.

**Why:** the page responds like a living object, even between set-pieces.
**Cost:**

- soft snap can fight users, so desktop only and only for big sections
- respect reduced motion
**Lab:** `velocity-badge`, `soft-snap`, `progress-rail`.

---

## Elicyon: "a curator framing and arranging a room"

### 11. A window opens in the brand wall [code]

The recording starts after this intro.
**What you see:** a solid brand-blue screen. A rectangular hole opens from the centre to the edges and reveals the
room, while the oversized logo travels into the header.
**Mechanism:**

- The blue cover has `clipPath = polygon(evenodd, outer rect, inner rect at p%)`, with p tweened from 50 to 0 over
  1.8s "in-out-quart".
- Lenis is stopped during the intro and restarted on complete.
- Photo layers settle from 1.2 to 1. Hero words stagger in 1.4s later.
- It runs only on the first homepage view of the session.

**Why:** the studio's first act is to frame a room for you.
**Transform:** open the hole in a meaningful shape and place:

- a door shape (architects)
- a lens circle (opticians)
- a page (publishers)
- off-centre on the product
**Cost:** never lock scroll for more than about 3.5s. Skip on repeat views. With `prefers-reduced-motion`, show the
end state.
**Lab:** `frame-open`.

### 12. Type inside the photo: the cut-out sandwich (eli-01, eli-02) [code + data + asset]

**What you see:** big letters stand *behind* the sofa and in front of the wall.
**Mechanism:**

- Each photo has an `overlayImage` with identical pixel dimensions (2440×3253, 2880×2057…) [data].
- That overlay is a PNG with a transparency chunk [asset]: a same-size cut-out of the foreground furniture.
- Stack order: photo z-1, type z-3, cut-out z-10.

**Why:** the words become objects arranged in the room, which is what an interior designer does.
**Transform:**

- a product in front of its own name
- a skyline in front of the city name
- a hand in front of the brand word

Make the cut-out with background removal (generated or edited), at exactly the photo's size.
**Cost:**

- one extra image per scene; export it as a palette PNG or WebP with alpha, and keep it lazy-loaded
- **keep the photo and its cut-out registered.** Move them together with identical values ([Eli] scales and drifts
  both photo layers identically). Only the type travels at its own rate.

**Lab:** `depth-sandwich`.

### 13. Zig-zag letters assemble, then the project wipes up (eli-01, eli-02, eli-06) [code + frame]

**What you see:** "RESIDENTIAL" starts as letters scattered over three heights of the room. Scrolling gathers them into
one line at the top. The project then lifts away from the bottom edge up, revealing the next one.
**Mechanism:**

- One pinned stage, 3× its height, scrubbed.
- Letter spans at 11vw. Every 2nd letter of each trio starts at the bottom edge, every 3rd at the middle
  (`translateY(calc(...))`).
- The timeline per project:
  1. `y: "0%"`
  2. the info fades in
  3. the article clips `inset(0 0 100% 0)`
- The next article is already stacked underneath (z 3/2/1) and never moves.
- Letters at z-3 sit under the cut-out at z-10.

**Why:** arranging pieces in a space. The wipe works like turning a heavy page.
**Transform:**

- scatter by data (each letter at a store's latitude)
- by musical pitch
- by a grid the brand owns

The final line is the brand's order.
**Cost:** scrubbed transforms on fewer than 20 spans is cheap. Don't scatter so far that the word is unreadable at
rest positions.
**Lab:** `scatter-assemble` plus `stack-wipe`.

### 14. The sentence that sculpts itself (eli-03) [code + data + frame]

**What you see:** "Our STUDIO SCULPTS SPACES that reflect your vision, FORGING a NEW LUXURY…". As you scroll, the
first clause crumbles away word by word in random order. The remaining words slide into a new composition.
**Mechanism:**

- The CMS text is split into 7 lines with indents [53,20,0,30,65,132,211]px. It is pinned for 2.8× the viewport.
- The words `Our STUDIO SCULPTS SPACES that reflect your vision` get `.fade-word` and fade out with
  `stagger {amount: 1, from: "random"}`.
- The surviving lines move to new x/y (0.8s power2.out).
- Mobile shows only the final text.

**Why:** **the text performs its own verb.** "Sculpts" removes material, so the sentence loses material. It is the
strongest idea on either site.
**Transform:** this is a pattern generator.

- "We simplify" → words disappear.
- "We connect" → words link up.
- "We grow" → words branch.
- "We translate" → words swap language.
- "We sharpen" → letters lose their blur.

Run the copy's main verb through `verb-shape-library.md`.
**Cost:** the copy must be written *for* the animation. Involve whoever writes the words.
**Lab:** `verb-sentence`.

### 15. Passe-partout CTA (eli-05) [code + data + asset + frame]

**What you see:** a cream card with a bronze picture in its centre, "LET'S BEGIN". Hovering makes the card's frame
thinner, so the picture grows.
**Mechanism:**

- It is not a card. It is a hollow box with a thick cream CSS border (148/115px), and the "picture" is the page
  background seen through the hole.
- That background is a 2250×2520 RGBA PNG of hammered bronze in a parallax wrapper (speed 1.4).
- On hover the border shrinks to 132/103px over 0.7s `cubic-bezier(.77,0,.175,1)`.
- The link's hit area covers the whole window.
- **No WebGL.**

**Why:** gallery framing again: the site starts (card 11) and ends with a frame.
**Transform:** let the frame be the brand's object:

- a window frame (glazing)
- a screen bezel (software)
- a plate rim (restaurant)
- a mount around a print (photography)
**Cost:**
- Borders animate layout. That is fine for one element. Use `clip-path: inset()` on an overlay when you need it
  everywhere.
- Elicyon's in-out curve starts slowly, so the hover shows almost nothing in its first 150ms. Keep the mat as a
  second, slow layer on the `out` curve, over a first layer that responds within 150ms (motion-system §2). The lab
  does this.

**Lab:** `passe-partout`.

### 16. Flip to the plinth: a curated page transition [code]

**What you see:** the clicked project image glides to the middle of the screen, rests, then grows into the next
page's hero.
**Mechanism:**

1. `Flip.getState(img)` → re-parent into the centre target → content fades out (0.3s) → `Flip.from` (1.1s, absolute,
   in-out-quart).
2. `getState` again → re-parent into the next page's `[data-transition="project-flip"]` slot → `Flip.from` (1.1s).

**Why:** the curator picks an object, presents it, then you enter it.
**Transform:** the transition should tell a two-beat micro-story that uses the brand's verb (pick → present, open →
enter, fold → send).
**Cost:** keep the total under about 2.4s and make it skippable. With reduced motion, crossfade.
**Lab:** `flip-plinth` (needs GSAP Flip; the lab simulates it with FLIP math).

### 17. Gallery carousel with a framed centre (eli-04) [frame only]

**What you see:** "OBJECTS of DESIRE". The centred object gets a frame and a caption, like a lit plinth.
**Mechanism:** not traced in code. Treat it as a visual reference only.
**Why:** a spotlight or plinth, which matches the curation verb.

---

## Bulletproof: "a brand that breaks open its own name to let the work out"

### 18. The name splits around a window that steps open (bp-01, bp-02) [code + frame]

**What you see:** a dark screen. The wordmark breaks into two halves that sit at opposite corners of a small window. The
window grows in four uneven steps while images flicker inside, faster and faster. Then it opens into the full-bleed
reel and the halves fly off diagonally.
**Mechanism:**

- The two name halves are pinned to the window's top-left and bottom-right corners
  (`translate(-100%,-50%)` and `translate(100%,45%)`). Animating only the window's width and height carries them apart.
- Four .7s steps, and the aspect ratio changes at every step.
- The images are stacked inside, and a timeline `set`s each to opacity 1 at shrinking gaps (.35s down to .1s).
- The reel is pre-clipped to the final window rectangle. On the last flipbook frame it shows, then its `clip-path`
  inset opens to 0 (1.3s). The headline words slide out of their masks, and the halves exit at ±400%.
- It runs on the first visit only (a cookie), with a short version afterwards. Scroll is locked while it runs.

**Why:** "break open". The brand's own name opens to let the work out, and the window becomes the hero without a cut.
**Transform:**

- split the client's name where the split means something (a compound name, two words, a founder pair)
- let the window's aspect walk through the formats the client makes (9:16 reel, 1:1 post, 16:9 film)
- swap the flipbook for one product turning, or a palette sequence

**Cost:** time-based and once per visit. Keep the whole thing under about 5s and skippable with any key or click. The
flipbook images must be tiny (about 300 KB in total). Reduced motion shows the end state.
**Lab:** `stepped-window-flipbook`.

### 19. The headline is lit by the footage (bp-03) [code + inference + frame]

**What you see:** a big headline over a moving reel. The letters take on the film's tones and stay readable as the film
changes.
**Mechanism:**

- Base layer: the reel and the headline, normal blend.
- Top layer: a black background, a white headline copy at opacity .4–.7, and a synced copy of the reel set to
  `mix-blend-mode: multiply`. The whole layer has `filter: hue-rotate(180deg) invert()` and `mix-blend-mode: multiply`.
- Net effect [inference]: each letter becomes text colour × (1 − α·footage), a soft negative of the film. Letters darken
  over bright frames and stay light over dark ones. Outside the letters nothing changes, because inverted black is
  white and multiplying by white does nothing.
- The one-layer cousin is white text with `mix-blend-mode: difference`. It also keeps contrast, but it inverts the hue
  and has no strength control.

**Why:** the type is printed in the work's light. It belongs to the footage instead of sitting on top of it.
**Transform:** use α per word as emphasis (the key word at .4 stays solid, the rest at .7 ghost). Use `exclusion` for
a softer cousin. Run it over a product film instead of a reel.
**Cost:** two copies of the reel double the video decoding and can drift out of sync. Either draw the second copy from
one video (canvas) or ship the one-layer `difference` version. Check the look in a real browser, because Lightpanda
does not render blend modes.
**Lab:** `footage-lit-type`.

### 20. The headline pulls apart on scroll (bp-03) [code + frame]

**What you see:** as you scroll away, the hero's words drift sideways by different amounts and the sentence comes apart.
**Mechanism:** one scrubbed, linear timeline from the hero's top to the next section. The hero moves `y: 40vh`
(parallax) and the words move between −8vw and +25vw. Each word sits in its own `overflow: hidden` mask at a fixed
left offset.
**Why:** "disruption", performed. The line breaks apart as you leave it.
**Transform:** pull apart only the verb. For a "together" brand, make the words converge instead. Give the biggest drift
to the most disruptive word.
**Cost:** transforms only, so it is cheap. Rebuild on resize, because the offsets are in vw.
**Lab:** `opposing-lines` (the same mechanism, set per word).

### 21. The mark draws itself, then becomes the window (bp-05, bp-06) [code + frame]

**What you see:** after the hero, a large outline of the logo mark draws itself on a pale page. The scroll lands, and
the photo inside the mark grows until the mark's outline has become the whole screen.
**Mechanism:**

- Draw: `strokeDashoffset` goes from the path length to 0 (1s `power2.inOut`), and an inner detail line follows .25s
  later. Scrolling back reverses it.
- Takeover: at a threshold, Lenis stops and smooth-scrolls to an anchor (1.2s). A timeline morphs the SVG mask path
  from the mark to a full-screen rectangle (MorphSVG, rotational, .9s). Meanwhile the work container grows from
  35vw × 47vw to the viewport, and the title letters are released.
- Scrolling back plays the reverse.

**Why:** the brand mark is literally the window onto the work.
**Transform:**

- use the client's mark, or one letter of it. Any closed outline works.
- resample both outlines to the same number of points and interpolate (no plugin needed), or use MorphSVG
- land it with a sticky stage instead of a forced scroll

**Cost:** desktop-only on the reference. A forced scroll is scroll-jacking: use it once at most, time-box it, and make
it reversible. Reduced motion shows the end state. Lightpanda may not implement SVG geometry (`getPointAtLength`), so
check the morph in a real browser.
**Lab:** `mark-mask-takeover`.

### 22. The frame bleeds in from the right, letters converge (bp-07) [code + frame]

**What you see:** each featured project slides in as two halves wiping from the right, while the title's letters fly
in from both screen edges and meet.
**Mechanism:**

- The top and bottom halves clip from `inset(0 0 0 100%)` to `inset(0)` (1.2s slow-out), with their images moving
  xPercent 20 → 0.
- The letters are held at alternating ±21vw by a CSS variable and released with `--x: 0`; a CSS transition does the
  travel (.8s). Outgoing letters go back out.
- Slides autoplay every 4s and pause while the pointer is on the CTA.

**Why:** each project arrives like a headline being set in type.
**Transform:** converge on the project name for a "bring together" brand. Split the slide on the client's own grid
(thirds, a horizon line).
**Cost:** cheap (clip-path and transforms). Autoplay needs a pause control (WCAG 2.2.2) and must stop for reduced
motion.
**Lab:** `scatter-assemble` (letters gathering; convergence from the edges is a variant).

### 23. Reading-line index with a poster stack (bp-08) [code + frame]

**What you see:** a long list of client names in big type. As each name crosses a line near the middle of the screen,
it turns solid, everything else fades, and its poster appears on top of the last one. The name changes colour where it
crosses the poster.
**Mechanism:**

- Each row has its own ScrollTrigger at `top 48%`. Entering makes the row `.active` and raises its z-index; every other
  row gets `.faded`.
- The poster lives inside the row and is shown by class. The newest poster stacks on top because its row has the
  highest z-index.
- The name has extra copies with `mix-blend-mode: difference` and `lighten`. They are clipped to the poster's column
  and shown only when the row is active.
- Rows drift ±5% alternately (scrubbed).

**Why:** reading becomes a spotlight. The list stays a list, but one client at a time gets the stage.
**Transform:** draw the reading line as a real hairline, use short loops as posters, or let the order number count up.
**Cost:** cheap. Make each row a link and activate it on focus too, so keyboard users get the same spotlight. Faded rows
must still meet contrast when focused.
**Lab:** `reading-line-index`.

### 24. The wordmark splits at the end (bp-11) [code + frame]

**What you see:** at the bottom of the page, the footer's giant wordmark slides apart in two halves and uncovers the
links.
**Mechanism:** a timeline scrubbed over a spacer moves the left half to xPercent −51 and the right half to +50
(`power1.out`). The link blocks rise and fade in.
**Why:** a bookend for the loader's split. The page opens and closes on the same gesture.
**Transform:** split at the same point as the loader, or split vertically for a stacked name.
**Cost:** cheap. Keep the links before the wordmark in DOM order, so they are reachable without the animation.
**Lab:** `opposing-lines`.

### 25. Cities fling out, the chosen one flies into its panel (bp-10) [code + frame]

**What you see:** city names over a portrait. Hovering one dims the others. Clicking one flings the cities in its row
sideways off screen and the other rows up and down, and the chosen name travels into a details panel.
**Mechanism:** row-mates move x ±180vw (1.2s slow-out). Other rows move y ±200vh and fade to 0 (.8s `power3.inOut`,
stagger .02). The chosen title Flips into the panel (1s, delay .4), and its paragraphs rise out of masks. Escape
closes it.
**Why:** choosing one clears the room.
**Transform:** use it for any short list of places, people or services, such as the time zones a remote studio covers.
**Cost:** Flip re-parents the node, so put it back on close and return focus.
**Lab:** `flip-plinth`.

---

## Patterns shared by all three sites

Each pattern is backed by the cards above.

1. **The brand's verbs are performed, not illustrated.**
   - ERA: return (day/night toggle), open (windows), dive, bloom.
   - Elicyon: frame, place, sculpt, curate.
   - Bulletproof: break open, disrupt (pull apart), reveal through the mark, spotlight.
2. **One signature device recurs 2–4 times.**
   - ERA: arch, ring, window, postcard. All are frames from the building's shapes.
   - Elicyon: frame opening, mat board, and the cut-out sandwich twice.
   - Bulletproof: the name and mark. The loader splits it, the mark becomes the window, and the footer splits it again.
3. **A small motion vocabulary.**
   - ERA: 3 durations and 7 named curves.
   - Elicyon: one quart family.
   - Bulletproof: three custom curves that share one long, soft landing.
   - All three: scrubbed scenes use `ease:"none"`, and triggered reveals use expressive curves.
4. **Type lives inside the scene:** words on the arch, flowers over type, letters behind furniture, a headline lit by
   the reel.
5. **Real material from the brand as ornament:** alpha-video bougainvillea, bronze still life, furniture cut-outs, the
   agency's own campaign films. None of the three homepages uses WebGL.
6. **One orchestrated intro, then the visitor is in control.** Elicyon locks scroll for the intro only. Bulletproof
   locks it for the first-visit loader (a 2-day cookie) and once more for the 1.2s mark takeover. All three skip work on
   repeat views and small screens.
7. **Heavy scenes are desktop-only.** Mobile gets the end state (ERA gates at 992px, Elicyon at 768px and ships
   `mobileStatement`, Bulletproof at 480px).
8. **Restraint between set-pieces** [inference]: ordinary sections use only the reveal grammar, so the 3–4 big scenes
   land.
