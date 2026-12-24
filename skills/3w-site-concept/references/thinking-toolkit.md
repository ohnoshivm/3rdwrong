---
title: "Thinking toolkit: how the ideas are actually made"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Thinking toolkit: how the ideas are actually made

This file reverse-engineers the *thinking* behind the ERA Residence, Elicyon and Bulletproof sites, not just their
code, and turns it into steps an agent can repeat. Every claim about the three sites is backed in `teardowns/`.

## 0. The one-sentence theory

> **A memorable site makes the website's own parts (its words, images, scroll, cursor, transitions, footer) perform
> the brand's verbs, using the brand's real materials and shapes.**

Every celebrated moment on all three sites fits this. Read each row as *verb × surface = idea*:

| Moment | Brand verb | Website surface it lands on | Brand material or shape used |
| --- | --- | --- | --- |
| The sentence that sculpts itself (Elicyon) | sculpt (remove material) | the headline copy | their own manifesto sentence |
| Words behind the sofa (Elicyon) | place, arrange | typography plus photography | same-size cut-outs of their furniture |
| Blue wall opens into a room (Elicyon) | frame, reveal | the intro/loader | brand blue, a picture-frame hole |
| Passe-partout CTA (Elicyon) | frame, present | the call to action | gallery mat board, bronze still life |
| Pick → plinth → enter (Elicyon) | curate | page transition | the project photo itself |
| Fly through the window (ERA) | enter | section transition | the building's windows |
| Arch rises, words around it (ERA) | embrace, return | section edge plus heading | the building's arches |
| Living bougainvillea (ERA) | bloom | ornament | the real plant, as alpha video |
| "By day / by night" (ERA) | return (to a place) | the tagline | day and night photos of the site |
| Postcard footer (ERA) | remember (a holiday) | the footer | the last photo, framed as a souvenir |
| The name splits around a window, the work flickering inside (Bulletproof) | break open | the loader | the agency's wordmark and its own campaign frames |
| The headline lit by the reel behind it (Bulletproof) | reveal the work through the words | the hero headline | its own campaign films |
| "Disruption" pulls the headline apart (Bulletproof) | disrupt | the headline copy, scrubbed | its own tagline |
| The B draws itself, then becomes the window (Bulletproof) | reveal through the mark | the biggest section transition | the outline of its B mark |
| One project lit at a reading line (Bulletproof) | spotlight, one at a time | the work index | a line across the middle of the screen |
| The wordmark splits again in the footer (Bulletproof) | break open (a bookend) | the footer | the wordmark |

Not one of these is "a cool effect looking for a home". Each was found by crossing a verb with a surface. That
crossing is the method in §2.

## 0.5 How the three studios think: eight habits to ask of any brand

These habits are inferred from what all three sites do. Numbers in brackets are `moves.md` cards, and the teardowns
hold the code. Ask every question of your own brand. By this table the references show 7 or 8 habits each, so a
concept that shows fewer than 6 is not yet at their level.

| # | Habit | Evidence | Ask of your brand |
| --- | --- | --- | --- |
| 1 | Start from a sentence the brand already says | ERA: "A place to return to" · Elicyon: "Our STUDIO SCULPTS SPACES" · Bulletproof: "Create desire through disruption" | Which of their own sentences holds a verb the page can perform? |
| 2 | The brand's identity is the material | ERA: the building's arches, windows and plants (1, 4, 5) · Elicyon: its rooms, frames and furniture cut-outs (11, 12) · Bulletproof: its name, its B mark and its films (18, 21) | What do they own: a place, an object, or only a name, a mark and their work? Build from that. |
| 3 | The copy does what it says | ERA: the tagline toggles "by day / by night" (9) · Elicyon: "sculpts" removes words (14) · Bulletproof: "disruption" pulls the headline apart (20) | Which word in the headline can the headline itself do? |
| 4 | Look at the real thing through a frame | ERA: arches and windows (1, 4) · Elicyon: the hole in the blue wall, the mat CTA (11, 15) · Bulletproof: the stepped window, the B window (18, 21) | Which opening of theirs could the work be seen through? |
| 5 | Hand off, never cut | ERA: you fly through the window (4) · Elicyon: the picked photo walks to a plinth and becomes the next page (16) · Bulletproof: the last flipbook frame becomes the video, the outline becomes the mask (18, 21) | Which one object carries the visitor from scene to scene? |
| 6 | The end answers the start | ERA: the visit ends as a holiday does, with a postcard (8) · Elicyon: a frame opens the page and a mat frames the CTA (11, 15) · Bulletproof: the name splits in the loader and again in the footer (18, 24) | How does the last screen answer the first? |
| 7 | One thing at a time | ERA: not observed · Elicyon: one project holds the pinned stage until it wipes away (13) · Bulletproof: a reading line, one featured project, one city (22, 23, 25) | What is the single thing in focus on each screen? |
| 8 | Cheap mechanism, real material | ERA: CSS arches, alpha-video flowers (1, 5) · Elicyon: a CSS border mat over a PNG, same-size cut-outs (12, 15) · Bulletproof: blend modes over its own films, `clip-path` (19, 21) | What is the cheapest mechanism that makes the verb visible, using something real? |

