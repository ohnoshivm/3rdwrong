#!/usr/bin/env python3
"""Fetch a live website's front-end and produce an animation census.

Usage:
  python3 -I teardown_fetch.py <url> <out_dir> [--beautify] [--max-mb 4] [--extra <script-or-css-url> ...]
  python3 -I teardown_fetch.py <url> <out_dir> --reanalyze    # re-run the census on files already fetched

--extra adds entry files the page loads at runtime in ways the census can't resolve (repeat it per URL).

Never executes downloaded code. Downloads go to <out_dir>/src (untrusted data).
Writes <out_dir>/manifest.json, census.json and census.md.
Stdlib only; --beautify shells out to `npx -y js-beautify@1.15.4` if available.
The census is static evidence: regex matches in shipped code, not observed runtime behaviour.
"""
import json, os, re, shutil, subprocess, sys, urllib.parse, urllib.request
from collections import Counter, defaultdict

UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 "
      "(KHTML, like Gecko) Version/18.0 Safari/605.1.15")
SKIP_HOSTS = ("googletagmanager.com", "google-analytics.com", "connect.facebook.net",
              "hotjar.com", "clarity.ms", "doubleclick.net", "hs-scripts.com",
              "cookiebot.com", "cookielaw.org", "intercom.io", "hubspot")
_END = r"(?:@[\d.]+)?(?:[/.\-]|$)"  # a module name must end here: "/three@0.160/", "/Flip-Cngsm7kz.js", "/lenis.min.js"
LIB_URL_PATTERNS = [  # (label, regex) matched against the URL PATH only. A host such as
    # "bulletproof-webflow.vercel.app" must not mark the site's own code as a library.
    ("gsap", r"gsap(@[\d.]+)?/dist/gsap"), ("ScrollTrigger", r"/ScrollTrigger" + _END),
    ("SplitText", r"/SplitText" + _END), ("CustomEase", r"/CustomEase" + _END), ("Flip", r"/Flip" + _END),
    ("Draggable", r"/Draggable" + _END), ("lenis", r"/lenis" + _END), ("three", r"/three" + _END),
    ("barba", r"@barba"), ("swiper", r"/swiper" + _END), ("lottie", r"/lottie"), ("locomotive", r"/locomotive"),
    ("ogl", r"/ogl" + _END), ("pixi", r"/pixi"), ("jquery", r"/jquery"), ("webflow", r"/webflow\."),
    ("hls.js", r"/hls" + _END),
]
HOST_LIB_PATTERNS = [("typekit", r"use\.typekit\.net"), ("slater(custom code)", r"slater\.app")]  # host + path
DEV_HOSTS = ("localhost", "127.0.0.1", "trycloudflare.com", "ngrok")  # dev servers named in loaders; never fetched


def url_libs(u, include_custom=True):
    """Library labels a script URL names. Slater is custom code, not a library, unless include_custom."""
    if u == "(inline)":
        return set()
    p = urllib.parse.urlsplit(u)
    labels = {lb for lb, rx in LIB_URL_PATTERNS if re.search(rx, p.path, re.I)}
    labels |= {lb for lb, rx in HOST_LIB_PATTERNS
               if re.search(rx, p.netloc + p.path, re.I) and (include_custom or not lb.startswith("slater"))}
    return labels
VERSION_URL_RX = r"((?:gsap|lenis|three|swiper|lottie-web|@barba/core)@[\d.]+)"
# Libraries compiled INTO a bundle have no URL of their own. Every regex in a list must match.
BUNDLED_SIGNATURES = {
    "gsap": [r"GreenSock|\b_gsap\b"],
    "lenis": [r"lenis-smooth|lenis-stopped|lenis-scrolling"],
    "framer-motion": [r"framerAppearId|data-framer-portal-id"],
    "three": [r"WebGLRenderer", r"\bREVISION\b"],
    "pixi": [r"\bPIXI\b|pixi\.js"],
    "lottie": [r"bodymovin"],  # internal name; site code calling lottie.loadAnimation() does not contain it
    "swiper": [r"swiper-wrapper|swiper-slide"],
    "barba": [r"@barba/core"],  # appears in Barba's own source, not in code that calls barba.init()
    "locomotive-scroll": [r"data-scroll-container|locomotive"],
    "split-type": [r"\bSplitType\b|split-type"],
    "theatre.js": [r"@theatre/|theatrejs"],
    "rive": [r"@rive-app|rive\.wasm"],
    "spline": [r"@splinetool|prod\.spline\.design"],
    "react": [r"__reactFiber|__SECRET_INTERNALS|react\.production"],
    "sanity (CMS images)": [r"cdn\.sanity\.io"],
    "mux (video)": [r"stream\.mux\.com|mux-player"],
}
VENDOR_CODE = {"gsap", "lenis", "framer-motion", "three", "pixi", "lottie", "swiper", "barba",
               "locomotive-scroll", "split-type", "theatre.js", "react"}
