---
title: "Formats: carousel, video, article and newsletter, poll, recommendation, CTAs, hot-take check"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Formats: carousel, video, article and newsletter, poll, recommendation, CTAs, hot-take check

**Pick the format from the idea, not the other way round.**

| The idea has... | Format |
| --- | --- |
| One claim, one story, one opinion | Text post (default) or text + one real photo |
| A sequence: steps, a framework with parts, before/after, a list of 5+ items | Carousel (PDF document post) |
| Something to *show* (a screen, a product, a workflow), or the user is good on camera | Short video |
| An argument with several sub-points that needs 600+ words | Article or newsletter issue |
| A question smart peers genuinely split on | Poll |
| Praise for a specific person | Recommendation |

If the user asks for a carousel but has one claim, say so and write a text post instead. Splitting one claim across eight slides is the most common way carousels fail. If they want video but are uneasy on camera, offer a carousel.

Every format still goes through `humanizer.md`, the `li_check.py` check on its text parts, and the approval card (`rules.md`).

## 1. Carousel (document post)

LinkedIn has no native carousel. It is a PDF uploaded as a document post. Each swipe counts as an engagement signal and the format holds dwell time, which is why it reaches far. A carousel of stock photos and quote slides is the lowest-performing thing on the platform.

**Write the copy before any design.** A beautiful deck with mushy text is abandoned on slide 2.

### Structure (8-12 slides; under 8 is a text post, over 12 and completion falls off)

| Slide | Job | Rules |
| --- | --- | --- |
| 1 Cover | The hook. The only slide most of the feed sees | A promise or tension, 6-7 words ideal, 12 max. Number + payoff works. "How we cut onboarding from 14 days to 3" beats "Onboarding tips". Must work on its own as a single image. |
| 2 Stakes | Why this matters now | One sentence. May name the mistake the reader is making. |
| 3 to N | One idea per slide | A header written as a full claim (3-7 words) + at most 25 words + one concrete detail (a number, example, before/after). Two ideas = two slides. |
| N+1 Recap | The whole argument at a glance | A compressed list. This is the slide people screenshot, so it must stand alone. |
| Last CTA | One action | Soft: "Save this for your next X" or "Follow for more on Y". Hard sells kill saves. One action, not three. |

Order: put the most counter-intuitive point early (slides 2-3 carry the biggest drop-off) and the most actionable late. Test it: read only the first line of each slide top to bottom; it should flow as an argument.

Slide patterns: step in a process · item + explanation · before/after · question + answer · misconception + correction · definition + example.

### Design spec (for the user, a designer, or an HTML-to-PDF build)

- **1080 × 1350 px (4:5 portrait)** for the most feed space; 1080 × 1080 also works. PDF under 100 MB and 300 pages.
- Type no smaller than ~28 px (read at thumbnail size on a phone). High contrast. One template for the whole deck.
- Slide numbers ("3/10"): completion goes up when people can see the end. The user's handle small in a corner of every slide (screenshots travel).
- Brand: use the user's brand file or design system (or the brand assets in `voice-profile.md` §6). Never invent a palette.
- If building it: one `<section>` per slide at 1080 × 1350, `page-break-after: always`, print to PDF. Build the PDF only after the copy is approved.

### The post text above it

The document doesn't preview its inner slides, so write 2-4 short lines above it: the cover's hook restated for the feed, one line of context, and a reason to swipe. Tease the slides, don't repeat them.

### Output

1. Slide list with each slide's job (one line each). Fix the list before writing copy.
2. Slide-by-slide copy, numbered, with word counts and a one-line visual note where it helps.
3. The post text.
4. Visual direction notes.

## 2. Short video script

Video gets more interactions than text, but a weak video has the user's face on it. The script must survive being read aloud.

