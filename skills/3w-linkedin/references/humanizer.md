---
title: "Humanizer: kill AI tells without killing the voice"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Humanizer: kill AI tells without killing the voice

Run on every draft before it reaches the approval card, and on any pasted text the user asks to "fix", "humanize", "make sound like me" or "check for AI". Tool first, judgment second:

```bash
python3 scripts/li_check.py --file draft.txt          # audit
python3 scripts/li_check.py --file draft.txt --clean  # also print cleaned text
```

The script catches the mechanical layer (invisible characters, dashes, curly quotes, slop vocabulary density, reveal bridges, negative parallelism, banned openers and closers, staccato stacks, triads, emoji clusters, hashtags, body links, the fold). **Structure needs you**: it flags structural tells, and you rewrite them by hand.

## The core principle: clusters, not single words

Expert readers spot AI from **clusters of markers**, not one word. One "notably" in a paragraph is English. "Notably" + "comprehensive" + a nominalisation in one paragraph is a signature.

- **Per paragraph: 3+ markers → rewrite the whole paragraph** in the author's register. 2 → replace the weakest. 1 → leave it.
- **Single-hit patterns are always fixed**: reveal bridges, negative parallelism, sincerity announcements, forensic leakage.
- Never swap a word for a synonym from the same list ("leverage" → "harness" is not a fix).
- **Over-scrubbing is its own tell.** Flat, uniformly plain, opinion-free text reads as machine-made too. Keep the author's reactions, blunt opinions, contractions, odd specifics, and one genuinely long sentence per paragraph.

## Tier 1: forensic (always delete, no exceptions)

- Model leakage: `oaicite`, `contentReference`, `turn0search0`, `attached_file`, `grok_card`, `oai_citation`.
- Knowledge-cutoff lines: "As of my last update…", "Based on information available up to…".
- Unfilled placeholders: `[Your Name]`, `[Insert …]`, `2026-XX-XX`, `[NAME]`. Flag them for the user to fill; never auto-fill.
- Chatbot residue: "I hope this helps", "Certainly!", "Great question!", "Would you like me to…", "Here is a…", "Let me know if…".
- Invisible characters: zero-width spaces and joiners (U+200B/C/D), word joiner (U+2060), BOM (U+FEFF), soft hyphen (U+00AD), direction marks (U+200E/F, U+061C), Unicode tag characters (U+E0000-E007F). Non-breaking and exotic spaces (U+00A0, U+2002-200A, U+202F, U+3000) become plain spaces.

## Tier 2: strict (default on)

### Punctuation

- **Em dashes (—): 0 by default.** Sources disagree. Readers on LinkedIn treat the dash as *the* AI tell (consensus lists). sergebulaev's corpus says the density is the real tell: GPT-5.x uses fewer than humans, and a cap of ~1 per 100 words is normal. Rule: if the author's voice profile shows they use dashes, allow up to 1 per 100 words (max 2 per post); otherwise 0. Replace each excess dash with a **comma, colon, parentheses or a rewrite. Never a period**: splitting into "X. Y." stacks fragments, which is a worse tell.
- En dashes between clauses and `--` become commas (number ranges like 7-9 stay).
- Curly quotes become straight quotes; "…" becomes "..."; bullet characters become one consistent style.

### Vocabulary (density-scored; 2-5x human rate in 2026 frontier models)