JS_PATTERNS = {  # label -> regex counted in each JS file
    "gsap tweens": r"\b(?:gsap|[a-zA-Z_$]{1,3}\.p8|[a-zA-Z_$]{1,3}\.ZP)\.(?:to|from|fromTo|set|timeline)\(",
    "scrollTrigger configs": r"scrollTrigger\s*:\s*\{|ScrollTrigger\.create\(",
    "pin": r"\bpin\s*:\s*(?:!0|true|[\"'.#])",
    "scrub": r"\bscrub\s*:",
    "containerAnimation (horizontal)": r"containerAnimation",
    "matchMedia": r"matchMedia\(",
    "SplitText": r"SplitText",
    "Flip": r"Flip\.(?:getState|from|fit)",
    "CustomEase.create": r"CustomEase\.create",
    "clip-path": r"clip-?path",
    "evenodd polygon (frame mask)": r"polygon\(\s*evenodd",
    "wordSpacing/letterSpacing tween": r"(?:wordSpacing|letterSpacing)\s*:",
    "textPath": r"textPath",
    "Lenis": r"\bLenis\b|\blenis\b",
    "requestAnimationFrame": r"requestAnimationFrame",
    "IntersectionObserver": r"IntersectionObserver",
    "WebGL context": r"getContext\(\s*[\"'](?:webgl2?|experimental-webgl)",
    "GLSL": r"gl_FragColor|gl_Position|precision (?:highp|mediump) float",
    "three.js": r"WebGLRenderer|ShaderMaterial|PerspectiveCamera",
    "canvas 2d": r"getContext\(\s*[\"']2d",
    "velocity reads": r"velocity|getVelocity",
    "random stagger": r"from\s*:\s*[\"']random",
    "mousemove": r"mousemove|pointermove",
}
LIB_FILE = re.compile(r"gsap@|/gsap/|lenis@|three@|/jquery|/lottie|@barba|/swiper(?:@|[.\-/]|$)|/webflow\.|"
                      r"/framework-|/polyfills-|/webpack-|/main-[0-9a-f]+\.js|/react(?:-dom)?(?:@|[.\-/]|$)", re.I)


def is_library_file(u):
    """Vendor file? Judged on the URL path (plus known library hosts), never on the site's own host name."""
    if u == "(inline)":
        return False
    p = urllib.parse.urlsplit(u)
    return bool(url_libs(u, include_custom=False) or LIB_FILE.search(p.path)
                or (p.netloc == "unpkg.com" and "slater" not in p.path))
IMPORT_RX = re.compile(r"(?:import\(\s*|from\s*)[\"'`]([^\"'`]+\.m?js[^\"'`]*)[\"'`]"  # import("x.js"), from "x.js"
                       r"|[\"'`](\.{1,2}/[^\"'`\s]+\.m?js)[\"'`]")  # bundler preload lists: "./Hero-lXg7.js"
MASK_LITERAL = re.compile(r"[\"'`]((?:polygon|inset|circle|ellipse)\([^\"'`]{0,160})[\"'`](\s*\.concat\(|\s*\+)?")
TIMING_RX = re.compile(r"\b((?:dur|duration|stagger|delay|ease)[A-Za-z0-9_]*)\s*=\s*(\d*\.?\d+)\b")
HOT_LINE = re.compile(r"scrollTrigger|ScrollTrigger\.create|clipPath|SplitText|Flip\.|polygon\(|\bpin\s*:|"
                      r"\bscrub\s*:|textPath|wordSpacing|containerAnimation")
