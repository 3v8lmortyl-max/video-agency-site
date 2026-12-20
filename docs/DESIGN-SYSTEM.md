# Graphicrafts site: design system

Open and editorial. The work and the type carry the page; nothing is put in a box.

## Layout
- Content width 1200px. Side gutter clamp(20px, 5vw, 48px). Section spacing clamp(80px, 11vw, 150px).
- No panels, cards, tiles, outlines or shadows. Separate things with space first; where a list needs
  structure, use a single 1px hairline (#E7E4DD) between rows, or a 1px ink line above a column.
- Images may have a 6px radius. Buttons are the only pills.
- One home page plus a page per service and a plans page. Detail lives on those pages, not on home.

## Type (three families, all from Google Fonts)
| Role | Font | Use |
|---|---|---|
| Big headings (H1, H2, service names, plan names) | Cormorant Garamond 500, italic for one stressed word | clamp sizes, line-height about 1 |
| Subheadings, labels, buttons, numbers | Schibsted Grotesk 500–700 | 14–26px |
| Body | Hanken Grotesk 400 | 17px / 1.65, muted #6B655B for secondary text |

No monospace, no all-caps labels, no marker highlights. Cormorant draws old-style numerals, so
standalone numbers (counters, step numbers) use Schibsted.

## Colour
White #FFFFFF page, ink #15130F, muted #6B655B, faint #A39D92, soft #F3F1EC for empty image slots.
Yellow #FFC21A only for the logo mark and text selection.

## Motion
- Only the hero wall and the clients ribbon move on their own. "How we work" plays once, in about two seconds, as it
  enters: the line sweeps from node to node and each step's icon and node come up as it arrives. Its text never waits. Everything else fades up once as it enters.
- Reels (home and Video & reels): the two side reels slide out from behind the front one once, and swiping brings
  another reel forward. Social posts: one deck that spreads into a fan (a wide arc on desktop, a rounder fan on
  tablets and phones), holds, then each post settles back into its place in the grid. Plays once. Branding: the pieces flow out from
  beneath the key visual like liquid, settle into the grid, then keep flowing gently while on screen.
- No libraries. Animations use CSS and the Web Animations API, transform, opacity and clip-path only.
- Off-screen loops pause. prefers-reduced-motion shows finished states only.
- Keep scrolling cheap: no backdrop-filter (live blur redraws on every scroll frame), no scroll-driven work in script,
  and in the clients ribbon only the ribbon as a whole moves each frame.

## Copy
- "We", in Saikiran's studio voice. Specific to the clients and the work. Facts only, no new claims.
- No stock taglines, no icons beside text, no numbered badges as decoration.