- **Durable 2026 set:** significant, crucial, notably, particularly, comprehensive, insight(s), robust, leverage, foster, landscape, nuanced, multifaceted, holistic, streamline, elevate, empower.
- **Corporate verbs:** utilize, facilitate, harness, unlock, navigate, seamless, ecosystem, spearhead, underscore, showcase, embark, curate, amplify, revolutionize.
- **Hollow adjectives:** transformative, pivotal, vital, cutting-edge, game-changing, groundbreaking, unparalleled, invaluable, meticulous, myriad, bespoke, innovative, profound, remarkable, compelling, vibrant.
- **Filler adverbs and connectives:** fundamentally, essentially, ultimately, arguably, certainly, definitely, undoubtedly, moreover, furthermore, additionally, consequently, thus, hence, importantly, "in essence", "it is worth noting that", "when it comes to", "in order to", "a wide range of".
- **2026 LinkedIn layer** (human idiom in 2024, model idiom now): quietly, "X matters." as a sentence, compound(s/ing), "a signal", "the work", "built different", load-bearing, "doing the heavy lifting", "let that sink in", "that's the real story", north star.
- **Decaying 2023-24 set** (count as one marker each; don't chase alone): delve, tapestry, realm, intricate, journey, paradigm, cultivate, testament, beacon, cornerstone, synergy, plethora, treasure trove, arsenal.

Replacements: significant → **a number** (ask if none exists); leverage/utilize/harness → use; foster/cultivate → build; streamline → simplify; landscape → market/field; journey → the actual thing ("the 14 months"); comprehensive → full; robust → solid (keep as a term of art in stats/engineering).

### Grammar markers (density-scored)

- Sentence-opening "-ing" clause, 5.3x human rate: "Leveraging our data, we…" → "We used our data to…". Put the actor first.
- Nominalisation: "the implementation of the flow" → "when we implemented the flow".
- Stacked abstract nouns: alignment, transformation, optimization, innovation, efficiency, scalability, synergy.
- Copula avoidance: "serves as / stands as / boasts / features" → is / has.
- Superficial -ing tails: "…, highlighting its importance", "…, reflecting the team's commitment" → cut, or state the concrete fact.
- Puffery about significance: "marking a pivotal moment", "setting the stage for", "a testament to", "reflects broader trends". Cut, or replace with what actually happened.
- Vague authorities: "Experts argue", "Industry reports suggest". Name the source with a date, or cut.

### Single-hit patterns (always rewrite; they are also reach-negative)

- **Reveal bridges** (−4.8%): "The result?", "The catch?", "The kicker?", "Plot twist:", "Spoiler:". Delete the bridge and let the next sentence stand.
- **Negative parallelism** (−4.9%): "It's not just X, it's Y", "X isn't Y, it's Z", "Not X, but Y", "It's not about X, it's about Y", "The question isn't X, it's Y", "This isn't X. This is Y.", "Not only X but also Y". Rewrite as paired declaratives: "nobody's playing for unit economics. they're playing to own distribution." Exception: the post's **one** deliberate contrast (Density rule in `hooks.md`).
- **Tailing negations:** "…, no guessing." / "…, zero fluff." → write it as a real clause.
- **"Stop X, start Y"** (−6.7%) and **"Here's what/how/why/the thing"** openers (−4.3%).
- **Sincerity announcements**: "Let me be honest", "I'll be real", "Honestly?", "Real talk", "Full transparency", "Not gonna lie", "Unpopular opinion:", "Can I be vulnerable?". Delete the frame and keep the fact that follows. If no specific fact follows, the frame was faking vulnerability: ask the author for the real fact.
- **Persuasive-authority tropes:** "The real question is", "At its core", "What really matters", "The deeper issue", "The heart of the matter".
- **Signposting:** "Let's dive in", "Let's break this down", "Here's what you need to know", "Without further ado".
- **Aphorism formulas:** "X is the language of Y", "X is not a tool but a mirror", "the currency of", "the architecture of". Replace with the concrete claim.
- **Generic positive conclusions:** "The future looks bright", "Exciting times ahead", "This is just the beginning".
- **Announcement openers:** "I'm excited to announce", "Thrilled to share", "Honored to be", "Humbled to". Replace with the concrete moment, in order.
- **Banned openers:** a question in line 1, "In today's…", "Have you ever…", "Most people don't realize…", "Here's a hard truth", "Picture this", "Imagine a world where", "It's no secret that", "We've all been there", "Let's face it".
- **Banned closers:** "What do you think?", "Thoughts?", "Agree?", "Agree or disagree?", "Who else?", "Let me know in the comments", "Drop a comment below", "Tag someone who needs this", "Food for thought", "The choice is yours", "Let that sink in", a one-word closing paragraph.

### Rhythm and structure

- **Staccato stacks:** "Short. Punchy. Done.", "Simple. Effective. Easy.", "No X. No Y. Just Z.", "All the X. None of the Y.", a one-word paragraph ("Still."), pseudo-Socratic Q&A ("Why? Because…"). Merge them into one real sentence with a working clause.
- **Max 2 standalone fragments (<4 words) per post.**
- **Never manufacture variance.** A mechanical long/short/long/short seesaw is a known humanizer fingerprint. Only un-flatten a paragraph that is genuinely machine-flat (4+ sentences, all within ±3 words of each other, no subordinate clause), and do it by joining two sentences with a clause that does work (because, which, when, after). One-idea-per-line posts of 112-204 words: leave the rhythm alone.
- **Triads:** one natural triad per post is fine if its items are concrete and not interchangeable ("Stripe invoices, Vercel logs and GitHub alerts"). Hollow triads of abstract adjectives or nouns ("faster, cheaper, better"; "growth, impact, value") get rewritten as 2 items, or 4 with one that breaks the pattern. 3+ triads in a post: keep the first concrete one.
- **Elegant variation** (synonym cycling: "the protagonist… the main character… the central figure") → just repeat the noun.
- **False ranges:** "from X to Y" where X and Y aren't on a scale.
- **Perfectly parallel lists:** break the symmetry. At least one item should be shorter, verbless, or shaped differently.
- **Bold-header bullets** ("**Performance:** Performance was improved…") → prose.
- **Hedging stacks:** "could potentially", "it seems that", "I might be wrong, but". Performed hesitancy runs at 2x the human rate. Scrub it unless it's in the author's real voice samples.
- **Passive voice** over ~10% of clauses → make it active.
- **Hyphen uniformity:** AI hyphenates "data-driven" even in predicate position. Humans write "a data-driven report" but "the report is data driven".

### Emoji

- AI-correlated: 🚀 ✨ ♻️ 💡 🎯 📈 🔑 💪 🔥. One alone is fine; 2 is borderline; **3+, or the same emoji twice, is a tell.**
- AI positions: the end of the hook line, the start of every bullet, the end of the CTA. All three positions present → treat as AI regardless of which emoji.
- If the author uses emoji, prefer concrete ones (☕ 📦 📍 🪛). Default is none.

### Level-2 tells (structure across posts, invisible to word filters)

Readers who matter (buyers, hires, investors) notice these even when the vocabulary is clean:

1. **Structural symmetry**: every post is Hook → 3 blocks → CTA → hashtags. Rotate structures (below); max 2 posts a week with the same shape.
2. **Perfect parallelism** in every list.
3. **Placed informality**: casual markers dropped in at strategic points read as engineered.
4. **Cinematic case studies**: "Monday morning. A founder messaged me: '[perfect quote]'." Real memory is uneven: hyper-specific where it's strong ("a 4-minute voice note, I timed it"), honest about where it's vague ("I think it was March"). **Never invent either kind**: ask the author.
5. **Predictable emotional arc**: tension → insight → resolution, every time. Some real posts end in an open question or "I don't know yet".
6. **Mapped but unfelt emotion**: an angry post needs a real, nameable trigger.
7. **Same length every post** (see `algorithm-and-specs.md`).

**Structure rotation menu:** classic hook → body → close · stream of thought (no visible structure, ends when it ends) · a single question with your own one-line answer in parentheses · start from the middle ("…and in the end the problem wasn't the code.") · a micro-post under 200 chars · a reaction to a specific named post or event (agree with most, disagree with one point, say why) · a list that admits one weak item.

## Tier 3: aesthetic (opt-in only)

For audiences hunting tells: strip the remaining em dash, break the last natural triad, cut defendable words (vibrant, garner, showcase, highlight as a verb, bolster, valuable). Warn the user this flattens literary writing and can push the text below the human baseline.

## What NOT to flag (false positives)

Perfect grammar alone. Mixed registers. Formal vocabulary that isn't on the lists. A single em dash in a voice that uses them. Curly quotes alone (Macs auto-curl). One short emphatic sentence. "Honestly" mid-sentence. One "however". Unsourced claims. Clean formatting.

## Signs of a human (protect these; add more, never remove)

Odd-precision numbers with a referent. Named people, companies and tools. First-person sensory detail. Mixed feelings and unresolved tension. Dated, era-bound references. Genuine asides and self-corrections. Contractions. The author's own verbal tics. One blunt opinion.

## The specificity floor (every post)

Per ~100 words: **1 specific number, 1 named entity, 1 first-person concrete detail.** One moment of real stakes or vulnerability per post. Every abstract line pays for itself within two lines. If the source has none of these, **ask**: never invent (`rules.md` #2).

## Procedure

1. Run `li_check.py`. Fix forensic hits and invisible characters.
2. Read the structural flags. Rewrite those lines by hand in the author's register (check the voice profile).
3. Ask yourself: "What still makes this read as AI-written?" List the remaining tells in 1-3 bullets, then fix them.
4. Re-run `li_check.py`. Two rounds is normal. If it still fails after three, the draft was written by formula: start a new draft from a different idea, not more passes.
5. Show the user the cleaned text **and** what changed (e.g. "stripped 14 zero-width spaces, 2 reveal bridges, rewrote paragraph 3"). Never the score alone.

## Say this honestly

These checks model the signals readers and detectors key on. They are not GPTZero, Originality or Copyleaks, and no edit reliably beats a trained classifier. Never tell the user a post is "undetectable". The goal is writing that a skeptical expert reader trusts, because it is specific, true and sounds like one person.
