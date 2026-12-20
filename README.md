# Graphicrafts site

The site for Graphicrafts, Saikiran Talla's design studio in Hyderabad. It is plain HTML, CSS and JavaScript with no build step and no libraries, so any static host can serve it as-is.

**Live site: https://3v8lmortyl-max.github.io/video-agency-site/**

## Pages

| Page | What is on it |
|---|---|
| `index.html` | Home: hero with the living wall, What we do, Logofolio, how we work, clients, contact |
| `plans.html` | The three monthly plans, then the add-ons |
| `branding.html` | Branding & identity: Zochii work and the brand kit |
| `logo-design.html` | Logo design: every logo |
| `social-media.html` | Social media creatives: the posts, and a link to the plans |
| `print-advertising.html` | Print & advertising: hoardings, banners, stationery |
| `video-reels.html` | Video & reels: no work shown yet |
| `content-shoots.html` | Content shoots: no work shown yet |

Every page shares `css/site.css` and `js/site.js`. The header, contact section and footer are repeated in each page, so a change there needs making in all eight.

## Before it goes live

- [ ] **Contact details**: at the top of `js/site.js`, fill in `CONTACT`:
  - `whatsapp`: digits only, with the country code, e.g. `'919876543210'`. Until then, WhatsApp buttons scroll to the contact section.
  - `email`: the email button stays hidden while this is empty.
  - `behance` and `instagram`: full profile links.
- [ ] **Living wall**: the moving columns in the home hero are empty on purpose. Add pieces to `WALL_ASSETS` at the top of `js/site.js`, e.g. `{ src: 'assets/img/wall/panel5.webp', alt: 'Zochii Skincare identity' }`.
- [ ] **Video & reels** and **Content shoots** pages have no work yet. Add a gallery like the one on `print-advertising.html`.

## See it on your own computer

Double-click **`Open site.cmd`**, or run `python tools\serve.py` and open http://localhost:5173.

## Logofolio motion

Each logo needs two files in `assets/img/rows/`: `logos-<id>-a.webp` (the mark in solid black) and `logos-<id>-c.webp` (the colour mark on a transparent background), both the same size. The mark is inked in black, then flooded with colour, then handed to the next. It pauses on hover and off screen. Visitors who ask for reduced motion see a still grid of the logos.

Design rules are in `docs/DESIGN-SYSTEM.md`.