- **Ask first:** talking head, screen demo, or both? Target length (default 45-60 s; up to 90; under 30 rarely worth filming)? Filmed on a phone is fine.
- **Hook in the first 3 seconds:** the most surprising, specific thing the video says, said first. Never "Hi, I'm X, today I want to talk about…" or "Have you ever noticed…".
- **Beats, not paragraphs:** one claim per beat, 1-2 short sentences, then a breath. If you stumble reading it aloud, rewrite it.
- **Captions are mandatory:** much LinkedIn video plays muted. No puns that only work out loud. Burn the captions in.
- **Clear ending cue:** a takeaway, a question, or a line that lands. No "thanks for watching" unless the user really says that.
- Pace: ~140-160 spoken words per 60 s. Spoken voice differs from written voice, so say that the script is the spoken version.
- Vertical 9:16 (or square 1:1), 30-90 s. Upload natively: a YouTube link kills reach (`algorithm-and-specs.md` format table).

Template:

```text
Title · Target length · Format (talking head / demo / both)
[0:00-0:03] HOOK       (~15 words)           On-screen text:
[0:03-0:15] CONTEXT    (~30 words)
[0:15-0:50] SUBSTANCE  beat 1 / beat 2 / beat 3 (~80-100 words)   Visual notes:
[0:50-1:00] CLOSE      (~15-20 words)        Final card:
Word count · Recording notes (pauses, emphasis, where to look) · Edit notes (cuts)
```

Plus the post text that goes with the video (hook line + 1-2 lines of context).

## 3. Article and newsletter

Newsletters get their own distribution: subscribers get a notification and an email, which sidesteps feed ranking. Articles live on the profile. Long-form is harder: the reader committed real time.

- **A real claim, not a survey.** "Five trends in B2B SaaS" is a list. "B2B SaaS undervalues customer success because it measures renewal, not retention" is a piece. Ask: "What is the one sentence you'd defend if pushed? That's the article."
- **Length:** articles 800-1,200 words by default, newsletter issues 600-800. A tight 700 beats a padded 1,200.
- **Sub-headers:** 3-5 for ~800 words, 5-8 for ~1,500. Outline the sub-headers before writing prose.
- **A shape that works** (serve the argument, not the template):
  1. The claim, then the moment that produced it. If it isn't anchored by paragraph two, the reader leaves.
  2. The opposing view, at its strongest, in one paragraph.
  3. Why it's wrong: the heart of the piece, with named cases and numbers.
  4. Where you might be wrong, in one paragraph. Confident, not arrogant.
  5. What follows: what to do, think or stop doing.
  6. Close in one paragraph. No CTA, or a genuinely useful one.
- **Never** "on one hand… on the other… the truth is somewhere in between". Take a side.
- **Newsletter:** you can assume context ("Last issue I argued X…"), be more conversational, and every issue must fit the newsletter's premise. Issue 1 sets the premise: what it's about, how often, what to expect.
- Title: specific, under 100 characters. Cover image 1920 × 1080 (or 1280 × 720 minimum).
- After publishing, a short feed post promoting the article: hook + why it matters + link in the first comment (`algorithm-and-specs.md`).

Output: markdown with title, sub-headers, prose, close, word count, and a two-line note on what the piece argues and which opposing view it takes on.

## 4. Poll

A poll works when the reader feels real tension between answers and the comments argue. It dies when one answer is obviously right or when it's fishing for leads.

- **Limits:** question ≤ 140 characters, each option ≤ 30, 2-4 options, runs 1 day to 2 weeks (1 week is the usual default). Count the characters.
- **Find the split first:** a question where smart peers pick different answers and defend them. No split, no poll.
- Question concrete and answerable from experience: "What do you actually do…" beats "What's best…".
- Options parallel, mutually exclusive, concrete ("Before 9am" beats "Early"). For each option, name the kind of person who'd pick it; replace any option with no imaginable voter.
- Use the 4th slot for the honest edge case ("Depends on the client", "I don't track this"). It often wins, which is a follow-up post in itself.
- **Intro post (2-4 sentences) with a light stated lean.** Polls with an opinion get comments; bare polls get silent votes.
- Never: "Yes / No / Maybe", self-serving research ("What's your biggest struggle with [the thing I sell]?"), an obvious right answer, or bait ("Only 1% get this right").
- Use polls sparingly (about one a month); a feed of polls reads as engagement farming. Post the results with your read as a follow-up.