**A brand with no building or product** (a studio, agency, service or software) is Bulletproof's case. Its name, mark,
tagline and work are the materials, so treat the identity as a surface: the wordmark opens, the mark becomes the
window, the tagline is lit by the work (`teardowns/bulletproof.md` §6.1).

---

## 1. Mine the physical truth (input quality decides output quality)

Models are fluent in adjectives ("luxury", "modern", "seamless"). Adjectives produce generic sites, because every
brand claims the same ones. Ban them at this stage and collect **concrete, sensory, checkable facts** under ten
headings:

| Heading | Question | ERA answers [from their copy] | Elicyon answers |
| --- | --- | --- | --- |
| Verbs | What does the brand *do*, physically? | return, live, open, arrive | sculpt, forge, curate, place, frame |
| Materials | What is it made of or with? | whitewash, stone, water, bougainvillea | bronze, wood, fabric, plaster |
| Shapes | What silhouettes recur? | arches, windows, pool rectangle | rooms, frames, plinths |
| Places | Where does it happen? | Estepona, the Golden Mile, the coast | London townhouses, studios |
| Time | What cycles, eras or durations? | day/night, summers, "golden era" 1960s | slow craft, bespoke timelines |
| Rituals | How do experiences start and end? | arrival, holiday postcard | the reveal of a finished room |
| Tools | What instruments does the expert use? | (architects') plans | mood boards, mats, frames, samples |
| Senses | Light, sound, smell, texture? | Mediterranean light, warm stone | hammered metal, soft light |
| People | Whose hands? What gesture? | the returning owner | the curator's hands placing objects |
| Tension | What two opposites live in it? | holiday × home | crafted × effortless |

Sources, in order of trust:

1. the client's own copy and assets
2. their product, place or process (photos and interviews)
3. the domain's literature

Write each fact with its source. If you had to invent a fact, mark it `[assumption]` and ask the user.

**Output:** 12–30 facts, with at least 6 verbs. Verbs are the most valuable column.

---

## 2. The Verb × Surface matrix (the engine)

Pick the **6–8 strongest verbs**. Take the **surfaces** below and cross them. Each cell is a candidate idea written
as "*[surface] [does verb] using [material/shape]*".

**Surfaces of a website.** Don't stop at the hero; award juries notice the forgotten ones.

1. loader/intro
2. hero image
3. headline copy
4. body copy
5. images and media
6. section edges/shapes
7. section transitions
8. scroll itself (speed, direction, inertia, snap)
9. cursor/pointer
10. navigation/menu
11. CTA/buttons
12. forms/inputs
13. page transitions
14. lists/cards/grids
15. numbers and data
16. footer
17. 404/empty states
18. cookie banner and legal
19. favicon/tab title
20. time of day or season state
21. sound (opt-in)
22. reduced-motion version

Rules for filling the matrix:

- **At least 24 cells** before judging any of them. Quantity first; the good ideas are rarely in the first eight.
- Shuffle the surface order (`tools/seed.py --matrix` does it), so the hero isn't always filled first. Models anchor
  on whatever comes first.
- Write cells **literally**. "Sculpt × headline: the words that say 'we sculpt' are chiselled away" beats "dynamic
  text animation".
- Allow absurd cells. "Brew × cursor: the cursor steeps colour into the page where it rests" might be the winner.
- **Then the studio pass.** Once the seeded cells are written, ask the eight questions in §0.5 and add each answer as
  a cell. For a brand with no building or product, add its wordmark, mark and tagline as surfaces too.

### Converge with five tests (score each 0–2; keep cells scoring ≥ 8 of 10)

1. **Truth:** can you explain the link to the brand in one sentence, with no adjectives?
2. **Screen-record:** would someone record this and post it? Write the post: "the text literally sculpts itself
   as you scroll" passes; "smooth animations" fails.
3. **System:** can it recur 2–4 times across the site in varied forms, like ERA's arch → window → postcard?
4. **Feasible:** buildable within the budget, performance limits and accessibility (see `motion-system.md`)?
5. **Fresh:** not on the ban list (§6), and not the same as a card in `moves.md` without a transformation.

Then pick:

- **1 hero moment**: the scene people record. Usually a verb applied to copy, a transition or the intro.
- **2–3 signature devices** that repeat as a system.
- **A reveal grammar** for everything else (`motion-system.md`).
- **2–4 "small life" details** on forgotten surfaces (badge, rail, cookie banner, 404).
- **A habit check:** name the §0.5 habits the concept shows. Fewer than 6 of 8 means back to the matrix.

---

## 3. Moves for getting unstuck (use when the matrix feels flat)

1. **Self-enactment.** Find the main verb in the client's own headline and make that headline undergo it.
   "Sculpts" means remove words. "Connects" means draw lines between words. "Simplifies" means delete. "Grows" means
   branch. "Translates" means swap language. (Elicyon card 14; Bulletproof's "disruption" pulls its own headline
   apart, card 20.)
2. **Borrow the silhouette.** Make the UI geometry the product's geometry: section edges, masks, buttons, cursor.
   Arches for ERA, frames for Elicyon. A bottle's shoulder, a lens circle, a ticket's perforation.
3. **Enter the signature shape.** Use the brand's opening (window, door, mouth, lens, keyhole), or the counter of its
   own logo, as the transition you *fly through*. Bulletproof's B draws itself and becomes the window (card 21).
4. **Material collision.** Put two brand layers into physical contact: type *behind* furniture, flowers *over*
   type, a product *in front of* its own name, a headline lit *by* the reel behind it (Bulletproof card 19).
5. **Bring one real material alive.** A short, small, looping real thing (plant, steam, fabric, ink, water) beats
   any generated blob.
6. **Borrow the expert's presentation tool.** A curator has mats and plinths, a chef has the pass, a tailor has
   chalk and pins, a cartographer has the legend, a jeweller has the loupe. Turn the tool into a component.
7. **Choreograph the expert's hands.** How does a professional pick up, inspect, present and hand over? Make the
   page transition that two-beat gesture. (Elicyon's Flip: pick, plinth, enter.)
8. **Domain ritual for the ending.** What ends a real experience in this world? A postcard, a receipt, a ticket
   stub, a signature, a toast. Make the footer that.
9. **Make the claim interactive.** The tagline's variable word becomes the control ("by day / by night").
10. **Give the visitor the expert's job.** Scrolling *does* the work: arranges the letters, steeps the tea, sets the
    type, closes the seam.
11. **Distant-domain transfer.** Draw a random domain card (`tools/seed.py`). Ask: *how would a [beekeeper,
    cartographer, lighthouse keeper…] present this verb?* Transfer the structure, not the look.
12. **Reverse it.** Assemble becomes disperse, open becomes close, grow becomes prune. The reversed version is often
    the fresh one.
13. **Change the scale.** Make the micro-interaction the hero (a button press stretched to a full scroll chapter),
    or shrink the hero into a cursor detail.
14. **Constraint card.** Draw one (`tools/seed.py`) and obey it for one round: "no images above the fold", "the cursor
    is the only light", "one typeface, three sizes". Constraints break default patterns.
15. **Pre-mortem.** "This site lost Site of the Day because…". List 5 reasons, then fix them in the concept, not
    later in polish.
16. **Break your own name.** Split the wordmark around the work so the work shows in the gap, with the halves riding
    the opening's corners; split it or close it again at the end (Bulletproof cards 18, 24). Try this first for a
    brand with no building or product.
17. **Hand off, never cut.** Let one object carry the visitor across each scene change: the last flipbook frame is
    the first video frame and the logo outline becomes the mask (Bulletproof cards 18, 21); the picked photo becomes
    the next page (Elicyon card 16); you fly through the building's window (ERA card 4).
18. **One at a time.** Give attention a place: one line across the middle of the screen lights whatever crosses it
    and steps the rest back (Bulletproof card 23); one project holds the stage until it leaves (Elicyon card 13).

---

## 4. Techniques that counter LLM sameness (why models default to the same site)

Models collapse toward the most typical answer: the same hero, the same three cards, the same fade-up. Counter it
mechanically, not by asking yourself to "be creative".

1. **External randomness, not "be random".** Run `python3 tools/seed.py` and obey its cards. A model cannot sample
   randomness from its own head; an external seed string or card draw is a real source of variety (the idea behind
   "String Seed of Thought").
2. **Verbalized sampling.** When generating options, ask for N candidates *with an estimated probability that a
   typical agency would propose each*, then deliberately consider the low-probability ones that still pass the five
   tests. Asking for a distribution with probabilities measurably restores diversity
   ([arXiv:2510.01171](https://arxiv.org/abs/2510.01171), "Verbalized Sampling").
3. **Diverge in separate passes.** Generate the matrix before reading `moves.md`, so known moves don't anchor you.
   Read `moves.md` afterwards as a *checker* ("is any cell just a copy?") and as a *transformer* ("which card's
   Transform line upgrades this cell?").
4. **Name the default, then refuse it.** Before designing a surface, write one line: "The default here would
   be ___". Then don't do that unless the five tests say the default wins.
5. **Role rotation.** Re-read the brief as the art director, the motion director, the copywriter, the technologist
   and the critic (`team.md`). Each role notices different gaps.
6. **Fresh-eyes critique.** The builder defends its choices. Judging is done by a context-free critic
   (`critic.md`).
7. **Real assets.** Code-only visuals (gradients, blobs, glass) read as AI. Real or carefully generated photography,
   cut-outs and material loops do not.

---

## 5. Worked example (as a new agent should do it)

Brief: an independent **tea house** that blends and steeps tea by hand.

1. **Facts:**
   - verbs: steep, blend, pour, wait, warm
   - materials: leaves, water, clay pot, steam, paper tins
   - shapes: the leaf, the round pot mouth, the rising thread of steam
   - time: a 3-minute steep, harvest seasons
   - ritual: the first pour, the empty cup
   - tool: the timer, the scale
   - tension: patience × instant
2. **Matrix highlights:**
   - steep × scroll: the colour of the page deepens the longer you stay in a section
   - wait × loader: the loader is a 3-second steep, with real leaves unfurling in an alpha video
   - pour × page transition: the next page pours in from the top edge in a liquid curve
   - blend × headline: two words exchange letters until they become the blend's name
   - pot mouth × section shape: sections open through a circle
   - empty cup × footer: the footer is the bottom of the cup, with the last drop and the address
3. **Five tests:** steep × scroll scores 9/10. It is true to the brand, recordable ("the page literally steeps"),
   can be a system (each tea steeps to its own colour), is feasible (a colour interpolation over time-in-view) and is
   fresh.
4. **Pick:**
   - hero moment: the headline blend
   - signature device: circular pot-mouth openings, used 3 times (intro, chapter transition, CTA)
   - small life:
     - the cursor leaves a faint steam thread
     - the cookie banner is a tea-tin label
     - the 404 is an empty cup

---

## 6. Ban list (an instant fail unless the concept demands it and you can defend it)

- purple/blue gradient hero
- text-left/image-right hero with two buttons
- three equal feature cards
- Inter / Space Grotesk / default system stacks as the display face
- glassmorphism by default
- blob shapes, generic grain-on-gradient
- every element fading up 20px
- emoji icons
- "Unlock the power of…" copy
- stock "team smiling at laptop"
- logos marquee as the only social proof
- identical section heights
- dark mode with neon accent as the "premium" signal
- a cursor follower with no meaning
- random 3D blob in the hero
- motion that doesn't answer "what brand verb is this?"

---

## 7. Following a site the user loves (structure transfer)

"Make it like this site" asks for the site's structure, choreography and timing, applied to a different brand. Do it
without copying:

1. **Tear it down first** with the `3w-motion-teardown` skill, so every beat has a mechanism and a verb, not a guess.
2. **List its beats in order,** loader to footer. For each, write their verb, material, mechanism and timing.
3. **Map each beat to the brand.** Keep the choreography and timing; swap in the brand's verb, material and copy.
   Write it as a table: their beat → our beat → our verb.
4. **Invert when the verbs oppose.** If their verb is the opposite of ours (disrupt and close, scatter and gather),
   run the beat backwards. The choreography survives and the meaning flips.
5. **Find the brand's own version of their identity device.** Their split name becomes our name; their B window
   becomes our mark's counter. If the brand has no equivalent, cut the beat rather than borrow theirs.
6. **State the copying line to the user:** structure, choreography and timing are kept; their code, copy, logo,
   mark, photography, video and fonts are never used.
7. **Every mapped beat still passes the five tests** (§2). A beat that exists only because the reference had it is
   an orphan.

**Fictional example.** A studio whose own line is "Close the distance", mapped onto Bulletproof (cards 18–24).

| Their beat | Our beat | Our verb |
| --- | --- | --- |
| The name splits around a window that steps open (card 18) | The wordmark's square full stop slides into the name, splits it, and grows into a viewfinder that steps through post 1:1, feed 4:5, story 9:16 and film 16:9, the formats this studio makes | frame |
| The name halves fly off the screen | The halves fly up and close into the nav wordmark | close (inverted) |
| "Disruption" pulls the headline apart (card 20) | "Close the distance" starts apart and converges as you scroll | close (inverted) |
| The B becomes the window (card 21) | The square counter in the studio's mark, already a window, grows over the featured work | frame |
| The wordmark splits in the footer (card 24) | The footer wordmark closes, and the square drops back in as the full stop | close (inverted) |
