# Cutwork home screen (demo)

The home screen of a video editing agency site, in black and signal yellow. It is plain HTML, CSS and JavaScript with no build step, so any static host can serve it as-is. It follows the phone mockup on the design canvas, and the rest of the page comes after that is approved.

The working name is **Cutwork**. The contact email is a sample.

**Live preview of this branch: https://3v8lmortyl-max.github.io/video-agency-site/v3/**

The earlier v3 (full-screen stage, editor, work, services, pricing) is kept under the git tag `v3-stage-hero-backup`.

## What it does

- **Phone:** the headline sits on black, with a bar fixed to the bottom that has the ₹999 test edit and an Email button.
- **Laptop (900px and up):** a larger headline, with the same buttons underneath it instead of the bottom bar.

## Files

| File | What it is |
|---|---|
| `index.html` | The page text |
| `css/styles.css` | Colours (top, under `:root`), fonts and layout |
| `js/main.js` | The contact links. Put a WhatsApp number in `WHATSAPP` at the top to turn the Email button into WhatsApp |
| `assets/reels/` | The compressed reels and their poster images. Not used on the page right now |
| `tools/prepare-reels.ps1` | Compresses finished reels for the web |
| `tools/serve.py` | Local server used by `Open site.cmd` |

## Fonts

Archivo and JetBrains Mono, from Google Fonts.
