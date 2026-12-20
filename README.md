# Graphicrafts site

The site for Graphicrafts, Saikiran Talla's design studio in Hyderabad. It is plain HTML, CSS and JavaScript with no build step and no libraries, so any static host can serve it as-is.

**Live site: https://3v8lmortyl-max.github.io/video-agency-site/**

## Pages

| Page | What is on it |
|---|---|
| `index.html` | Home: hero with the living wall, What we do, how we work, clients (the turning ribbon), contact |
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
- [ ] **Client logos**: Guru The Global School, Greenstone AAC, MK Dental, Axonify EV and Keha Skin Clinic show their names in type until their logos arrive. Put each logo (transparent PNG or WebP, dark mark) in `assets/img/clients/`, then in `index.html` find that client's `<li>` in the clients list and add `data-logo="assets/img/clients/<file>"` plus an `<img>` like Zochii's.
- [ ] **Video & reels** and **Content shoots** pages have no work yet. Add a gallery like the one on `print-advertising.html`.

## See it on your own computer

Double-click **`Open site.cmd`**, or run `python tools\serve.py` and open http://localhost:5173.

## Intro

The home page opens with a short logo reveal, about 3 seconds: the g. tile pops in with a bounce, the name slides out from behind it, the six services roll past over a yellow line, and the whole logo shrinks onto the logo in the header as the page appears. It is drawn with type and shapes only, no images.

- It plays only when the home page is the first page of a visit. Going to another page and back, reloading in the same tab, or opening a link to a section (`#...`) skips it.
- Clicking, pressing a key, scrolling or "Skip intro" ends it at once.
- People who turn off animations on their device never see it.
- To make it slower or faster, change `SPEED` at the top of the intro code in `js/site.js` (1.2 = 20% slower).

## Clients ribbon

The home page's clients section turns the logos on curved panels wound into a ribbon. Panels follow the order of the list in `index.html`: the six priority clients first, then the Logofolio marks from `assets/img/rows/logos-<id>-c.webp`. A client with no `data-logo` shows its name instead. Visitors can drag or flick it; it pauses off screen. Visitors who ask for reduced motion see a still grid.

Design rules are in `docs/DESIGN-SYSTEM.md`.

## Reels

The home page (below "What we do") and the Video & reels page show three reels from `assets/reels/`. Each reel has three files:

- `name.mp4`: the full reel with sound, loaded only when someone clicks to play it.
- `name-loop.mp4`: a 9-second silent preview, 480px wide. All three play while the reels are on screen.
- `name-poster.webp`: the still shown before the preview loads.

Visitors swipe or drag sideways, use the arrow keys, or tap a side reel to bring it to the front; tapping the front reel opens it with sound.

To swap a reel, add the three files and edit `REELS` in the page generator. Make the loop with:
`ffmpeg -ss 0 -i name.mp4 -t 9 -an -vf scale=480:-2 -c:v libx264 -crf 29 -preset slow -pix_fmt yuv420p -movflags +faststart name-loop.mp4`

## Social posts trick

On the Social media page the posts start as one deck, spread into a fan like a poker spread (a wide arc on desktop, a rounder fan on phones), hold for a moment, then each post goes back to its place in the grid. It plays once, when the top of the grid is well on screen. With reduced motion or without script the grid simply shows. The spacing is set for 16 posts; with a very different number, change the fan angle in the "Social posts" block of `js/site.js`.

## Branding pieces

On the Branding & identity page the other Zochii pieces wait beneath the campaign key visual (the portrait), then flow out to their places in the grid like liquid: they stretch as they travel, round off at the corners, overshoot a touch and settle. It starts when the grid is about half on screen. After that every piece keeps flowing gently (a slow float and wobble, corners softly reshaping), each at its own pace, and the motion pauses while the grid is off screen. With reduced motion or without script the grid simply shows. The first piece in `BRAND` in the page generator is the one the others come from.

## Logo assembly

On the Logo design page the marks fly in from deep space, turning as they come, and assemble into the grid, one after another. It plays once, when the grid comes on screen. Click a mark (or focus it and press Enter) and it moves to the middle of the screen, larger, while the others scatter, blurred, to the edges. Click again, click outside, press Escape or scroll to put everything back. With reduced motion the grid simply shows and a click still brings a mark forward, without the movement; without script the grid simply shows.

## Booking a call

"Start a project" in the header goes to the booking page, `book.html`: pick a day and a time (India Standard Time, with the visitor's own time shown too if they are elsewhere), add a name and what they need, and it opens WhatsApp with the booking written out, addressed to the number in `CONTACT.whatsapp`. The visitor sends it; Saikiran confirms the slot and shares the call link. The last screen also offers a calendar file. Days, times, how far ahead and days off are set in `BOOKING` at the top of `js/site.js`. Without script the page offers a WhatsApp link instead.

The site has no server, so it cannot see Saikiran's calendar or block a slot once someone asks for it: two people could ask for the same time, and Saikiran replies to settle it.
