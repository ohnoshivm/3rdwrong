#!/usr/bin/env python3
"""li_check.py: deterministic pre-publish checks for LinkedIn text.

Standard library only. Reads a draft, reports length against the field limit,
the mobile/desktop fold, and the mechanical AI tells described in
references/humanizer.md. Structural rewrites stay a human/agent job: this
script flags, it does not rewrite meaning.

Usage:
  python3 li_check.py --file draft.txt                 # audit a post
  python3 li_check.py --file c.txt --field comment     # other fields
  python3 li_check.py --file draft.txt --clean         # also print cleaned text
  python3 li_check.py --file draft.txt --dashes        # author uses em dashes: allow ~1/100 words
  cat draft.txt | python3 li_check.py                  # stdin
  python3 li_check.py --file draft.txt --json          # machine-readable

Exit code: 0 PASS, 1 REVIEW, 2 FAIL.
"""
import argparse
import json
import re
import sys
import unicodedata

LIMITS = {  # field: (hard limit, practical target or None)
    "post": (3000, None),
    "comment": (1250, 350),
    "headline": (220, 65),
    "about": (2600, None),
    "connection": (300, 200),
    "dm": (8000, 600),
    "inmail": (2000, None),
    "poll-question": (140, None),
    "article-title": (100, None),
}

INVISIBLE_DELETE = {
    "​": "zero-width space", "‌": "zero-width non-joiner", "‍": "zero-width joiner",
    "⁠": "word joiner", "﻿": "BOM", "­": "soft hyphen", "᠎": "mongolian vowel sep",
    "؜": "arabic letter mark", "‎": "LTR mark", "‏": "RTL mark",
}
SPACE_LIKE = "           　"

