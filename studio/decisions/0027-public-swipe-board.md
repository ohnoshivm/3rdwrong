---
id: D-0027
title: Publish the swipe board with clips and images
type: decision
status: approved
date: 2026-12-25
owner: founder
last_reviewed: 2026-12-25
approved_by: founder
approved_on: 2026-12-25
approval_source: founder choice "Public repo anyway", after being told the takedown and history risks, 3RDWRONG working session, 2026-12-25
---

# D-0027: Publish the swipe board with clips and images

## Decision

Keep the reference clips, images and notes collected for the 3RDWRONG website in
this public repository, under [`taste/swipe-board/`](../../taste/swipe-board/README.md).

This is the only exception to the "notes and links only" rule in
[the taste guide](../../taste/README.md). The [Taste Graph](0020-taste-graph.md)
still keeps its captures on the founder's Mac.

## Status

Approved by the founder on 2026-12-25. The approval covers short clips, images
and notes in that one folder. It does not cover full-length recordings, site
code, fonts or downloaded asset files.

## Rationale

**Interpretation** — A motion reference is hard to learn from as a link: sites
change, and some go offline. A short clip beside a note shows the exact moment.

## Alternatives considered

- **Private repository, linked from the swipe file:** recommended to the
  founder, because it keeps every clip with no public copying. Not chosen.
- **Links and notes only:** the earlier rule. Not chosen.

## Evidence

**Documented** — Founder instruction, 25 December 2026: add the websites to the
swipe file, and add the recordings, images and notes to the repository.

**Unknown** — Whether each owner would agree. Nobody was asked. The founder's
approval gives us no rights over someone else's work.

## Consequences

- Every entry names its maker and links to the original.
- The MIT and CC BY 4.0 licences do not cover these files. See
  [Licensing](../../LICENSING.md#third-party-and-excluded-material).
- An owner may ask for a file to be removed. Deleting it does not recall forks,
  downloads or the Git history.
- The repository grows by the size of the media, for everyone who clones it.

## Revision triggers

Review on the first removal request, if the folder passes 200 MB, or if the
studio wants full-length recordings in the repository.
