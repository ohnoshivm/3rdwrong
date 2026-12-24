---
title: "Algorithm, formats, limits and specs (2026)"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Algorithm, formats, limits and specs (2026)

Everything here is someone else's measurement of someone else's corpus. It is directional, it shifts quarterly, and it **always loses** to truth, the author's own rules, and the author's own data (see `rules.md`). Where two sources disagree, both numbers are shown and a working default is chosen.

## What the ranker rewards (the engine)

LinkedIn ranks on **dwell time** and **meaningful early comments**. Most other rules serve those two.

| Signal | Reported weight | Notes |
| --- | --- | --- |
| Save | ~5x a like, ~2x a comment | Checklists, frameworks, templates are save magnets. 200 saves ≈ 4x the reach of 1,000 likes. |
| Comment >10-15 words | ~3x a like | Comments under 10 words ≈ near zero. Depth and new concepts count, not volume. |
| Comment-to-comment threads | strong quality signal | Three distinct professional perspectives beat ten "great post!". |
| Author reply to a commenter | fresh ranker signal each time | First reply within 90 min ≈ +90% thread boost; replying to every comment in hour 1 ≈ 2x distribution. |
| Share/repost | ~2x a like | |
| Dwell time | 31-60 s sweet spot | A "see more" click is positive; click + abandon in <3 s is a clickbait penalty. |
| Like/reaction | 1x baseline, weakest | |

Source note: 360Brew paper (arXiv 2501.16450), AuthoredUp 2026, van der Blom Algorithm Insights 2026, Trust Insights Q1 2026. Weights are reported, not officially confirmed.

**Topic consistency.** 360Brew classifies you semantically. It has to be able to say what you're the person for; scattering across unrelated topics suppresses out-of-network distribution. Stay inside 3-5 pillars (`content-strategy.md`).

**Relevance over recency.** Posts now surface for days or weeks via suggested posts, so quality compounds and volume doesn't.

**People over pages.** Personal profiles get ~65% of feed allocation, company pages ~1-5%. Employee posts get ~8x the engagement and 6-8x the reach of brand-page posts.

## The golden hour

- The first **60-90 minutes** decide most of a post's distribution.
- 3+ substantive comments in the first 30 min trigger a second test wave.
- **Routine:** 15 min before posting, leave 3-5 substantive comments on target accounts → post in the audience's window → reply to **every** comment for 60-90 min, each reply adding something and often ending on a question → come back at the 3-hour mark → keep answering for days.
- Author replies within the first hour ≈ +35% visibility.

## Format hierarchy

| Format | Effect | Rules |
| --- | --- | --- |
| Document/PDF carousel | 1.7-2.3x reach vs single image; ~6x engagement vs text | 6-9 slides (up to 10-12), <12-25 words per slide, 1080×1350 or 1080×1080, uploaded as **PDF** (max 300 pages / 100 MB). See `formats.md`. |
| Multi-image (3-4 real personal photos) | ~6.6% engagement, highest of any format | Real photos only, never stock. |
| Native video | 1.4-1.8x, but reach −35% YoY in 2026; watch time +36% YoY, own discovery feed | 30-90 s, vertical 9:16, captions mandatory (85% watch muted), visual hook in the first 3 s, **native upload only** (a YouTube link kills reach). |
| Text-only | 1.0-1.3x | The workhorse for story and opinion. |
| Poll | ~+206% reach vs an average post, weak follower conversion | Use sparingly; it burns trust if overused. 140-char question, 30-char options. |
| Single image | 0.7x, now underperforms text by ~30% | Use only when the image *is* the proof (a chart, a screenshot). |
| Native article | ~1.2-1.4x vs a text post + Google indexing | Evergreen reference, not timely takes. |
| Newsletter | notification + email to subscribers; LinkedIn prompts your network at launch | Best owned-audience feature. Launch at ~1k+ followers with a repeatable theme. |
| External link in body | 0.4-0.6x (−40 to −60%) | Put the link in the **first comment** ("Source below", "Link in the first comment"), or post link-free. |