VOCAB = (
    r"significant(?:ly)?|crucial(?:ly)?|notably|particularly|comprehensive|insights?|robust|"
    r"leverag(?:e|es|ed|ing)|foster(?:s|ed|ing)?|landscape|nuanced|multifaceted|holistic|"
    r"streamlin(?:e|es|ed|ing)|elevat(?:e|es|ed|ing)|empower(?:s|ed|ing)?|utiliz(?:e|es|ed|ing)|"
    r"facilitat(?:e|es|ed|ing)|harness(?:es|ed|ing)?|unlock(?:s|ed|ing)?|navigat(?:e|es|ed|ing)|"
    r"seamless(?:ly)?|ecosystem|spearhead(?:s|ed|ing)?|underscor(?:e|es|ed|ing)|showcas(?:e|es|ed|ing)|"
    r"embark(?:s|ed|ing)?|curat(?:e|es|ed|ing)|amplif(?:y|ies|ied|ying)|revolutioniz(?:e|es|ed|ing)|"
    r"transformative|pivotal|vital|cutting-edge|game-chang(?:ing|er)|groundbreaking|unparalleled|"
    r"invaluable|meticulous(?:ly)?|myriad|bespoke|innovative|profound|remarkable|compelling|vibrant|"
    r"fundamentally|essentially|ultimately|arguably|undoubtedly|moreover|furthermore|additionally|"
    r"consequently|delv(?:e|es|ed|ing)|tapestry|realm|intricate|journey|paradigm|cultivat(?:e|es|ed|ing)|"
    r"testament|beacon|cornerstone|synergy|plethora|quietly|load-bearing|north star|"
    r"doing the heavy lifting|built different"
)
DENSITY = {
    "vocab": re.compile(r"\b(?:%s)\b" % VOCAB, re.I),
    "ing_opener": re.compile(r"(?m)^[\s>*\-]*[A-Z][a-z]+ing\b[^.\n]{0,60},"),
    "nominalisation": re.compile(r"\bthe \w+(?:tion|sion|ment|ance|ence|ization|isation) of\b", re.I),
    "x_matters": re.compile(r"(?m)^\w+ matters\.$"),
}
SINGLE_HIT = {
    "reveal bridge": r"(?im)^[\s>*\-]*(the (result|outcome|answer|lesson|catch|kicker|truth|twist)\?|plot twist[:.]|spoiler:)",
    "here's what/how opener": r"(?im)^[\s>*\-]*here'?s (what|how|why|the thing)\b",
    "stop X, start Y": r"(?im)^[\s>*\-]*stop \w[^.\n]{0,40}[.,] ?start\b",
    "negative parallelism": r"(?i)\b(it'?s not (just |only )?(about )?[^,.\n]{1,40}[,;] it'?s|isn'?t [^,.\n]{1,40}[,;] it'?s|not only [^,.\n]{1,40} but( also)?|this isn'?t [^.\n]{1,40}\. this is)\b",
    "sincerity announcement": r"(?im)^[\s>*\-]*(let me be (honest|real|direct|clear)|i'?ll be (honest|real|direct)|honestly\?|real talk|full transparency|not gonna lie|ngl\b|unpopular opinion|can i be (honest|vulnerable)|confession:?)",
    "authority trope": r"(?i)\b(the real question is|at its core|what really matters is|the heart of the matter|the deeper issue)\b",
    "signposting": r"(?i)\b(let'?s dive in|let'?s break (this|it) down|here'?s what you need to know|without further ado)\b",
    "cliche phrase": r"(?i)\b(in today'?s (fast-paced|digital)|in the age of ai|at the end of the day|move the needle|needle-moving|deep dive|paradigm shift|let that sink in|that'?s the real story|food for thought|the future is (here|bright)|it'?s no secret that|picture this|imagine a world where|we'?ve all been there)\b",
    "announcement opener": r"(?im)^[\s>*\-]*(i'?m|i am|we'?re|we are) (so |very )?(excited|thrilled|delighted|honou?red|humbled|proud) to\b",
    "chatbot residue": r"(?i)(i hope this helps|certainly!|great question!|would you like me to|let me know if you)",
    "forensic leakage": r"(?i)(oaicite|contentreference|turn\d+search\d+|attached_file|grok_card|oai_citation|as of my (last|knowledge) )",
    "unfilled placeholder": r"(\[(your [a-z ]+|insert[^\]]*|name|date|topic|company)\]|\[MY TAKE[^\]]*\]|20\d\d-XX-XX)",
    "staccato stack": r"(?m)^(\w+\. ){2,}\w+\.$",
    "no X no Y just Z": r"(?i)\bno \w+[.,] no \w+[.,] (just|only) \w+",
    "pseudo-socratic": r"(?i)\b(why|how)\? (because|simple)\b",
}
SINGLE_HIT = {k: re.compile(v) for k, v in SINGLE_HIT.items()}
CLOSER_BAIT = re.compile(
    r"(?i)(what do you think\??|thoughts\?|agree\??$|agree or disagree\??|who else\??|let me know in the comments|"
    r"drop a comment|tag someone|comment (yes|below|\"?[A-Z]{3,}\"?)|like if you|repost if|smash)")
AI_EMOJI = set("🚀✨♻💡🎯📈🔑💪🔥👇🙌")
URL = re.compile(r"(https?://|www\.)\S+|\b[\w-]+\.(com|io|ai|co|net|org|app|dev)\b(/\S*)?", re.I)
HASHTAG = re.compile(r"(?<!\w)#\w+")
NUMBER = re.compile(r"(?<![\w.])[$€£₹]?\d[\d,.]*\s?(%|x|k|m|h|min|days?|weeks?|months?|years?|hrs?)?", re.I)
WORD = re.compile(r"\b[\w'’-]+\b")


def clean(text):
    report = {}
    for ch, name in INVISIBLE_DELETE.items():
        n = text.count(ch)
        if n:
            report[name] = n
            text = text.replace(ch, "")
    tags = sum(1 for c in text if 0xE0000 <= ord(c) <= 0xE007F)
    if tags:
        report["unicode tag chars"] = tags
        text = "".join(c for c in text if not 0xE0000 <= ord(c) <= 0xE007F)
    other_cf = [c for c in text if unicodedata.category(c) == "Cf" and c not in "⁦⁧⁨⁩"]
    if other_cf:
        report["other format chars"] = len(other_cf)
        text = "".join(c for c in text if c not in other_cf)
    n = sum(text.count(s) for s in SPACE_LIKE)
    if n:
        report["non-standard spaces"] = n
        for s in SPACE_LIKE:
            text = text.replace(s, " ")
    for a, b, label in (("“", '"', "curly quotes"), ("”", '"', "curly quotes"), ("‘", "'", "curly apostrophes"),
                        ("’", "'", "curly apostrophes"), ("…", "...", "ellipsis char")):
        n = text.count(a)
        if n:
            report[label] = report.get(label, 0) + n
            text = text.replace(a, b)
    lines = [ln.rstrip() for ln in text.replace("\r\n", "\n").split("\n")]
    text = "\n".join(lines)
    before = text
    text = re.sub(r"\n{3,}", "\n\n", text).strip("\n")
    if text != before.strip("\n"):
        report["blank-line runs collapsed"] = len(re.findall(r"\n{3,}", before))
    return text, report


