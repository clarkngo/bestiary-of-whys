# Bestiary of Whys

A game design notebook about the **reasons** behind game conventions: why slimes are weak, why intro monsters exist, why the first weapon is a stick.

It's a plain static site (HTML, CSS, and vanilla JS) with no build step, so GitHub Pages can serve it as-is.

## Structure

```
index.html                       Home page: hero, entry cards, method
essays/
  why-slimes-are-weak.html       Entry 001 (threat dial, palette-swap ladder)
  why-intro-monsters-exist.html  Entry 002 (telegraph demo, onboarding ramp)
  why-the-first-weapon-is-a-stick.html  Entry 003 (headroom and upgrade-feel figure)
  _template.html                 Copy this to start a new entry
assets/
  css/style.css                  The whole design system
  js/main.js                     Reveal-on-scroll, spore particles, progress bar, Slime renderer
  img/favicon.svg
.nojekyll                        Tells GitHub Pages to serve files untouched
```

## Run locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Deploy to GitHub Pages

1. Create a new repository on GitHub, for example `bestiary-of-whys`.
2. Push this folder to its `main` branch.
3. In the repository, open **Settings → Pages**, set **Source** to *Deploy from a branch*, and choose `main` and `/ (root)`.
4. The site goes live at `https://<your-username>.github.io/bestiary-of-whys/`.

All links are relative, so the site works under a project subpath without any config.

## Adding an entry

1. Copy `essays/_template.html` to `essays/why-<thing>.html`.
2. Set the accent color on `<body>`: `--slime`, `--ember`, `--violet`, `--rose`, `--sky`, or `--wood`.
3. Write it using the three lenses: **the player**, **the maker**, **the break**.
4. On `index.html`, move the matching card out of the "In the field" list and into a full `.card`.

### Building blocks you can use in an essay

| Class | What it is |
| --- | --- |
| `.pull` | Large italic pull quote |
| `.note` / `.note.history` / `.note.counter` | Side boxes (design lens, history, counterexample) |
| `.figure.wide` | Full-width figure panel with `<figcaption>` |
| `.takeaways` | Numbered "field notes for designers" box |
| `<svg data-slime data-hue="100">` | Drop-in animated slime (any hue, 0–360) |
| `.reveal` + `style="--d:.2s"` | Fade-up on scroll with optional delay |
