# Graphicrafts site: design system ("segmented pieces kept together")

The page reads as a board of panels fitted together. Every section below the hero is a
**panel** on a warm **board**. Inside a panel, content sits in **tiles** joined by ink seams.

## Grid
- Content width: 1240px max. Board gutter: 14px (desktop), 12px (tablet), 10px (phone).
- Panels stack with one gutter between them. No loose floating elements, no empty holes:
  every tile grid must fill its rows (span tiles to close gaps).

## Spacing scale
4 · 8 · 12 · 16 · 24 · 32 · 48 · 64. Panel padding: 44 / 28 / 18. Tile padding: 22 / 18 / 14.

## Surfaces
| Token | Value | Use |
|---|---|---|
| board | #ECE8DE | page behind the panels |
| panel | #FBFAF6 (cream) | default panel |
| tile | #FFFFFF | tiles inside a panel |
| ink | #16130F | text, borders, dark panels (Logofolio) |
| accent | #FFC21A | highlights, primary buttons, small marks only |

## Borders, radius, shadow
- One border weight: 2px ink. Seams between tiles: 2px ink (grid gap on an ink background).
- Radius: panel 22px, tile 12px, chips and buttons 999px. Nothing else.
- Shadow: only raised, clickable tiles get 4px 4px 0 ink. No soft shadows.

## Panel anatomy
1. Header strip: plain section label, H2, optional one-line sub.
   Separated from the body by a full-width 2px ink seam.
2. Body: tiles.

## Type scale (editorial pass)
- Section label: Geist 14px, 500, muted, sentence case. No pills, no numbers, no caps.
- H2: Instrument Serif 400, clamp(44px, 6.4vw, 96px), line-height 1, no full stop.
- Hero line: Bricolage Grotesque 700, one yellow word. Bricolage otherwise only for numbers and tile titles.
- Tile title: Bricolage 700, 20 to 24px.
- Body: Geist 15px (phone 14px), muted #6E675C.
- Nothing smaller than 10px anywhere.

## Motion rules
- Animate transform and opacity only (clip-path only on the logo build).
- Content is visible by default. An animation may hide a piece only once its images have
  loaded and the animation is about to start; a watchdog forces the finished state.
- Phones: play once, shorter (about 0.6 to 1s), no replays on scroll back, no pinning.
- Off-screen loops pause. prefers-reduced-motion shows finished states only.

## Rhythm
- Work rows and the Logofolio run edge to edge; everything else sits in panels.
- One main action per section; secondary actions are outlined buttons or text links.

## Copy
- First person, Saikiran's voice. Specific to his clients and work. Facts only, no new claims.
- No stock taglines, no sparkles or stars, no rotating badges, no decorative word bands.
