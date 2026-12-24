"""Turn a font file into title outlines, so the title needs no web font to load.

uv run -q --with fonttools --with brotli python lettering.py FONT "Name for the comment" --lines "FIRST LINE" "SECOND LINE" --out lettering.ts [--axes wght=900,wdth=125] [--track -0.01]
"""
import argparse, json, re
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

a = argparse.ArgumentParser(); a.add_argument("font"); a.add_argument("name"); a.add_argument("--axes", default=""); a.add_argument("--track", type=float, default=-0.01)
a.add_argument("--lines", nargs="+", required=True); a.add_argument("--out", required=True); a = a.parse_args()

font = TTFont(a.font)
if "fvar" in font:
    want = {k: float(v) for k, v in (p.split("=") for p in a.axes.split(",") if p)}
    font = instancer.instantiateVariableFont(font, {x.axisTag: want.get(x.axisTag, x.defaultValue) for x in font["fvar"].axes})
em, glyphs, cmap = font["head"].unitsPerEm, font.getGlyphSet(), font.getBestCmap()

def bounds(ch):
    pen = BoundsPen(glyphs); glyphs[cmap[ord(ch)]].draw(pen); return pen.bounds

def path(ch, dx):
    pen = SVGPathPen(glyphs, lambda v: f"{round(v, 4):g}")
    glyphs[cmap[ord(ch)]].draw(TransformPen(pen, (1 / em, 0, 0, -1 / em, -dx / em, 0)))
    return pen.getCommands()

def kerning():
    """Pair kerning from GPOS, the plain two-letter kind."""
    pairs = {}
    if "GPOS" not in font: return pairs
    table = font["GPOS"].table; letters = {cmap[ord(c)] for l in a.lines for c in l if c != " "}
    wanted = {i for f in table.FeatureList.FeatureRecord if f.FeatureTag == "kern" for i in f.Feature.LookupListIndex}
    for i in sorted(wanted):
        done = set()
        for sub in table.LookupList.Lookup[i].SubTable:
            sub = getattr(sub, "ExtSubTable", sub)
            if sub.LookupType != 2: continue
            cover = sub.Coverage.glyphs
            for left in letters & set(cover):
                for right in letters:
                    if (left, right) in done: continue
                    v = None
                    if sub.Format == 1:
                        v = next((r.Value1 for r in sub.PairSet[cover.index(left)].PairValueRecord if r.SecondGlyph == right), None)
                        if v is None: continue
                    else:
                        v = sub.Class1Record[sub.ClassDef1.classDefs.get(left, 0)].Class2Record[sub.ClassDef2.classDefs.get(right, 0)].Value1
                    done.add((left, right)); pairs[left, right] = pairs.get((left, right), 0) + (getattr(v, "XAdvance", 0) or 0)
    return pairs

kern, r, cap, over, gaps, lines = kerning(), (lambda v: round(v, 4)), bounds("H")[3], 0, [], []
for text in a.lines:
    x, words, end = 0, [], None
    for word in text.split(" "):
        letters = []
        for i, ch in enumerate(word):
            if i: x += kern.get((cmap[ord(word[i - 1])], cmap[ord(ch)]), 0)
            b = bounds(ch); letters.append((x + b[0], b, ch)); over = max(over, b[3] - cap, -b[1]); x += glyphs[cmap[ord(ch)]].width + a.track * em
        start, stop = letters[0][0], max(l[0] + l[1][2] - l[1][0] for l in letters)
        if end is not None: gaps.append(start - end)
        end = stop; x += glyphs[cmap[32]].width + a.track * em
        words.append({"text": word, "width": r((stop - start) / em), "letters": [{"x": r((p - start) / em), "width": r((b[2] - b[0]) / em), "path": path(c, b[0])} for p, b, c in letters]})
    lines.append({"text": text, "words": words})
data = {"cap": r(cap / em), "over": r(over / em + .004), "space": r(sum(gaps) / max(len(gaps), 1) / em), "lines": lines}
open(a.out, "w").write(f"// {a.name}\n// Made by lettering.py: outlines in em, baseline at 0, so nothing extra loads before the opening.\nexport const LETTERING = {json.dumps(data, indent=1)};\n")
print({k: v for k, v in data.items() if k != "lines"}, [(w["text"], w["width"]) for l in lines for w in l["words"]], "kerned pairs", sum(1 for v in kern.values() if v))
