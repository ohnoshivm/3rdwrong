---
title: LinkedIn
type: tool-card
status: proposed
owner: founder
last_reviewed: 2026-12-25
tool_id: skill:3w-linkedin
department: marketing
sub_department: content-social
job: social-copy
role: specialist
trigger: "Use for any LinkedIn work: posts, ideas, plans, comments, messages, profile or analytics."
kind: repo-skill
availability: repo
distribution: repo
source: skills/3w-linkedin/SKILL.md
invoke: "3w-linkedin skill"
pairs_with: [skill:social-creative-builder, skill:3w-awards-submission]
---
# LinkedIn

One skill for all LinkedIn work. It sharpens the author's own words and never publishes without a yes on the exact text. The skill is experimental.

## What it does

- Turns a rough draft or idea into one better post.
- Finds angles and plans a week of content.
- Checks hooks and removes signs of AI writing.
- Drafts comments, replies and messages, and reviews a profile or its analytics.

## When to use

- When the author has a draft, a note or an idea for LinkedIn.
- When a profile, page or post needs a review.

## When not to use

- Other platforms.
- Bulk messages, automated likes or comments, or scraping.

## Inputs it needs

- The author's words, even if rough.
- Real facts, numbers and stories; the skill does not invent them.
- A private memory folder outside this repository.

## How to run it

1. Paste the draft or idea.
2. Read the rewrite and correct anything that is not true or not in your voice.
3. Approve the exact text before anything is posted.

```text
Use the 3w-linkedin skill on this draft: {{text}}. Keep my voice and my facts. Give me one better version and tell me what you changed. Do not post it.
```

## What good output looks like

- It sounds like the author and says one clear thing.
- Every number and story came from the author.

## Quality checks

- [ ] `li_check.py` has been run on the final text.
- [ ] No invented result, client or quote.
- [ ] The author approved the exact text.

## Pairs with

- `skill:social-creative-builder`: visuals for a post.
- `skill:3w-awards-submission`: award news worth sharing.

## Limits and cautions

- Experimental. Advice on reach and formats changes, so check current platform guidance.
- Voice notes and story banks are personal data: keep them out of Git.
- It builds on eleven MIT projects, listed in its credits.
