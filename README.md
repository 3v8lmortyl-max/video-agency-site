# Cutwork home screen (demo)

The home screen of a video editing agency site, in black and signal yellow. It is plain HTML, CSS and JavaScript with no build step, so any static host can serve it as-is. It follows the phone mockup on the design canvas, and the rest of the page comes after that is approved.

The working name is **Cutwork**. The reels are real client work for Amicus Speciality Clinics and AVS Hospitals.

**Live preview of this branch: https://3v8lmortyl-max.github.io/video-agency-site/v3/**

The earlier v3 (full-screen stage, editor, work, services, pricing) is kept under the git tag `v3-stage-hero-backup`.

## What it does

- **Home screen:** the Cutwork logo, the headline and one yellow **Watch the reels** button, over a silent background intro.
- **Background intro:** a 13.5-second match cut made from the client reels. Faces, eyes, hands and organs line up from shot to shot, and the last frame cuts back into the first, so the loop has no visible seam. Tall screens get the portrait cut with the headline at the bottom; wide screens get the wide cut with the faces on the right. A small round button pauses it. People whose device asks for reduced motion or data saving see the still first frame instead.
- **Watch the reels:** opens a player with the three client reels, full screen on a phone and centred on a laptop. **Next reel** moves on, **Close** (or Esc, or a tap outside) closes it.

## Files

| File | What it is |
|---|---|
| `index.html` | The page text |
| `css/styles.css` | Colours (top, under `:root`), fonts and layout |
| `js/main.js` | The background intro and the reel player. The three reels are listed at the top |
| `assets/intro/` | The background intro: `intro-p` (720x1280, tall screens) and `intro-l` (1280x720, wide screens), each with its first frame as a poster |
| `assets/reels/` | The compressed reels and their poster images |
| `tools/prepare-reels.ps1` | Compresses finished reels for the web |
| `tools/serve.py` | Local server used by `Open site.cmd` |

## Fonts

Archivo and JetBrains Mono, from Google Fonts.
