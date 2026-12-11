# Cutwork home screen (demo)

The home screen of a video editing agency site, in black and signal yellow. It is plain HTML, CSS and JavaScript with no build step, so any static host can serve it as-is. It follows the phone mockup on the design canvas, and the rest of the page comes after that is approved.

The working name is **Cutwork**. The reel is real client work for Amicus Speciality Clinics. The contact email is a sample.

**Live preview of this branch: https://3v8lmortyl-max.github.io/video-agency-site/v3/**

The earlier v3 (full-screen stage, editor, work, services, pricing) is kept under the git tag `v3-stage-hero-backup`.

## What it does

- **Phone:** the reel plays full screen behind the headline. A bar fixed to the bottom has the ₹999 test edit and an Email button.
- **Laptop (900px and up):** the headline is on the left and the reel sits in a phone frame on the right. The bottom bar is replaced by buttons under the headline.
- **Watch the reels:** turns the sound on and restarts the reel. Tap again to mute.
- **Reduced motion:** visitors who ask for it see the still poster, not a looping video.

## Files

| File | What it is |
|---|---|
| `index.html` | The page text |
| `css/styles.css` | Colours (top, under `:root`), fonts and layout |
| `js/main.js` | The sound button, and the contact links. Put a WhatsApp number in `WHATSAPP` at the top to turn the Email button into WhatsApp |
| `assets/reels/` | The compressed reels and their poster images. Only `amicus-metabolic-reset` is used so far |
| `tools/prepare-reels.ps1` | Compresses finished reels for the web |
| `tools/serve.py` | Local server used by `Open site.cmd` |

## Fonts

Archivo and JetBrains Mono, from Google Fonts.
