# Video editing agency site (demo)

A one-page site for a short-form and YouTube editing agency, in cream, ink and amber (the palette of theartcode.org). It is plain HTML, CSS and JavaScript with no build step, so any static host can serve it as-is.

The working name is **Cutwork**. The reels are real client work:
- **Amicus Speciality Clinics:** two reels.
- **AVS Hospitals:** one reel.

The prices, contact details and client messages are still samples.

**Live site: https://3v8lmortyl-max.github.io/video-agency-site/**

## Reviewing

Open the live site on a laptop and on a phone. Things worth checking:
- The name
- Prices and plans
- The promises ("48 hours or it's free", "reply in 2 hours")
- Which reels to show
- Anything that feels off

Leave notes as an [issue](../../issues/new) on this repo, or send them over WhatsApp.

## See it on your own computer

Double-click **`Open site.cmd`**. It starts the site at http://localhost:5173 and opens your browser. Close its window to stop the site.

Or run this from the folder:

```powershell
python tools\serve.py
```

Use `tools\serve.py` rather than `python -m http.server`. The built-in server can't jump around inside a video, so clicking the timeline would snap back to the start.

## Files

| File | What it is |
|---|---|
| `js/content.js` | **The file to edit.** Name, email, WhatsApp, prices, the reels, the hero timeline |
| `index.html` | Page text: headlines, services, process, FAQ, client messages |
| `css/styles.css` | Colours, fonts, layout. The cream, ink and amber are at the top under `:root` |
| `js/main.js` | Page behaviour. No need to touch it |
| `assets/reels/` | The compressed reels and their poster images |
| `tools/prepare-reels.ps1` | Compresses finished reels for the web |
| `tools/serve.py` | Local server used by `Open site.cmd` |

## The hero timeline

The big reel at the top of the page and the editor section right below it both play the Amicus "metabolic reset" reel (one video; the editor mirrors it). Its timeline and edit list show that reel's actual edit, all measured from the file:
- 22 shots, with the cut points found by scene detection.
- 15 of them are cutaways on V2: 3D animation, surgery footage, stock and the logo end card.
- The A1 waveform is the reel's real audio.

The data is under `hero` in `js/content.js`. To put a different reel there, its cuts need measuring the same way, or the edit list will describe the wrong video.

## Adding more reels

1. Put the finished edits in any folder, for example `D:\Finished reels`.
2. From this folder, run:

   ```powershell
   powershell -ExecutionPolicy Bypass -File tools\prepare-reels.ps1 -In "D:\Finished reels"
   ```

   For each video, this writes a 720×1280 `.mp4` (30 fps, usually 5 to 8 MB for a 90-second reel) and a `.jpg` poster into `assets\reels`. It also strips phone metadata such as location.

   It then prints a line per video like this:

   ```js
   src: 'assets/reels/avs-fever-season.mp4', poster: 'assets/reels/avs-fever-season.jpg', len: '1:13',
   ```

   The script needs ffmpeg. If it is missing, run `winget install Gyan.FFmpeg` and open a new terminal.
3. In `js/content.js`, add an entry under `reels` with that line plus:
   - `title`
   - `client`
   - `kind`, such as "Doctor explainer"
   - `did`: the chips listed in the popup

   Copy an existing entry to get the shape right.

The grid adjusts to the number of reels, up to 4 across. On phones it becomes a swipeable row.

## Before it goes live

Everything below is a **sample** and needs the agency's real answers.

- [ ] **Name and contact**, in `js/content.js` under `brand`:
  - `name` (it updates everywhere, including the tab title)
  - `email`
  - `whatsapp`, with the country code, e.g. `'+91 98765 43210'`. While this is empty, WhatsApp buttons scroll to the form.
- [ ] **Prices**, in `js/content.js`:
  - `test` (the one-off test edit) and `plans`, in both INR and USD.
  - Visitors in India see INR first, everyone else USD.
- [ ] **Promises**, in `index.html`:
  - "48 hours, or that edit is free"
  - "Reply within 2 hours, 10am to 8pm IST"
  - Revision counts and turnaround days
  - Only keep what the team can actually hold to.
- [ ] **Client messages**, in `index.html` (the `#clients` section): the three quotes are made up. Replace them with real ones from Amicus or AVS, or delete the section.
- [ ] **Permission**: check that the clients are happy for their reels to appear on the agency's site.
- [ ] **Contact form**: create a free form at [formspree.io](https://formspree.io) and paste its URL into `brand.formEndpoint`. Until then the form says nothing was sent.
- [ ] **Demo labels**: set `demo: false` in `js/content.js`. This removes the "demo build" bar and the "Sample" tags.

## Putting it online

Any static host works. These are free and the quickest:

- **Netlify Drop**: drag this whole folder onto https://app.netlify.com/drop.
- **Cloudflare Pages**: upload the folder as a direct upload.
- **GitHub Pages**: push the folder to a repository and turn on Pages.

The three reels come to about 21 MB in total, which is fine. For anything long, like full podcast episodes, link to YouTube instead of hosting the file.

## How it behaves

- **Hero timeline**:
  - Drag it, or use the arrow keys, Home and End.
  - Clicking a line in the edit list jumps to that cut.
  - Tapping the reel plays or pauses it.
  - On phones the editor goes full width, the timeline sits right under the reel, and the edit list becomes a row of cards you can swipe.
  - "Sound off" turns the sound on.
  - It pauses when scrolled away and resumes when you come back.
- **Work grid**: reels play silently while on screen. Clicking one opens it full size with sound and pauses the hero.
- **Reduced motion**: visitors who turn it on see still posters until they press play.
- **Fonts**: Archivo and JetBrains Mono, from Google Fonts.
