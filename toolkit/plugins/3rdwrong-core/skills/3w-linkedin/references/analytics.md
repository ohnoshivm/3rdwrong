---
title: "Analytics: pre-publish critique, post review, viral-post teardown, performance review, growth math"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Analytics: pre-publish critique, post review, viral-post teardown, performance review, growth math

**Data first.** Every conclusion here cites the numbers it rests on. Benchmarks below are rules of thumb from practitioners, not official LinkedIn figures: use them for orientation, never as verdicts. Say how big the sample is and what it can't show.

## 1. What to measure

| Signal | Why it matters | Where |
| --- | --- | --- |
| **Saves** | strongest quality signal (~5x a like) | post analytics |
| **Comments 10+ words**, and author replies | conversation, the ranker's main lever, and the path to leads | the thread |
| **Shares with a take** | reach into new networks | post analytics |
| Reactions | weakest signal | post analytics |
| **First-hour impressions** | cleanest timing signal (24-hour totals mix timing with content) | log it at the 60-minute mark |
| Impressions, members reached, 7-day total | distribution | post analytics |
| **Profile views, follows, connection requests that week** | whether posts convert | dashboard |
| **DMs and inbound conversations** | the business result | inbox / `outreach.md` log |
| Who engaged (ICP fit) | whether the right people are reading | the engager list |

**Followers are a lagging metric.** Comments, DMs, profile views and conversations move first. If the user's goal is business, track those and pipeline over follower count.

### Engagement rate

- Impressions-based (default): `(reactions + comments + reposts) ÷ impressions`. Rough bands: under 2% low (the hook or topic didn't earn a stop) · 2-5% solid · 5-8% strong · 8%+ exceptional, study it.
- Follower-based (when impressions aren't visible, e.g. someone else's post): `÷ followers`. Runs lower; don't compare it to the impressions-based number.
- Comments weigh more than reactions: 10 comments + 20 reactions beats 3 comments + 80 reactions.
- **Under ~500 impressions the rate is noise.** Compare trends across several posts.

## 2. Pre-publish critique (a draft, before posting)

Score 1-5 each: **Hook** (do lines 1-2 stop the scroll with no context?) · **Structure** (scannable on a phone?) · **Specificity** (real names, numbers, moments?) · **Voice** (sounds like the user or an LLM? run `li_check.py` and `humanizer.md`) · **Payoff** (does the body deliver the hook's promise?) · **CTA** (earns the action, or "Thoughts?").

Output: scores with one line each → the **2 most impactful fixes** (not six) → a rewrite of the weakest section (before → after) → verdict: **publish as is** (4+ everywhere) / **publish after 5-minute fixes** / **rewrite** / **kill**. Spicy drafts also get the hot-take check (`formats.md` §7).

## 3. Reviewing one published post

Ask for: impressions, reactions, comments, reposts, saves, profile views from it, day/time/format, and the user's usual numbers for comparison. Then:

- Compare with the user's **own median**, not internet benchmarks.
- Read the comments: how many are substantive, who wrote them (ICP, peers, strangers), which questions came up (new post ideas).
- Separate what the content did from what timing or luck did. One post proves nothing; say what to test next.
- Log it in `log.md` (date, format, pillar, hook type, length, first-hour and 7-day numbers).

## 4. Why did that post work? (someone else's, or the user's own outlier)

Score 7 dimensions: hook · structure · emotional driver (curiosity, anger, validation, hope, status, fear) · specificity · audience match · CTA · format. Then:

1. Name the **2-3 levers that did the heavy lifting**, each with a quote from the post.
2. Say what **didn't** matter (length, emojis, time of day…).
3. **Be honest when it worked because of who the author is**, not what they wrote. Reach is very uneven on LinkedIn.
4. Strip it to a reusable skeleton (hook → setup → twist → payoff → CTA) with placeholders, and suggest 3 topics from the user's world that fit. Structure only, never their wording or story.
5. Save the hook pattern to the swipe file (`content-strategy.md` §7).

## 5. Performance review (monthly or quarterly)

**Needs at least ~4 weeks of consistent posting.** Less than that, say the sample is too small and wait. Best input: the Creator dashboard export (Analytics → Content → Export) or `log.md`.

1. **Cluster the posts** by pillar · format · hook type · length (short < 800, medium 800-1,500, long 1,500+) · closing pattern · day/time.
2. **Use the median, not the mean** (one viral post wrecks averages). For each cluster: median engagement rate, substantive comments, saves, who engaged.
3. **A pattern counts only if** it shows up 3+ times, the effect is big (roughly 50%+ above or below the user's median) and it isn't one post that travelled for unrelated reasons.
4. Look at both ends: what the top outliers share (do more) and what the bottom ones share (drop it). Be honest about both.
5. Tie it to the goal: **visibility** → impressions and rate · **leads** → profile visits → DMs → calls · **hiring** → follower and comment quality · **community** → comment depth and repeat commenters.
6. End with **3 actions for next month**, not 10, and update `pillars.md`, `log.md` and, with the user's yes, `rubric.md`.

Template:

```text
Period · posts analysed · median engagement rate · trend (growing / flat / declining)
WHAT'S WORKING     pattern · N posts · median vs overall · example
WHAT'S NOT         pattern · N posts · median vs overall
WHAT WE CAN'T TELL YET   (sample too small, confounded by timing, etc.)
3 ACTIONS FOR NEXT MONTH
```

**Find the user's best time:** rotate deliberately across 2-3 candidate windows for 4-6 weeks, log first-hour impressions with day/time/format, compare within the same format. After 12-15 posts their own window usually shows, and it beats any published chart. **Consistency beats timing**: if they're not yet posting reliably, fix that first.

## 6. Who engaged (ICP read of a post's audience)

From the engager list (pasted, exported, or read with an approved tool): parse title, company, seniority. **Score ICP fit only against an ICP the user gave you; never invent one.** Tiers: **Peer** (similar stage, same niche) · **Aspirational** (senior, larger, adjacent) · **Prospect** (ICP title at an ICP company) · Other. Actions: follow back peers who post · put aspirational people on the comment bench (`engagement.md` §4) · prospects go to the warm-lead flow (`outreach.md` §7). People who engaged with 2+ posts are the highest-intent signal.

## 7. Follower growth math

- Monthly rate from history: `r = (new − old) ÷ old`.
- Projection: `followers(n) = current × (1 + r)^n`. Months to a milestone: `n = ln(target ÷ current) ÷ ln(1 + r)`.
- Show a small table (3, 6, 12, 24 months + milestone dates) phrased "at your current rate", never as a promise.
- Caveats to deliver with it: growth comes in spikes and plateaus, not a smooth curve · followers lag comments, DMs and profile views · consistency changes the slope more than any tactic; a jump from 1 post a month to 3 a week makes the old rate an underestimate, but only if sustained.

## 8. The weekly review (15 minutes, Friday or Monday)

1. Fill in the week's numbers in `log.md`.
2. Top post and bottom post: one sentence each on why.
3. Comment log: which bench accounts replied, which templates earned author replies (`engagement.md` §5).
4. Outreach: accepted-not-written (should be 0), replies, conversations (`outreach.md` §11).
5. One change for next week. Propose rubric changes to `rubric-pending.md`; promote only on the user's yes.
