---
title: "Igloo — studio teardown"
type: research
status: reference
owner: founder
last_reviewed: 2026-12-25
review_every_days: 180
sources:
  - title: "Igloo Inc. — original website"
    url: https://www.igloo.inc
    accessed: 2026-11-15
---
# Igloo — studio teardown

**Scope:** a short study of the visual system, motion, engineering and visitor journey of the Igloo Inc. website, made by the studio Abeto. The source capture was made on 2026-11-15; this is a dated reference, not a current-site audit. See the [original site](https://www.igloo.inc).

## Visual system

The site shows one cold world in blue-grey, close to monochrome, with a single strong light. Because so little else is bright, the highlight reads as ice and not as a filter. Small monospace labels, number tags and thin connector lines sit over the scene like readings from an instrument. Bloom, colour grading, slight colour fringing and grain hold the separate scenes together as one film.

## Motion and animation

Scroll moves a camera through three stacked scenes: an ice shelter, a shaft of project cubes and a portal. The end joins the start, so the journey loops. The shelter breaks apart block by block as the visitor scrolls, which makes it feel handled and not merely played. When scrolling stops, the view settles on the nearest resting point after a short pause. Labels arrive through scrambled characters, and at scene borders two scenes render together with a distortion tied to scroll speed. Wind and tones are mixed by scroll position, with sound off at first.

## Technical approach

The capture showed a Vite build using Three.js r165. Nearly everything, including the interface text, is drawn on one canvas; text uses distance-field fonts in a separate flat scene. Textures are GPU-compressed and decoding runs in workers, which suits a scene this heavy. The cost is large: the captured page had no readable HTML content, so assistive technology, search engines and visitors without WebGL received almost nothing.

## Visitor journey

There is no loud navigation. The first view asks for one action, scrolling, and rewards it at once. The visitor passes from the company's symbol to its projects and then to a closing portal. Focus is the strength of this path. Its weakness is control: finding one fact or returning to one project depends on moving through the scene.

## What to learn

- Give the visitor one clear input and make each part of the scene answer it.
- Keep the palette narrow so that one light or one colour can carry the drama.
- Tie an object's change to scroll when the visitor should feel they are inspecting it.
- Treat type, sound and transitions as parts of the same world.
- Compress textures and move decoding off the main thread before adding more detail.

## What not to copy

Do not reproduce the ice shelter, cubes, portal, label treatment, camera path, sound or loop. Do not accept a canvas without real HTML: keep the words, links and headings in the page, support the keyboard and reduced motion, and give a version that works without WebGL.
