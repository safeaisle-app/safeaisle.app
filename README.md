# safeaisle.app website

The Safe Aisle website has three static pages: home, privacy policy and terms. It's plain HTML, CSS and JavaScript with no framework, so any static host can serve it.

## Edit and build
- Edit the pages in `src/` (`index.html`, `privacy.html`, `terms.html`).
- Shared pieces (the page head, navigation, footer and icons) live in `build.py`.
- After editing, run `python build.py`. It writes the finished `index.html`, `privacy.html` and `terms.html` into this folder.
- To preview locally, run `python -m http.server 4310` here and open http://localhost:4310.

## Before launch
- **Store links:** set `chromeStoreUrl` and `firefoxStoreUrl` at the top of `assets/js/site.js`. Until they're set, the install buttons say "Coming soon to Chrome/Firefox" and link to GitHub.
- **Make the GitHub repo public.** Every "View the code" link points to it.
- **Fill in the highlighted placeholders** in the privacy policy and terms (`{{legal entity name}}`, `{{privacy email}}`, `{{contact email}}`, `{{website host}}`, `{{recall list host}}`, `{{state or country}}`), then have a lawyer review both pages.
- **Remake the social preview image:** `assets/img/og.png` is a screenshot of the hero, so retake it if the hero changes.

## What's inside
- **Design:** the Quiet Watch direction (logo palette, Manrope font). Day and night themes follow the visitor's system setting. A moon/sun button switches them and remembers the choice in localStorage. While the open source section is on screen, the whole page fades to night.
- **Motion:**
  - Lenis smooth scrolling;
  - sections rising in as they scroll into view;
  - the tagline lighting up word by word;
  - the dynamic island recall warning in the hero;
  - owl eyes that follow the pointer.
  - All of it switches off when the visitor has asked their system for reduced motion.
- **Privacy:** everything is self-hosted (font, Lenis, icons). There are no cookies, analytics or third-party requests, which matches what the privacy policy says.
- **Licences:** Manrope (OFL), Lenis (MIT) and Phosphor icons (MIT); the licence files sit next to each asset.
