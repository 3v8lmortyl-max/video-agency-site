# Cutwork home screen (demo)

The home screen of a video editing agency site, in black and signal yellow. It is plain HTML, CSS and JavaScript with no build step, so any static host can serve it as-is. It follows the phone mockup on the design canvas, and the rest of the page comes after that is approved.

The working name is **Cutwork**. The reels are real client work for Amicus Speciality Clinics and AVS Hospitals.

**Live preview of this branch: https://3v8lmortyl-max.github.io/video-agency-site/v3/**

The earlier v3 (full-screen stage, editor, work, services, pricing) is kept under the git tag `v3-stage-hero-backup`.

## What it does

- **Home screen:** plain black, the Cutwork logo, the headline and one yellow **Watch the reels** button.
- **Watch the reels:** opens a player with the three client reels, full screen on a phone and centred on a laptop. **Next reel** moves on, **Close** (or Esc, or a tap outside) closes it.

## Files

| File | What it is |
|---|---|
| `index.html` | The page text |
| `css/styles.css` | Colours (top, under `:root`), fonts and layout |
| `js/main.js` | The reel player. The three reels are listed at the top |
| `assets/reels/` | The compressed reels and their poster images |
| `tools/prepare-reels.ps1` | Compresses finished reels for the web |
| `tools/serve.py` | Local server used by `Open site.cmd` |

## Fonts

Archivo and JetBrains Mono, from Google Fonts.