FN_DEF = re.compile(r"\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]{2,})\s*\(|"
                    r"\s*(?:const|let|var)\s+([A-Za-z_$][\w$]{2,})\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>)")


def fetch(url, max_bytes):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read(max_bytes + 1)
        return data[:max_bytes], r.headers.get("content-type", ""), len(data) > max_bytes


def safe_name(url):
    p = urllib.parse.urlparse(url)
    base = (p.netloc + p.path).strip("/").replace("/", "__") or "index"
    return re.sub(r"[^A-Za-z0-9._@-]", "_", base)[-150:]


def script_urls(url, html):
    return [urllib.parse.urljoin(url, s) for s in re.findall(r"<script[^>]*\bsrc=[\"']([^\"']+)", html, re.I)]


def fetch_site(url, out, max_bytes, beautify, extras=()):
    src = os.path.join(out, "src"); os.makedirs(src, exist_ok=True)
    html = fetch(url, max_bytes)[0].decode("utf-8", "replace")
    open(os.path.join(src, "index.html"), "w", encoding="utf-8").write(html)
    scripts = script_urls(url, html)
    styles = [urllib.parse.urljoin(url, s) for s in re.findall(
        r"<link[^>]*rel=[\"']stylesheet[\"'][^>]*href=[\"']([^\"']+)", html, re.I)]
    styles += [urllib.parse.urljoin(url, s) for s in re.findall(
        r"<link[^>]*href=[\"']([^\"']+\.css[^\"']*)[\"'][^>]*rel=[\"']stylesheet", html, re.I)]
    inline_js = [m.group(2) for m in re.finditer(r"<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>", html, re.S | re.I)
                 if m.group(2).strip() and "json" not in m.group(1).lower()]
    inline_css = [m.group(1) for m in re.finditer(r"<style[^>]*>(.*?)</style>", html, re.S | re.I) if m.group(1).strip()]

    files, queue, seen = [], [], set()

    def enqueue(u, depth, kind):
        u = u.split("#")[0]
        if u in seen or "${" in u or "%7B" in u or any(h in u for h in SKIP_HOSTS):  # skip unresolved templates
            return
        seen.add(u); queue.append((u, depth, kind))

    for s in scripts: enqueue(s, 0, "js")
    for s in styles: enqueue(s, 0, "css")
    for e in extras: enqueue(e, 0, "css" if e.split("?")[0].endswith(".css") else "js")
    for js in inline_js:  # loaders that inject scripts from inline code (e.g. Webflow custom-code hosts)
        for u in re.findall(r"https?://[^\"'`\s)]+?\.m?js(?:\?[^\"'`\s)]*)?", js):
            enqueue(u, 1, "js")
        # loaders that build URLs from a base variable: let base = 'https://x.vercel.app/' ... `${base}app.js`
        bases = [b for b in re.findall(r"[\"'`](https?://[^\"'`\s]+/)[\"'`]", js) if not any(h in b for h in DEV_HOSTS)]
        tails = re.findall(r"\$\{\s*[A-Za-z_$][\w$]*\s*\}\s*([\w\-./]+\.(?:m?js|css))", js)
        for b in dict.fromkeys(bases):
            for t in dict.fromkeys(tails):
                enqueue(urllib.parse.urljoin(b, t), 1, "css" if t.endswith(".css") else "js")
    for i, js in enumerate(inline_js, 1):
        p = os.path.join(src, f"inline_{i:02d}.js"); open(p, "w", encoding="utf-8").write(js)
        files.append({"url": "(inline)", "path": p, "kind": "js", "bytes": len(js)})
    for i, css in enumerate(inline_css, 1):
        p = os.path.join(src, f"inline_style_{i:02d}.css"); open(p, "w", encoding="utf-8").write(css)
        files.append({"url": "(inline)", "path": p, "kind": "css", "bytes": len(css)})

    while queue:
        u, depth, kind = queue.pop(0)
        try:
            data, _, trunc = fetch(u, max_bytes)
        except Exception as e:  # noqa: BLE001 - report and continue
            files.append({"url": u, "error": str(e)[:120], "kind": kind}); continue
        name = safe_name(u)
        if kind == "js" and not name.endswith((".js", ".mjs")): name += ".js"
        if kind == "css" and not name.endswith(".css"): name += ".css"
        p = os.path.join(src, name); open(p, "wb").write(data)
        files.append({"url": u, "path": p, "kind": kind, "bytes": len(data), "truncated": trunc})
        if kind == "js" and depth < 4 and not is_library_file(u):  # follow the site's own imports only
            for a, b in IMPORT_RX.findall(data.decode("utf-8", "replace")):
                enqueue(urllib.parse.urljoin(u, a or b), depth + 1, "js")

    if beautify and shutil.which("npx"):
        pretty = os.path.join(out, "pretty"); os.makedirs(pretty, exist_ok=True)
        for f in files:
            if f.get("path") and f["kind"] == "js" and f["bytes"] > 2000:
                dst = os.path.join(pretty, os.path.basename(f["path"]))
                subprocess.run(["npx", "-y", "js-beautify@1.15.4", "-s", "2", "-o", dst, f["path"]],
                               capture_output=True, timeout=180)
                if os.path.exists(dst): f["pretty"] = dst
    manifest = {"url": url, "scripts": scripts, "files": files}
    json.dump(manifest, open(os.path.join(out, "manifest.json"), "w"), indent=1)
    return manifest


