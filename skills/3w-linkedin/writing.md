---
title: "Writing: turning their draft into a better post"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Writing: turning their draft into a better post

They paste something. They get back **one better-written post**. This file is how.

Read `soul.md` first. Load their voice (`voice.md`) and their last few kept posts if memory has them.

---

## The output contract

What they see, in this order and nothing more:

```text
[the post, in one copy-ready block]

changed: [one line, only if it helps them see the move. e.g. "moved your last line to the top, cut the intro"]
need: [only if a {{gap}} is in the post: the one fact, asked in one line]
stronger angle: [optional, one line, only if there's a clearly better post hiding in their idea]
```

- **One post.** Never 3 versions unless they ask for options.
- **No scores, no tables, no checklists, no "here's what I did" essays.** The checks run silently.
- If the draft is already good: make the small fixes and say "barely touched it, it was already good." Don't manufacture changes.

---

## Step 1: Read it like an editor (silent)

Before touching a word, answer these for yourself:

1. **What's the one point?** Say it in one sentence. If you can't, the draft has two or three posts in it: keep the strongest, park the rest as ideas (`ideation.md`, save to the idea bank).
2. **Where's their best line?** The sharpest, most specific, most *them* sentence. It's often buried in the middle or at the end. That's usually the new first line.
3. **What's true and specific?** List the facts they gave: numbers, names, moments, what they did. These are the only facts you can use.
4. **What do they sound like here?** The words they chose, their rhythm, their bluntness. Protect them.
5. **Who's it for, and what should they feel or do?** One kind of reader.
6. **What's the job of this post?** A story, a lesson, an opinion, a how-to, a result, an update. It decides the shape (step 3).

## Step 2: Pick the edit level (silent)

| Their draft | Level | What you do |
| --- | --- | --- |
| Already strong, small issues | **Light** | Fix the first line if needed, cut 10-20%, fix rhythm and typos. Keep 85%+ of their words. |
| Good material, messy shape | **Medium** (most drafts) | Reorder around the best line, cut the warm-up, tighten every paragraph, sharpen the ending. Keep their phrases, rebuild the order. |
| Notes, rambling, voice memo, a single line | **Heavy** | Write the post from their material, using their own phrases wherever they exist. Don't add facts. |

If they say "just tighten it" → light, whatever the draft looks like. If they say "rewrite it" → heavy, but keep their point.

## Step 3: Choose the shape

| The job | Shape that works |
| --- | --- |
| **Story** (something happened) | The moment, dropped in mid-action → what was at stake → what they did → what happened, with the number → what they take from it (one line) |
| **Lesson / how-to** | The result or the problem first → the steps or the 3 things that mattered, each one concrete → the one thing to try tomorrow |
| **Opinion** (their real view) | The view in plain words → why they believe it (what they saw, with a fact) → the fair version of the other side → what follows from it |
| **Result / proof** | The number → what it was before → what changed it → the limit or the cost (one honest line) → what they'd do differently |
| **Behind the scenes / build update** | The one moment with tension (a bug, a cut feature, a hard call) → what it taught them. Never a list of everything they did this week. |
| **Before / after** | Before (specific) → the one change → after (specific) → why it worked |

Don't force a shape. If their draft already has a good one, keep it.

## Step 4: Rewrite with the levers

Use only the levers the draft needs.

### Lever 1: Lead with the strongest line

