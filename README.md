# Kolobok's Great Escape

An interactive colouring book of the Russian folk tale of Kolobok, built as a static Vite + TypeScript web app. Eight pages, tap-to-fill and brush tools, living characters, a branching story, and one mini-game on every page after the cover.

The published app is at [https://kolobok.gowdysweb.com](https://kolobok.gowdysweb.com). Progress stays in the browser (`localStorage`); there is no account, backend, or service worker.

## Features

Verified against the current source:

- **Eight colouring pages**: cover, oven, gate, hare, wolf, bear, fox, and a bonus "neck situation" page. Line art is drawn in code (`src/art/`).
- **Fill and brush**: tap-to-fill with a ripple, sparkles, and a short note per colour. The brush has three sizes, optional "stay in lines", rainbow and gold-glitter swatches, and white as an eraser.
- **Living page**: characters and props sit on their own layers, idle-animate, react to taps, and can speak short lines. Kolobok's eyes follow the pointer, wander when idle, and blink.
- **Story**: each page has a chapter with short beats. Several pages offer a two-way choice; later narration can change with those picks. Optional read-aloud uses the browser speech API.
- **Progress**: a page counts as finished once about 75% of its fillable area is coloured. Finished pages persist, the next-page control nudges, and a short celebration plays.
- **Mini-games**: crumbs, downhill roll, hare peek-a-boo, wolf song, bee dodge, tea memory, and hat-on-Kolobok. Each awards 1–3 stars; the best score is kept.
- **Book controls**: swipe or buttons to turn pages with a 3D flip, pinch to zoom, undo, two-tap clear, sound toggle, and save-a-picture (download / press-and-hold on a phone).
- **Layout**: phones use side drawers and a bottom dock; wide screens keep the paper on the left and tools in a side panel.

## Stack

- TypeScript, Vite, Canvas 2D, Web Audio, and the DOM. No UI framework and no runtime npm dependencies.
- Display type is [Gluten](https://fonts.google.com/specimen/Gluten) and body type is [Nunito](https://fonts.google.com/specimen/Nunito), loaded from Google Fonts (SIL Open Font License). They are not vendored in this repo.
- Sound effects are synthesised in the browser. There are no audio files.

## Architecture

```
index.html           shell, splash, story panel, game overlay
public/favicon.svg   original Kolobok mark
src/
  main.ts            boot: restore settings, bind UI, load the saved page
  config.ts          palette, tools, mutable app state
  sizes.ts           paper size (1000×1250) and ink colour
  canvas.ts          paint / line / fx layers
  storage.ts         localStorage wrapper that never throws
  audio.ts           plips, swoosh, character chirps
  art/               drawing kit, characters, props, the eight pages
  engine/            sprite layers, flood fill, brush, undo/save, progress
  fx/                particles, living eyes, page turn, celebration
  story/             chapter data and the story panel
  games/             shared mini-game runner and one game per story page
  ui/                layout, pointer input, drawers, toolbar
tests/               Vitest coverage for fill, progress, stars, story, poses
```

Paper coordinates are 1000×1250. Art is authored in 800×1000 units and scaled by `SC = 1.25`. Flood-fill walls come from the ink layer's alpha.

## Local development

Requires Node.js 20 or later.

```
npm install
npm run dev        # Vite dev server, also reachable on the LAN
npm run typecheck  # tsc --noEmit
npm test           # Vitest, Node environment
npm run build      # type-check, then production build to dist/
npm run preview    # serve the production build
```

Open the URL Vite prints. On a phone, use the same Wi-Fi and the LAN address.

## Using the app

1. Start colouring from the splash screen. The last page and the colours on each page restore from this browser.
2. **Fill** tap inside a shape. **Brush** paints; turn on Stay in lines to clip the stroke. **Play** taps a character.
3. Open **Story** for the chapter on the current page. Choices are remembered for later pages.
4. After the cover, **Game** starts that page's mini-game. Stars on the button are the best score so far.
5. **Save** composites the page and opens a picture you can keep. On iPhone Safari, press and hold the picture, then Save to Photos.

Clear asks for a second tap. Undo restores the last fill, stroke, or clear (up to eight steps).

## License

Code and original artwork in this repository are under the [MIT License](LICENSE). The Kolobok tale is traditional folklore. Gluten and Nunito remain under the SIL Open Font License via Google Fonts.
