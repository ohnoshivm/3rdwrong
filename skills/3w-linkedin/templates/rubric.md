---
title: "Rubric"
type: guide
status: experimental
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
---

# Rubric

The author's own rules for how their LinkedIn writing reads. Every draft is checked against the active rules: `severe` rules are hard (the draft can't ship with a violation), `mild` ones are worth fixing.

**Rules are added only after the author says yes to that specific rule.** Proposals go to `rubric-pending.md` first. The author can edit or delete any rule by hand. To retire a rule without losing its history, change `active` to `retired` on its heading line and add a new dated rule if it's replaced.

Sources: `edit` (they changed a draft) · `complaint` (they objected to one) · `analysis` (read off posts they wrote by hand) · `choice` (a pattern in which hooks they pick).

Format:

    ## R-001 · active
    - rule: No question as the first line
    - severity: severe
    - source: edit
    - date: 2026-11-30
    - evidence: changed "Ever wondered why…?" to "We lost 3 clients in March."

<!-- Rules start below. -->

---

## rubric-pending.md (separate file, same folder)

Proposed rules waiting for a yes. Keep what the text shows apart from what you think it means.

    ## P-001 · pending
    - proposed rule: Never use "journey"
    - observed: deleted "journey" from 3 of the last 4 approved drafts
    - guess: finds it corporate
    - severity: mild
    - source: edit
    - date: 2026-12-09

On "yes P-001": move it to `rubric.md` as the next R-number with today's date. On "no": mark it `rejected` and don't propose it again.
