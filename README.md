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
  why-bats-are-so-annoying.html  Entry 004 (click-the-bat aim test)
  why-skeletons-fall-apart.html  Entry 005 (collapse and reassembly by weapon type)
  why-mimics-exist.html          Entry 006 (six chests, adjustable tells)
  why-bosses-get-health-bars.html  Entry 007 (boss fight with bar, no bar, or body damage)
  why-the-first-level-is-a-hallway.html  Entry 008 (level openness and landmark map)
  why-goblins-come-in-groups.html  Entry 009 (goblin pack with attack tokens on or off)
  why-the-shopkeeper-cant-be-robbed.html  Entry 010 (shop with three rules for theft)
  why-explosive-barrels-are-red.html  Entry 011 (will-it-explode guessing game)
  why-there-is-always-an-ice-level.html  Entry 012 (stop-in-the-zone friction demo)
  why-health-potions-are-red.html  Entry 013 (potion reaction-time test)
  why-save-points-glow.html  Entry 014 (save spacing simulator)
  why-water-levels-exist.html  Entry 015 (underwater cave with air and visibility settings)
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
2. Set the accent color on `<body>`: `--slime`, `--ember`, `--violet`, `--rose`, `--sky`, `--wood`, `--bone`, or `--gold`.
3. Write it using the three lenses: **the player**, **the maker**, **the break**.
4. On `index.html`, add a `.card` for it in the entries grid, and link it from the previous entry's "Next" card.

### Building blocks you can use in an essay

| Class | What it is |
| --- | --- |
| `.pull` | Large italic pull quote |
| `.note` / `.note.history` / `.note.counter` | Side boxes (design lens, history, counterexample) |
| `.figure.wide` | Full-width figure panel with `<figcaption>` |
| `.takeaways` | Numbered "field notes for designers" box |
| `<svg data-slime data-hue="100">` | Drop-in animated slime (any hue, 0–360) |
| `.reveal` + `style="--d:.2s"` | Fade-up on scroll with optional delay |
| `.figure.media` + `.video[data-youtube]` | Official video that loads only when the reader clicks play |
| `.figure.media` + `img.press-img` | Official press-kit image with a credit line |

### Showing real games

The drawings are the site's own art. Real game footage and images appear only inside case studies, as evidence for a specific claim, and only from official sources:

- **Video:** embed from the publisher's own YouTube channel. Set `data-start` to the moment that shows your point. Nothing loads from YouTube until the reader clicks, and the player uses the privacy-enhanced `youtube-nocookie.com` domain.
- **Images:** use the publisher's press or media kit. Save them in `assets/img/press/` as WebP, about 1200px wide.
- **Always credit** the source in the figure's `.credit` line and link back to it.
- **Never** copy screenshots from fan wikis, image searches, or other people's videos. If no official material exists, link to it in the text instead.

Copy-ready examples of both are commented out in `essays/_template.html`.