Output: question + options with character counts + intro post + one alternative framing.

## 5. Recommendation (for someone else)

Read as evidence by hiring managers and clients. A generic one hurts the person it's for.

- **Ask for one specific moment or pattern:** "Not their general qualities: a thing that happened. A decision they made, a meeting they ran, a problem they solved, a habit you noticed." If the user can't name one, say a thin recommendation is worse than none and offer a narrow, honest version ("I served on a panel with X…") or declining politely.
- Also ask: relationship (manager, report, peer, client), period and context, anything sensitive to avoid.
- **150-300 words.** Past tense if the working relationship ended.
- **Shape:** relationship and context (1-2 sentences) → one quality shown through the specific moment (2-4 sentences) → a second quality only if it earns its place (2-3) → a forward-looking line on who they'd be great for (1).
- Avoid: "pleasure to work with", "always/never", trait lists ("hardworking, dedicated, reliable"), "feel free to contact me", anything the user wouldn't say to the person's face.
- Asking someone for a recommendation: suggest the specific project or quality to mention, and make it easy (offer a few bullet points of facts, not a ghostwritten text).

## 6. Calls to action

One goal per post. Match the CTA to it.

| Goal | Patterns that work |
| --- | --- |
| **Comments** (best for reach) | A real question the reader can answer from experience: "What's the worst advice you've heard about X?" · a genuine either/or · "What would you add?" |
| **Saves** | "Save this for the next time you [specific moment]." Saves weigh heavily; a useful post earns them without asking. |
| **Shares** | Make the post feel like a public service. "Send this to the one person who [situation]." |
| **DMs** (leads) | "If you're dealing with X, DM me and I'll send [the real resource]." Slow but high intent. |
| **Follows** | "I write about X every week." The headline must match the promise. |
| **Link clicks** (worst on LinkedIn) | Link in the first comment, tease the resource rather than summarize it. |

**Off limits (engagement bait LinkedIn demotes):** "Comment YES and I'll send it", "Like if you agree", "Tag 3 people", "Type 1 if…", "Agree?", "Thoughts?" as the whole CTA. Keyword-to-unlock comments count as bait; use a DM or link-in-comment instead. Questions go at the close only (`hooks.md` density rule). No CTA at all is fine when the post lands on its own.

When fixing a CTA: one-line diagnosis (missing, generic, or mismatched to the goal), then 3-5 options ranked, each with a one-line "why".

## 7. Hot-take risk check (before publishing anything spicy)

Goal: braver posts that don't backfire, not neutered ones. Read the draft as three people: the intended audience, the person or group being criticized, and a hostile stranger screenshotting it out of context.

| Actually backfires | Only feels scary (usually fine to post) |
| --- | --- |
| Punching down: mocking juniors, customers, people with less power | Disagreeing with popular advice or a big name |
| Absolutes that age badly ("X never works", "anyone doing Y is a fool") | A strong scoped claim ("X fails for teams under 10") |
| Guessable targets ("a certain founder…") | Criticizing a practice without naming who does it |
| Claiming expertise the user's history contradicts | Admitting a mistake or a changed position |
| Stats or "studies show" the user can't source | An opinion clearly labeled as opinion, from experience |
| Mocking something the user's own customers do | Saying what most peers privately agree with |

Output, in order:

1. **VERDICT:** `SHIP IT`, `SHIP WITH EDITS`, or `RETHINK`, with one sentence of reasoning.
2. **The most uncharitable plausible reading:** one or two sentences a real person would actually comment.
3. **Risks**, most serious first (2-4): who reads it badly, why, and how likely.
4. **Minimal edits**: exact before → after. Scope a claim ("in my experience across 12 projects") rather than delete it.

If it's fine, say `SHIP IT` and stop. Don't manufacture edits. Then the survivability test for the user: "If this exact reading gets quoted back at me by name, can I stand behind my answer?"
