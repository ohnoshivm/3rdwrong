---
title: "Profile: audit, headline, About, banner and photo, Featured, Experience, skills, AI-search visibility"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Profile: audit, headline, About, banner and photo, Featured, Experience, skills, AI-search visibility

The profile is where post traffic converts. A great post that lands on a parked profile wastes the visit.

## Intake (never score what you haven't seen)

- **Ask the user to paste the profile text** (headline, About, Experience, Skills, URL) and share screenshots or a one-line description of the photo, banner and Featured. A bare profile URL can't be read reliably; never infer content from the URL slug.
- Ask the **goal**, because Featured and CTAs change with it: **clients** · **job seeking** · **authority/audience**.
- Banner and Featured visuals follow the brand assets in `voice-profile.md` §6.

## 1. The audit (100 points)

Score honestly. Most first-pass profiles land in the 30s-40s; a generous score helps nobody.

| Item | Pts | Full marks |
| --- | --- | --- |
| Headline | 12 | Says who you help and what changes for them, carries one piece of proof, isn't just the job title. The first ~65 characters carry the point. |
| About: opening | 10 | Everything before "see more" (~265-275 characters, ~3 lines) names the reader's problem or a sharp claim. No "passionate about", no third-person bio, no opening with your own name. |
| About: body | 10 | First person, talking to one reader: their problem, what you do, one number as proof, one next step. Short paragraphs. |
| Featured | 8 | Three items matched to the goal. Nothing empty or stale. |
| Banner | 6 | Custom 1584×396, one line of positioning and one way to reach you, readable on mobile. |
| Photo | 6 | Face fills ~60% of the frame, eyes visible, taken in the last 2 years, plain background. |
| Current role | 10 | One line of scope, then 2-3 outcome bullets with numbers. Duties aren't outcomes. |
| Experience depth | 8 | Last two roles detailed; anything older than 10 years compressed to one line each; the roles tell a story toward what you do now. |
| Skills | 6 | Top 3 pinned = the 3 you want to be hired for, endorsed. Stale skills removed. |
| Recommendations | 8 | 3+ received in the last 2 years, each naming a specific outcome. |
| Activity | 10 | Posted or left real comments in the last 7 days. An empty activity feed reads as abandoned. |
| Contact | 6 | Custom URL (`linkedin.com/in/firstnamelastname`), a working email or booking link in contact info, same handle as on other platforms, name field is just the name (no emoji or keyword stuffing). |

**Output:** the scorecard (score + one-line reason per item) → priority fixes ranked by impact ÷ effort (quick wins like the custom URL first, slow ones like collecting recommendations last) → before/after rewrites for each failing section. If a section is genuinely good, say so and don't invent findings.

## 2. Headline (220 characters max)

The headline follows the user everywhere: comments, search, invitations, DMs. Search results and comment bylines cut it at roughly **65 characters**, so it's really two headlines: the full one and the cut one.

- **Shape:** `[What you do / the outcome] for [who] | [proof or title]`. Lead with value, not title: "Helping B2B founders book 40% more demos | Head of Growth at X" beats "Head of Growth at X".
- **Front-load:** the first ~65 characters must carry the outcome or the audience. Show the cut literally: `Helping B2B SaaS founders cut sales cycles from 90 to 45 days…`
- Be specific about the audience ("B2B SaaS founders at $1-10M ARR" beats "business owners"). Include the words a buyer or recruiter would search: role noun, industry, specialty.
- Up to 220 characters is allowed; using more of it is fine as long as the front holds. Under ~40 usually wastes the field.
- **Fails:** title-only ("Founder & CEO", duplicates Experience) · buzzwords (passionate, guru, ninja, rockstar, visionary, thought leader, results-driven, dynamic, innovative, synergy, disruptive) · 4+ pipes (keyword soup) · ALL CAPS words (acronyms like B2B are fine) · emoji chains · "10+ years of experience in…" · "Open to work" phrasing (use the photo frame instead).
- Check it: `python3 scripts/li_check.py --field headline --file h.txt` (counts and front-load hint).
- Deliver 3 options, each with its count and its first-65-character preview.

## 3. About (2,600 characters max)

