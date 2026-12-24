# Liquid glass

A small WebGL2 scene for websites. Every picture or line you hand it is drawn on one fixed canvas, so a water effect
under the cursor can bend all of them together. The page's HTML keeps the layout, the words and a full fallback.

**Status:** experimental. Copy the files into a project; there is no package to install.

| File | What it does |
| --- | --- |
| `gl.ts` | WebGL2 helpers: shader programs built without blocking, textures, queued picture uploads |
| `fluid.ts` | The water: a fixed-step simulation that goes to sleep when it settles |
| `stage.ts` | The one scene: runs the layers, the water, resizing, tab hiding and lost contexts |
| `lettering.py` | Turns lines of text in a font into outlines, so a title needs no web font to load |

`motion/react` (the Motion library) is the only dependency. It supplies the shared frame loop.

## Use it

Put one fixed, full-window canvas behind the content, with `aria-hidden="true"` and `pointer-events: none`.

```tsx
import { createStage, registerLayer } from './stage';

const unregister = registerLayer('hero', (gl, wake) => {
  // Build your textures and programs here; call wake() when a picture arrives.
  return {
    order: 1,
    update: (scene) => ({ shown: true, busy: false }),
    draw: (scene) => { /* draw with premultiplied alpha */ },
    dispose: () => { /* delete what you made */ },
  };
});

const stage = createStage(canvas); // null when the browser has no WebGL2
stage?.setLiquid(!matchMedia('(prefers-reduced-motion: reduce)').matches);

// On unmount:
unregister();
stage?.dispose();
```

- A page can have one stage at a time. Layers may register before it exists.
- `busy: true` asks for another frame. When no layer is busy and the water is still, the loop stops.
- The scene reads the theme from a `dark` class on `<html>`. Set `data-ground="dark"` or `"light"` there to override it.
- The water needs a float colour buffer. Without one, the layers still draw and the water is skipped.

## What you must handle

- **Reduced motion.** The stage does not check the setting. Switch the water off as shown, and keep your layers still.
- **Fallback.** Hide an HTML picture only after its layer has drawn, and show it again in `dispose`. The stage disposes
  every layer when the browser loses the WebGL context.
- **Speed.** Measure on real devices against the bar in the [agent build loop](../../methods/agent-build-loop.md).

## Lettering

```bash
uv run -q --with fonttools --with brotli python lettering.py FONT "Title" \
  --lines "FIRST LINE" "SECOND LINE" --out lettering.ts
```

Add `--axes wght=900,wdth=125` for a variable font and `--track -0.01` for spacing. The file holds one SVG path for each
letter, in em units with the baseline at 0. Check that the font's licence allows outlines on a website before you publish
them. Keep the real words in the HTML for screen readers and search engines. No font is included here.
