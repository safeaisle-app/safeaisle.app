"""Builds the static site: src/*.html -> *.html, filling in the shared head, nav, footer and icons.

Run: python build.py
No dependencies. The output is plain HTML/CSS/JS that any static host can serve.
"""
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
ICONS = (SRC / "_icons.svg").read_text(encoding="utf-8")

NAV_ITEMS = [
    ("index.html#how", "How it works", None),
    ("index.html#why", "Why Safe Aisle", None),
    ("index.html#open-source", "Open source", None),
    ("downloads.html", "Downloads", "downloads"),
    ("privacy.html", "Privacy", "privacy"),
]


def icon(name, cls="icon"):
    return f'<svg class="{cls}" aria-hidden="true"><use href="#i-{name}"/></svg>'


def head(title, desc, path):
    return f"""<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#F6F4EF">
<link rel="canonical" href="https://safeaisle.app/{path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Safe Aisle">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="https://safeaisle.app/{path}">
<meta property="og:image" content="https://safeaisle.app/assets/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.ico" sizes="any">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/vendor/lenis.css">
<link rel="stylesheet" href="assets/css/site.css">
<script>
  (function () {{
    var t = null;
    try {{ t = localStorage.getItem('sa-theme'); }} catch (e) {{}}
    if (!t) t = matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
    document.documentElement.dataset.theme = t;
  }})();
</script>"""


def nav(current):
    links = "".join(
        f'<li><a href="{href}"{" aria-current=\"page\"" if key == current else ""}>{label}</a></li>'
        for href, label, key in NAV_ITEMS
    )
    mobile = "".join(
        f'<li><a href="{href}"{" aria-current=\"page\"" if key == current else ""}>{label}</a></li>'
        for href, label, key in NAV_ITEMS
    ) + '<li><a href="terms.html">Terms</a></li>'
    return f"""<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <nav class="nav-inner" aria-label="Main">
    <a class="brand" href="index.html" aria-label="Safe Aisle home">
      <img class="logo-day" src="assets/img/safeaisle-symbol.svg" alt="" width="24" height="24">
      <img class="logo-night" src="assets/img/safeaisle-symbol-reversed.svg" alt="" width="24" height="24">
      <span>Safe Aisle</span>
    </a>
    <ul class="nav-links">{links}</ul>
    <div class="nav-actions">
      <a class="icon-btn gh-btn" href="https://github.com/safeaisle-app/safeaisle-extension" rel="noopener" aria-label="View Safe Aisle on GitHub" title="View Safe Aisle on GitHub">{icon("github-logo", "icon-sm")}</a>
      <button class="icon-btn theme-btn" type="button" aria-label="Switch to night mode" aria-pressed="false">
        {icon("moon", "icon-sm i-moon")}{icon("sun", "icon-sm i-sun")}
      </button>
      <button class="icon-btn menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span></button>
    </div>
    <a class="btn btn-pri btn-sm" href="index.html#install" data-install="short"><span class="lbl">Get Safe Aisle</span></a>
  </nav>
</header>
<div class="mobile-menu" id="mobile-menu"><ul>{mobile}</ul></div>"""


FOOTER = f"""<footer class="footer">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <div class="footer-brand">
        <a class="brand" href="index.html">
          <img class="logo-day" src="assets/img/safeaisle-symbol.svg" alt="" width="24" height="24">
          <img class="logo-night" src="assets/img/safeaisle-symbol-reversed.svg" alt="" width="24" height="24">
          <span>Safe Aisle</span>
        </a>
        <a class="icon-btn gh-btn" href="https://github.com/safeaisle-app/safeaisle-extension" rel="noopener" aria-label="View Safe Aisle on GitHub" title="View Safe Aisle on GitHub">{icon("github-logo", "icon-sm")}</a>
        </div>
        <p class="body-6">A free, open source browser extension that warns you about recalled products while you shop. Not affiliated with the CPSC or any store.</p>
      </div>
      <nav aria-label="Footer">
        <ul class="body-6">
          <li><a href="index.html#how">How it works</a></li>
          <li><a href="downloads.html">Downloads</a></li>
          <li><a href="index.html#open-source">Open source</a></li>
          <li><a href="https://github.com/safeaisle-app/safeaisle-extension" rel="noopener">GitHub</a></li>
          <li><a href="privacy.html">Privacy policy</a></li>
          <li><a href="terms.html">Terms</a></li>
        </ul>
      </nav>
    </div>
    <div class="footer-bottom caption-5">
      <span>© <span data-year>2026</span> Safe Aisle. Code licensed under Apache 2.0.</span>
      <span>No cookies. No analytics. No trackers on this site.</span>
    </div>
  </div>
</footer>
<script src="assets/vendor/lenis.min.js" defer></script>
<script src="assets/js/site.js" defer></script>"""


def build():
    for src in sorted(SRC.glob("*.html")):
        if src.name.startswith("_"):
            continue
        text = src.read_text(encoding="utf-8")
        meta, body = text.split("\n---\n", 1)
        m = {k.strip(): v.strip() for k, _, v in (line.partition(":") for line in meta.strip().splitlines())}
        body = body.replace("{{ICONS}}", ICONS)
        # {{icon:name}} and {{icon:name:class}}
        while "{{icon:" in body:
            start = body.index("{{icon:")
            end = body.index("}}", start)
            parts = body[start + 7 : end].split(":")
            body = body[:start] + icon(*parts) + body[end + 2 :]
        page = f"""<!doctype html>
<html lang="en" data-theme="day">
<head>
{head(m["title"], m["description"], m["path"])}
</head>
<body>
{ICONS}
{nav(m.get("nav"))}
<main id="main">
{body.strip()}
</main>
{FOOTER}
</body>
</html>
"""
        (ROOT / src.name).write_text(page, encoding="utf-8")
        print("wrote", src.name)


if __name__ == "__main__":
    build()