## Length

| Source | Sweet spot |
| --- | --- |
| sergebulaev (AuthoredUp, 360Brew) | 900-1,300 chars default; 1,500-1,900 long-form if every 1-2 sentences break and the story pays off |
| AuthoredUp 3M posts | 1,000+ chars = 1.18x reach; 20+ sentences = 1.14x |
| social-media-skills consensus | 1,800-2,100 chars *if it earns the read* |

**Working default:** 900-1,300 for a standard post, 1,300-2,000 for story or framework posts, never past 3,000 (the hard limit). **The length the user asks for wins.** Under 400 chars works only for established voices with a sharp observation.

**Vary length across the week.** Five posts in a row at near-identical lengths reads as automation to the feed and to readers. Aim for a spread (a 300-char observation, a 1,200-char story, a 1,900-char framework).

## Hashtags

Sources disagree: sergebulaev says **0 hashtags performs as well as or better than 5+** (360Brew matches meaning, not tags), with 1-3 niche tags (<50k posts) giving ~5% lift. social-media-skills says 3-5. **Default: 0-3 niche hashtags at the end of the post, never mid-sentence.** 5+ correlates with spam patterns.

## Cadence and timing

- **3-5 posts/week, max 1 per day.** A second same-day post cannibalizes the first's golden hour (360Brew deprioritizes 2+/day). Consistency beats bursts: 2-3x a week at an ordinary time beats sporadic posts at the perfect time.
- **Starting windows** (no data yet): Tue-Thu, 7:30-10:00 in the audience's timezone. US B2B: Tue 8:00 ET, Wed 10:00 ET. EU: Tue/Wed 7:00-8:30 CET. India: Tue-Thu 9:00-11:00 IST. Avoid Monday before 9, Friday after 2 pm, and weekends (B2B reach −30-50%).
- **Find the author's own window:** rotate 3 candidate slots for 4-6 weeks, log first-hour impressions per post with day, time and format, compare only like-for-like formats. After 12-15 posts their top window is visible and beats any chart.

## Penalties and the 2026 crackdown

- **Engagement bait** ("Comment YES", "Agree? 👇", "Like for part 2", "Tag someone who needs this") is the named target of LinkedIn's March 2026 authenticity update. Since July 2026 readers can report "AI slop", which cuts a flagged post's views by roughly 40%. A **specific, experience-anchored question** is the safe replacement.
- **Pods and coordinated engagement:** detected via 15+ comments landing inside 90 seconds, the same accounts engaging at the same minute daily, or identical patterns on every post. Penalty: reach cut 60-90% for 3-14 days; recovery 6-8 weeks. One creator dropped from 8,500 to 340 impressions overnight. **Never join or simulate a pod.**
- **Recycled reply templates** on your own post are caught by lexical-similarity checks. Every reply must be distinct.
- LinkedIn's terms allow it to **rate-limit comments per member**, and mass automation risks restriction.
- **Viewer tolerance:** if people keep scrolling past your posts, distribution collapses even among followers.
- **Edits:** edits in the first 3 hours trigger re-evaluation; changing >20% of the text resets distribution. Fix only typos in the first 90 min.
- Mass-tagging, bought followers, and "broetry" (one dramatic fragment per line for fake profundity) are corrosive.

## Hard limits (characters)

| Field | Limit | Practical target |
| --- | --- | --- |
| Post | 3,000 | hook inside the first **140** (mobile fold; ~210 desktop; line breaks count) |
| Comment | 1,250 | 200-350 chars / 25-40 words for most comments |
| Headline | 220 | front-load the first ~65-70 (search and bylines truncate there) |
| About | 2,600 | first ~3 lines (~265-300 chars) are visible before "see more" |
| First / last name | 20 / 40 | no keywords or emoji in name fields |
| Article headline / body | 100 / 110,000 | |
| Connection note | 200 per LinkedIn Help as cited by BeReach (2026-10-29); older sources say 300 | write to **200**; free accounts get only ~3 notes a month (`outreach.md`) |
| DM | 8,000 | short; see `outreach.md` |
| InMail | 200 subject / 2,000 body | |
| Poll | 140 question / 30 per option | 2-4 options |
| Company tagline / description | 120 / 2,000 | |
| Custom profile URL | 3-100 | linkedin.com/in/firstname-lastname |