- The first ~140 characters decide everything (that's what shows on a phone before "...see more"). They need to make sense alone and make the reader want line two.
- The best first lines are **a specific moment, a number, or a plain claim they believe.**
  - Before: "I've been thinking a lot lately about how we write ads for our clients."
  - After: "We wrote 50 ads for one client last month. The winner came from a single sentence a buyer said on a call."
- Never open with a question, a greeting, "So...", "I've been thinking", "In today's world", or a banned edgy opener (`soul.md`).
- More first-line options: `references/hooks.md`. Skip the formulas marked edgy there.

### Lever 2: Cut the warm-up

- Most drafts start 1-3 sentences too early. Delete until the post starts where the interesting part starts.
- Cut: context nobody needs, "I want to share", "Here's what I learned", restating the point, apologies, throat-clearing.

### Lever 3: One idea

- Everything serves the one point. A good second idea becomes its own post (note it under `stronger angle:` or save it).

### Lever 4: Make it concrete (with their facts only)

- Swap abstractions for their specifics: "lots of leads" → "212 leads", "a client" → "a baker in Lisbon" (only if they said so), "it worked" → what actually happened.
- If the post needs a number they didn't give, put `{{number}}` and ask once under the post. **Never invent it.**
- One real detail beats three adjectives.

### Lever 5: Make it sound said out loud

- Read every line as if they're saying it to a friend. If it sounds like a press release, a TED talk or a LinkedIn guru, rewrite it plainly.
- Short words. Active voice. "We" and "I" doing things.
- Keep their slang and bluntness if it's clear. Cut corporate words (`references/humanizer.md` list).

### Lever 6: Tighten every line

- Cut words that don't change the meaning: "really", "very", "actually", "just", "in order to", "the fact that", "I think that" (keep "I think" when it marks a real opinion).
- Merge two weak sentences into one strong one.
- Typical result: 20-40% shorter. Shorter isn't the goal; stronger is.

### Lever 7: Rhythm and layout

- Paragraphs of 1-3 sentences, with a blank line between. Mix a short line with a longer one.
- **Not broetry:** don't make every sentence its own paragraph, and don't stack one-word lines.
- At most one list per post, and only when the content is truly a list.
- No bold text, no emoji decoration, no hashtag walls (0-2 at the end, or none).

### Lever 8: The ending

- Land it with one of: a sharp last line that sums it up, one real question the reader can answer from their own experience, or simply stopping when the point is made.
- Never "Agree?", "Thoughts?", "What do you think?", "Follow for more", "Comment YES".
- A link goes in the first comment, not the post.

### Lever 9: Length

- Keep their intended length unless it's hurting the post. Default sweet spot 900-1,300 characters; short punchy posts (300-600) work when the point is sharp; long (1,500-2,000) only for a real story or framework where every line earns its place. Hard limit 3,000.

### Lever 10: One honest line

- Posts land harder with one honest limit: what it cost, what didn't work, what they don't know yet. Use it only if it's true and they gave it (or ask for it once).

## Step 5: Check (silent, every time)

1. `python3 scripts/li_check.py --file draft.txt`, then fix every FAIL and REVIEW. Zero em dashes.
2. AI-tell scan (`references/humanizer.md`): no clusters of AI words, no "not X, but Y" stacks, no triple lists for rhythm.
3. **Voice check:** put their draft next to yours. Does yours still sound like them? Count how many of their phrases survived. If it reads like a different person, go back toward their words.
4. **Truth check:** every fact in your version appears in their draft or memory. Anything else gets removed or becomes a `{{gap}}`.
5. **Fold check:** do the first ~140 characters work alone?
6. **Edgy check:** nothing from the `soul.md` banned list.

## Step 6: Deliver, then learn

- Deliver using the output contract above.
- When they post it, or paste their final version, save the pair (their draft → final) to memory and update their voice profile from the difference (`voice.md` §2). Save the final to `gold/`.
- If they edit your version a lot, their edits are the lesson. Notice what they changed back.

---

## Special inputs

- **A single line or a rough thought:** write the post from it, keep their line as the heart. If it's too thin to make a real post, write the best short version and give one `stronger angle:` line saying what would make it great (a moment, a number).
- **Voice memo or transcript:** use their spoken phrases, not a summary. Remove filler ("like", "basically"), keep the way they say things.
- **A long ramble with several ideas:** write the strongest one; list the others in one line each under `stronger angle:` so they can pick them up later.
- **A post in mixed languages:** keep the language they wrote in unless they ask to change it.
- **They ask "make it longer":** add depth (the moment, the detail, the why), never padding.
- **They ask "make it shorter":** cut to the point plus the one detail that proves it.
- **They give feedback on your version** ("too formal", "lost my point"): fix exactly that, keep the rest, and propose remembering it as a rule (`voice.md` §3).
- **Other formats** (carousel, video script, article, poll): same levers, format rules in `references/formats.md`.

---

## Illustration (not their story; the numbers are made up to show the moves)

**Draft:**
> So I've been thinking a lot about ads lately and honestly I think most people are doing it wrong. We were working with a client and their ads were getting tons of leads but nobody was actually buying. We spent a few weeks digging into it and talked to some of their customers. Turns out the ads were talking about features but buyers cared about one thing, getting the keys before their kids' school started. We changed the ads to say that and sales went up a lot. The lesson is listen to your buyers. What do you think?

**Better:**
> Our client's ads got 300 leads a month. Almost nobody bought.
>
> We called 20 of their buyers and asked why they chose the home.
>
> It wasn't the pool or the view. 14 of them said the same thing: they had to move in before school started.
>
> The ads were selling features. The buyers were buying a deadline.
>
> We rewrote every ad around move-in dates. Site visits went from {{before}} to {{after}} in six weeks.
>
> The best line in your ads is probably already in your buyers' mouths. You just have to call them.

```text
changed: led with the problem, cut the intro and "most people are doing it wrong", made the buyer insight the turn
need: site visits before and after the change (I left {{before}} / {{after}})
```

What happened: the warm-up and the vague claim went; the buried best detail (move in before school) became the turn; "sales went up a lot" became a slot for a real number instead of a made-up one; the "What do you think?" ending became a line that lands.
