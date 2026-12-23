# Kolobok colouring app

Vite + TypeScript static web app. It opens in the browser from a link: no PWA, no install, no service worker. Keep it that way.

## Commands
- `npm install`, `npm run dev`, `npm run typecheck`, `npm test`, `npm run build` (type-check, then `vite build` to `dist/`)

## Notes
- Paper is 1000x1250 px; art is authored in 800x1000 units (`SC = 1.25`).
- Kolobok pupils are not inked: `collectEyes()` records them and `fx/eyes.ts` animates them on their own layer.
- Flood fill walls come from the line layer's alpha (`engine/layers.ts`). The fill itself lives in `engine/flood.ts`.
- Characters and props are sprites on their own layers (`engine/layers.ts`). Colour is stored per sprite so it moves with them.
- Each page except the cover has one mini-game (`src/games/`). Best stars persist in localStorage under `kolobok-stars`.
- Story chapters live in `src/story/story.ts`. Choices are remembered and can change later beats.