Count exactly (`python3 scripts/li_check.py --file draft.txt` or `printf %s "$t" | wc -m`) and report against the field: "1,847 / 3,000. Hook ends at char 122, inside the mobile fold."

## Image sizes

| Surface | Size (px) | Crop rule |
| --- | --- | --- |
| Profile photo | 400×400 minimum | Shown as a circle; keep the face centered |
| Personal banner | 1584×396 (4:1) | The profile photo covers the bottom-left on desktop; mobile crops the sides. Keep content in the **middle 60%, upper two-thirds, right of center** |
| Post image | 1200×627 recommended; 1080×1080 and 1080×1350 work | Portrait takes more feed height on mobile. Off-ratio images get center-cropped |
| Carousel | 1080×1350 or 1080×1080, as a PDF | |
| Article cover | 1920×1080 | 16:9 |
| Company logo / cover | 300×300 / 1128×191 | |
| Event banner | 1600×900 | |

Specs change without notice; verify in the upload dialog when pixel-exact matters.

## Network mechanics

- **Connections:** hard cap 30,000. Invites are throttled to roughly 100 per week, and unanswered invites pile up as a spam signal (withdraw stale ones after ~3 weeks).
- **Followers:** unlimited. Switch the profile's primary button to **Follow** once inbound interest outpaces outbound connecting (usually a few thousand followers).
- **Creator mode was retired in 2024**; its features are default for everyone.
- **SSI** (linkedin.com/sales/ssi, four pillars × 25): a directional health check, never a KPI.
- **Top Voice** (blue) is invite-only; the collaborative-article gold badge was retired. Don't chase either.

## Formatting for the feed

- 1-2 sentence paragraphs, one blank line between. Whitespace is the only structure a post has.
- **Clean pasted text** (from Docs, Word or Notion): strip zero-width characters (U+200B/C/D, U+FEFF), normalize non-breaking and exotic spaces (U+00A0, U+2000-200A, U+202F, U+3000), collapse 3+ newlines to one blank line, trim trailing spaces, and use one bullet style. `scripts/li_check.py --clean` does all of this and reports what it removed.
- **Unicode bold** (U+1D400 block) fakes emphasis. Use it for **1-2 moments per post at most**: screen readers spell it letter by letter, search may not match it, and old devices show boxes. Never bold a whole paragraph. Unicode italic clashes with LinkedIn's sans-serif font; prefer bold.
- No markdown: LinkedIn shows `**` and `#` literally.

## Mobile fold preview (run before every post ships)

Show the literal cut at ~140 (mobile) and ~210 (desktop) characters with "…see more", and flag:

- **mid-idea cut**: the visible fragment ends before the hook lands. This is fatal.
- **line-break burn**: early blank lines or one-word lines eating the fold budget.
- **mid-word cut**: cosmetic.

Verdict per view: survives / dies, plus the one edit that fixes it (usually moving the most interesting sentence into the first 140 chars).

## Benchmarks (calibrate before blaming the algorithm)

Compare a post to **the author's own median of their last 20+ posts** first; use population bands only when there is no history.

| Followers | Expected engagement rate (impressions-based) |
| --- | --- |
| 1K-5K | 4-8% |
| 5K-10K | 3-5% |
| 10K-50K | 2-4% |
| 50K+ | 1-3% |

Engagement rate = (reactions + comments + reposts) / impressions × 100. Follower-based rates run much lower; never compare one against the other's benchmarks. Under ~500 impressions the rate is noise. Full analytics method: `analytics.md`.