def paragraphs(text):
    return [p for p in re.split(r"\n\s*\n", text) if p.strip()]


def sentences(text):
    return [s for s in re.split(r"(?<=[.!?])\s+|\n+", text) if s.strip()]


def fold(text, n):
    cut = text[:n]
    return cut + ("…see more" if len(text) > n else "")


def check(text, field="post", dashes_ok=False):
    issues = []  # (severity, label, detail)
    chars = len(text)
    words = len(WORD.findall(text))
    limit, target = LIMITS[field]
    if chars > limit:
        issues.append(("FAIL", "over hard limit", f"{chars}/{limit} chars"))
    elif target and chars > target:
        sev = "REVIEW" if field in ("connection", "comment") else "NOTE"
        hint = " (only the first ~65 show in search and bylines: front-load)" if field == "headline" else ""
        issues.append((sev, "over practical target", f"{chars} chars, target ≤{target}{hint}"))

    em = text.count("—")
    cap = max(1, min(2, round(words / 100))) if dashes_ok else 0
    if em > cap:
        issues.append(("REVIEW", "em dashes", f"{em} found, cap {cap}: replace excess with comma/colon/parens, never a period"))
    if "–" in text and re.search(r"\s–\s", text):
        issues.append(("REVIEW", "en dash between clauses", f"{len(re.findall(r'\s–\s', text))}"))
    if re.search(r"\s--\s", text):
        issues.append(("REVIEW", "double dash", ""))
    if "**" in text or re.search(r"(?m)^#{1,6} ", text):
        issues.append(("REVIEW", "markdown in text", "LinkedIn shows ** and # literally"))

    for i, p in enumerate(paragraphs(text), 1):
        hits = []
        for name, rx in DENSITY.items():
            hits += [m.group(0) for m in rx.finditer(p)]
        if len(hits) >= 3:
            issues.append(("REVIEW", f"paragraph {i} marker cluster", f"{len(hits)}: {', '.join(hits)} → rewrite paragraph"))
        elif len(hits) == 2:
            issues.append(("NOTE", f"paragraph {i} two markers", f"{', '.join(hits)} → replace the weakest"))

    for name, rx in SINGLE_HIT.items():
        found = [m.group(0).strip() for m in rx.finditer(text)]
        if found:
            sev = "FAIL" if name in ("forensic leakage", "unfilled placeholder", "chatbot residue") else "REVIEW"
            issues.append((sev, name, "; ".join(found[:4])))

    lines = [ln.strip() for ln in text.split("\n") if ln.strip()]
    first = lines[0] if lines else ""
    if field == "post" and first.endswith("?"):
        issues.append(("REVIEW", "question as first line", "−34% median likes: invert to the number that answers it"))
    if field == "post" and re.match(r"(?i)^(in today'?s|have you ever|most people don'?t realize|here'?s a hard truth|let'?s face it)", first):
        issues.append(("REVIEW", "cliché opener", first[:60]))
    if first and first.isupper() and len(first) > 8:
        issues.append(("REVIEW", "all-caps first line", first[:60]))
    tail = " ".join(lines[-2:]) if lines else ""
    bait = CLOSER_BAIT.search(tail)
    if bait:
        issues.append(("REVIEW", "generic/bait closer", bait.group(0)))

    frags = [s for s in sentences(text) if 0 < len(WORD.findall(s)) < 4 and not HASHTAG.fullmatch(s.strip())]
    if len(frags) > 2:
        issues.append(("REVIEW", "too many fragments", f"{len(frags)} (<4 words): {' | '.join(f.strip() for f in frags[:5])}"))
    one_word_par = [p.strip() for p in paragraphs(text) if len(WORD.findall(p)) == 1]
    if one_word_par:
        issues.append(("REVIEW", "one-word paragraph", " | ".join(one_word_par)))

    triads = re.findall(r"\b(\w+), (\w+),? and (\w+)\b", text)
    if len(triads) >= 3:
        issues.append(("REVIEW", "triad density", f"{len(triads)} 'X, Y and Z' lists: keep one concrete triad"))

    emo = [c for c in text if c in AI_EMOJI]
    if len(emo) >= 3 or len(emo) != len(set(emo)):
        issues.append(("REVIEW", "AI-pattern emoji cluster", "".join(emo)))

    tags = HASHTAG.findall(text)
    if len(tags) > 3:
        issues.append(("REVIEW", "hashtags", f"{len(tags)}: keep 0-3 niche tags at the end"))
    if field == "post":
        urls = [m.group(0) for m in URL.finditer(text)]
        if urls:
            issues.append(("REVIEW", "link in body", f"{', '.join(urls[:3])}: move to first comment (−40-60% reach)"))

    if field in ("post", "comment") and words >= 40:
        nums = len(NUMBER.findall(text))
        per100 = nums / words * 100
        if per100 < 1:
            issues.append(("REVIEW", "low specificity", f"{nums} numbers in {words} words: add 1 real number per ~100 words (ask, never invent)"))
        if not re.search(r"\b(I|I'm|I've|I'd|[Mm]y|[Ww]e|[Ww]e're|[Oo]ur|[Mm]e)\b", text):
            issues.append(("NOTE", "no first person", "add a concrete first-person detail if the author has one"))

    if field == "post" and words >= 60:
        sl = [len(WORD.findall(s)) for s in sentences(text) if WORD.findall(s)]
        if len(sl) >= 6:
            mean = sum(sl) / len(sl)
            flat = sum(1 for n in sl if abs(n - mean) <= 3) / len(sl)
            if flat > 0.85 and max(sl) - min(sl) < 8:
                issues.append(("NOTE", "machine-flat rhythm", f"sentence lengths {min(sl)}-{max(sl)} words: join one pair with a working clause"))

    sev = [s for s, _, _ in issues]
    verdict = "FAIL" if "FAIL" in sev else ("REVIEW" if "REVIEW" in sev else "PASS")
    return {
        "field": field, "chars": chars, "words": words, "limit": limit, "verdict": verdict,
        "fold_mobile_140": fold(text, 140) if field == "post" else None,
        "fold_desktop_210": fold(text, 210) if field == "post" else None,
        "issues": [{"severity": s, "check": l, "detail": d} for s, l, d in issues],
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--file", help="text file to check (default: stdin)")
    ap.add_argument("--field", default="post", choices=sorted(LIMITS))
    ap.add_argument("--clean", action="store_true", help="print the cleaned text after the report")
    ap.add_argument("--dashes", action="store_true", help="author uses em dashes: allow ~1 per 100 words")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    raw = open(a.file, encoding="utf-8").read() if a.file else sys.stdin.read()
    cleaned, removed = clean(raw)
    res = check(cleaned, a.field, a.dashes)
    res["cleaned_away"] = removed
    if a.json:
        if a.clean:
            res["cleaned_text"] = cleaned
        print(json.dumps(res, ensure_ascii=False, indent=2))
    else:
        print(f"{res['verdict']}  {res['field']}: {res['chars']}/{res['limit']} chars, {res['words']} words")
        if removed:
            print("cleaned: " + ", ".join(f"{v} {k}" for k, v in removed.items()))
        if res["fold_mobile_140"]:
            print("\nMOBILE (~140):\n" + res["fold_mobile_140"])
            print("\nDESKTOP (~210):\n" + res["fold_desktop_210"])
        if res["issues"]:
            print()
            for i in res["issues"]:
                print(f"[{i['severity']}] {i['check']}" + (f": {i['detail']}" if i["detail"] else ""))
        else:
            print("\nno mechanical tells found. Structure, truth and voice still need a human read.")
        if a.clean:
            print("\n----- CLEANED TEXT -----\n" + cleaned)
    sys.exit({"PASS": 0, "REVIEW": 1, "FAIL": 2}[res["verdict"]])


if __name__ == "__main__":
    main()