- **The first ~265-275 characters do the work.** Most readers never tap "see more". Open with the reader's problem, a sharp claim, or a specific number. Never "Welcome to my LinkedIn!", "Hello!", or your name.
- **Length:** 200-300 words (about 1,000-1,500 characters) is the sweet spot.
- **First person** ("I help…"), talking to one reader ("you"). Never third person ("Jane is a seasoned professional…").
- **Shape (serve the reader, not the template):**
  1. Hook: their problem or a claim (~50 characters).
  2. What you do and for whom (~100).
  3. One or two concrete wins with numbers (~150).
  4. How you solve the problem (~200).
  5. One human line (~100): "Two kids, one dog, bad chess player."
  6. Specialties: the search words, no buzzwords (~150).
  7. One CTA (~100): a DM, a booking link, the newsletter. Not "Let's connect!".
- Short paragraphs with line breaks; no wall of text on mobile.
- Proof only from the story bank. If a number is missing, leave `[NUMBER?]` for the user rather than inventing one.
- Run it through `humanizer.md` and `li_check.py --field about`.

## 4. Banner and photo

**Banner: 1584 × 396 px (4:1).**

- Keep text and the CTA in the **right two-thirds**; the photo covers the left third on desktop and more on mobile.
- One line of positioning (what you do / the outcome) + one way to reach you (URL, "Book a call →") + a small logo in a corner.
- High contrast: a plain background or brand colour, at most 3 colours. No stock handshakes or skylines, no noisy photos.
- Check the crop on a phone before calling it done.

**Photo: at least 400 × 400, square.**

- Face fills ~60% of the frame, eye contact, slight smile, natural light, plain background, clothes that fit the industry, taken within 2-3 years.
- Kills credibility: a cropped group photo, a holiday shot, sunglasses, heavy filters, a 10-year-old photo, low resolution.

## 5. Featured (3 items; ~80% of profiles leave it empty)

Three strong items beat ten weak ones. Custom thumbnails 1200 × 627 with benefit titles ("How we cut CAC 62% in 90 days", not "Case study PDF").

| Goal | The three |
| --- | --- |
| **Clients** | a lead magnet that solves one sharp problem · a case study with a result · a booking link |
| **Job seeking** | portfolio/personal site · the top-performing post · a signature project |
| **Authority** | the best post or article · a podcast/media feature · newsletter signup |

Review quarterly. Pin a post that's taking off within 48 hours. Before a launch, rotate Featured to the launch.

## 6. Experience, skills, URL, recommendations

- **Experience bullets:** `action verb + specific metric`. "Managed social media" → "Grew followers 340% and drove $50K in attributed revenue". Strong verbs: led, built, shipped, cut, grew, launched, closed, rebuilt. Weak: responsible for, worked on, helped with, assisted. Attach a media item (case study, demo, live link) to recent roles. Only real numbers from the user; otherwise `[NUMBER?]`.
- **Skills:** up to 50; pin the 3 you want to be hired for; remove skills unused in 3+ years; soft skills only when roles prove them.
- **Custom URL:** Profile → Edit public profile & URL → `linkedin.com/in/firstnamelastname`.
- **Recommendations:** ask specific people for specific things ("Could you mention the checkout rebuild and what it did to conversion?"), never LinkedIn's generic request. Writing one for someone else: `formats.md` §5.

## 7. AI-search visibility (would ChatGPT, Claude or Perplexity name the user?)

LinkedIn is among the most-cited sources for professional questions in AI answers, so the profile and posts are the biggest lever. Start from the user's **core expertise claim** in one sentence; score everything against it.

**Presence:** posted on the core topic in the last 30 days · a body of posts on it, not one-offs · long-form under their name (articles, newsletter, blog) · posts that answer real questions people ask.
**Consistency:** the same name spelling everywhere · the same niche wording on every platform (if LinkedIn says "growth marketing" and the site says "demand gen", the association splits) · the headline names the niche in the words a buyer would type, not a clever tagline · one canonical link hub.
**Citability:** mentions on pages the user doesn't control (podcasts, guest posts, events, directories, press) · a crawlable personal site with name + niche + proof · a public, logged-out-visible profile · the strongest proof at a stable public URL.

Verdict: **Invisible** (ship presence: 30 days of posts on the core topic + one long-form piece) · **Fragments** (unify wording, earn 2-3 independent mentions) · **Citable** (keep compounding). Never claim what an AI tool "currently says" about the user unless you actually searched it; otherwise frame the checks as self-audit questions.

## Never

- Invent a metric, client, title or credential. Leave `[NUMBER?]` / `[CLIENT?]` for the user.
- Copy someone else's About structure word for word.
- Use "passionate", "driven professional", "results-oriented", "seasoned", "thought leader".
- Edit the live profile yourself. The user pastes the approved text (or approves one browser action at a time, `automation.md`).