def load_manifest(url, out):
    mp = os.path.join(out, "manifest.json")
    if os.path.exists(mp):
        return json.load(open(mp))
    cj = os.path.join(out, "census.json")  # runs made before manifest.json existed
    if not os.path.exists(cj):
        sys.exit(f"--reanalyze: no manifest.json or census.json in {out}; fetch first")
    files = []
    for f in json.load(open(cj))["files"]:
        f = {k: v for k, v in f.items() if k not in ("counts", "library", "bundled_vendor")}
        if f.get("path"):
            raw = os.path.join(out, "src", os.path.basename(f["path"]))
            f["path"] = raw if os.path.exists(raw) else f["path"]
        files.append(f)
    html = open(os.path.join(out, "src", "index.html"), encoding="utf-8", errors="replace").read()
    return {"url": url, "scripts": script_urls(url, html), "files": files}


def hot_spots(text, window=40):
    """Where the scroll/mask/split code is densest: line windows (work on minified code) and named functions."""
    fn, near, bins = None, Counter(), Counter()
    for i, line in enumerate(text.splitlines(), 1):
        m = FN_DEF.match(line)
        if m: fn = m.group(1) or m.group(2)
        if HOT_LINE.search(line):
            bins[(i - 1) // window] += 1
            if fn: near[fn] += 1
    return {"hits": sum(bins.values()), "functions": near.most_common(15),
            "line_windows": [(f"L{b * window + 1}-{(b + 1) * window}", n) for b, n in bins.most_common(8)]}


def analyze(manifest, out):
    url, scripts, files = manifest["url"], manifest["scripts"], manifest["files"]
    html = open(os.path.join(out, "src", "index.html"), encoding="utf-8", errors="replace").read()
    libs = sorted({label for s in scripts + [f["url"] for f in files if f.get("path")] for label in url_libs(s)})
    versions = set(re.findall(VERSION_URL_RX, " ".join(scripts)))
    census = {"url": url, "libraries_by_url": libs, "files": [], "eases": [],
              "durations": Counter(), "ease_names": Counter(), "clip_paths": Counter(), "selectors": Counter(),
              "timing_vars": [], "fonts": [], "css_vars_fonts": [], "videos": [], "alpha_video_candidates": [],
              "mixed_files": [], "read_first": {}}
    in_bundles, code_versions = defaultdict(list), defaultdict(set)
    for f in files:
        if not f.get("path"):
            census["files"].append(f); continue
        text = open(f.get("pretty") or f["path"], encoding="utf-8", errors="replace").read()
        name = os.path.basename(f["path"])
        is_js = f["kind"] == "js"
        counts = {k: len(re.findall(rx, text)) for k, rx in JS_PATTERNS.items()} if is_js else {}
        is_lib = is_library_file(f["url"])
        bundled = [lb for lb, rxs in BUNDLED_SIGNATURES.items() if is_js and all(re.search(r, text) for r in rxs)]
        if is_js and re.search(r"GreenSock|\b_gsap\b", text):  # exact GSAP build, even when the URL says only 3.x
            code_versions["gsap"].update(re.findall(r"\.version\s*=\s*[\"'](3\.\d+\.\d+)[\"']", text))
        url_names_lib = bool(url_libs(f["url"], include_custom=False))
        if not url_names_lib:  # libraries already named by their URL are listed above; report hidden ones only
            for lb in bundled: in_bundles[lb].append(name)
        mixed = is_js and not is_lib and any(b in VENDOR_CODE for b in bundled)
        census["files"].append({**{k: v for k, v in f.items() if k != "path"}, "path": f.get("pretty") or f["path"],
                                "library": is_lib, "bundled_vendor": [b for b in bundled if b in VENDOR_CODE] if mixed else [],
                                "counts": {k: v for k, v in counts.items() if v}})
        if is_js and is_lib:
            continue  # tokens come from the site's own code, not from vendor libraries
        if mixed: census["mixed_files"].append(name)
        if is_js:
            census["timing_vars"] += [(n, v) for n, v in TIMING_RX.findall(text) if float(v) != 0]
            census["eases"] += re.findall(r"CustomEase\.create\(\s*[\"']([^\"']+)[\"']\s*,\s*[\"']([^\"']{1,80})", text)
            census["durations"].update(re.findall(r"\bduration\s*:\s*(\d*\.?\d+)", text))
            census["ease_names"].update(re.findall(r"\bease\s*:\s*[\"']([^\"']+)[\"']", text))
            for m in MASK_LITERAL.finditer(text):
                v = m.group(1).strip()
                if m.group(2) or "${" in v: v = v.rstrip(", ") + " ... (completed at runtime)"
                census["clip_paths"][v[:150]] += 1
            census["selectors"].update(re.findall(r"\[(data-[a-z0-9-]+)", text))
            if f.get("pretty"):
                hs = hot_spots(text)
                if hs["hits"]: census["read_first"][name] = hs
        else:
            census["fonts"] += re.findall(r"font-family\s*:\s*([^;}{]+)", text)
            census["css_vars_fonts"] += re.findall(r"(--[A-Za-z0-9_-]*font[A-Za-z0-9_-]*)\s*:\s*([^;}]+)", text)
            census["clip_paths"].update(v.strip()[:150] for v in re.findall(r"clip-path\s*:\s*([^;}]+)", text))

    census["libraries_in_bundles"] = {k: sorted(set(v))[:4] for k, v in sorted(in_bundles.items())}
    for lib, vs in code_versions.items():
        versions.update(f"{lib} {v} (version string in code)" for v in vs)
    census["versions"] = sorted(versions)
    vids = re.findall(r"<source[^>]*src=[\"']([^\"']+)[\"']", html, re.I)
    census["videos"] = sorted(set(vids))
    stems = Counter(re.sub(r"\.(webm|mov|mp4)$", "", v, flags=re.I) for v in census["videos"])
    census["alpha_video_candidates"] = sorted(
        s for s, n in stems.items() if n > 1
        and any(v.startswith(s) and v.lower().endswith(".webm") for v in census["videos"])
        and any(v.startswith(s) and v.lower().endswith(".mov") for v in census["videos"]))
    census["fonts"] = sorted(set(x.strip() for x in census["fonts"]))[:40]
    census["css_vars_fonts"] = sorted(set((a, b.strip()) for a, b in census["css_vars_fonts"]))[:40]
    census["html_signals"] = {k: len(re.findall(rx, html, re.I)) for k, rx in {
        "<svg": r"<svg", "textPath": r"textPath", "<video": r"<video", "<canvas": r"<canvas",
        "sticky": r"position:\s*sticky"}.items()}
    census["html_signals"]["data-attributes (unique)"] = len(set(re.findall(r"\s(data-[a-z0-9-]+)=", html)))
    census["typekit_kits"] = re.findall(r"use\.typekit\.net/([a-z0-9]+)\.(?:js|css)", html)
    census["google_fonts"] = re.findall(r"fonts\.googleapis\.com/css2?\?family=([^\"'&]+)", html)
    for k in ("durations", "ease_names", "clip_paths", "selectors"):
        census[k] = census[k].most_common(30)
    census["timing_vars"] = sorted(set(census["timing_vars"]))[:30]
    json.dump(census, open(os.path.join(out, "census.json"), "w"), indent=1, default=str)
    write_md(census, out)


def write_md(census, out):
    bundles = census["libraries_in_bundles"]
    md = [f"# Teardown census: {census['url']}", "",
          f"Libraries (by script URL): {', '.join(census['libraries_by_url']) or 'none detected'}",
          f"Libraries inside bundles (content signatures): "
          + (", ".join(f"{k} [{', '.join(n[-36:] for n in v[:2])}]" for k, v in bundles.items()) or "none detected"),
          f"Versions: {', '.join(census['versions']) or 'n/a'}",
          f"Typekit kits: {census['typekit_kits']}  Google Fonts: {census['google_fonts']}", "",
          "## Files (most animation calls first)"]
    for f in sorted(census["files"], key=lambda x: -sum((x.get("counts") or {}).values())):
        if f.get("error"):
            md.append(f"- ERROR {f['url']}: {f['error']}"); continue
        tag = " [vendor]" if f.get("library") else (f" [bundles vendor code: {', '.join(f['bundled_vendor'])}]" if f.get("bundled_vendor") else "")
        md.append(f"- `{os.path.basename(f['path'])}`{tag} {f.get('bytes', 0)}B  "
                  + ", ".join(f"{k}={v}" for k, v in (f.get("counts") or {}).items()))
    md += ["", "## Motion tokens (site code only; files tagged [vendor] excluded)"]
    if census["mixed_files"]:
        md.append(f"Caution: {', '.join(census['mixed_files'])} bundle vendor code with site code, "
                  "so the duration and ease counts below include some library defaults. Named CustomEases are site-defined.")
    md += [f"CustomEase: {[(n, c[:60]) for n, c in dict(census['eases']).items()][:15]}",
           f"Timing variables (non-zero): {census['timing_vars']}", f"Durations: {census['durations'][:15]}",
           f"Ease names: {census['ease_names'][:15]}", "", "## Masks (clip-path values and mask literals)"]
    md += [f"- ({n}) `{v}`" for v, n in census["clip_paths"][:20]]
    md += ["", "## Where to read first (densest scroll/mask/split code; line numbers are in the beautified file)"]
    for name, hs in sorted(census["read_first"].items(), key=lambda kv: -kv[1]["hits"])[:6]:
        wins = ", ".join(f"{w}({n})" for w, n in hs["line_windows"])
        fns = ", ".join(f"{n}({c})" for n, c in hs["functions"][:10])
        md.append(f"- `{name}` {hs['hits']} hits: {wins}" + (f"; functions: {fns}" if fns else ""))
    md += ["", f"## Data-attribute hooks: {census['selectors'][:25]}", "",
           f"## Fonts: {census['fonts'][:12]}", f"Font vars: {census['css_vars_fonts'][:8]}", "",
           f"## Media: {len(census['videos'])} video sources; alpha-video candidates (webm+mov pairs): "
           f"{census['alpha_video_candidates'][:8]}",
           f"HTML signals: {census['html_signals']}", "",
           "## Limits of this census",
           "- Static regex counts over fetched files. Nothing was executed. Confirm every visual claim against a recording.",
           "- Fetched: scripts the first HTML response names, URLs its inline loaders build (`${base}app.js`), "
           "--extra URLs, and the site's own imports to depth 4. Code loaded by other means, route chunks and "
           "CMS-built markup can be missing.",
           "- Library signatures show code is present, not that it runs on this page.",
           "- Font names are declarations, not proof of what renders."]
    open(os.path.join(out, "census.md"), "w", encoding="utf-8").write("\n".join(md) + "\n")
    print("\n".join(md))


def main():
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(2)
    url, out = sys.argv[1], os.path.abspath(sys.argv[2])
    if "--reanalyze" in sys.argv:
        manifest = load_manifest(url, out)
    else:
        max_mb = float(sys.argv[sys.argv.index("--max-mb") + 1]) if "--max-mb" in sys.argv else 4
        extras = [sys.argv[i + 1] for i, a in enumerate(sys.argv[:-1]) if a == "--extra"]
        manifest = fetch_site(url, out, int(max_mb * 1024 * 1024), "--beautify" in sys.argv, extras)
    analyze(manifest, out)


if __name__ == "__main__":
    main()
