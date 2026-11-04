# Kolobok's Great Escape

A colouring web app for Oksi, from Foxik. Eight pages from the Russian tale of Kolobok, made for iPhone Safari.

- Tap-to-fill with a ripple, sparkles and a little note per colour
- Small brush with "stay in lines", rainbow and gold glitter colours, white as eraser
- Kolobok's eyes follow your finger, wander when idle, and blink
- Swipe to turn pages with a 3D page flip and paper swoosh
- Pinch to zoom, undo, clear, save a finished page to Photos
- Progress saves in the browser (localStorage)

## Stack
Vite + TypeScript, plain Canvas 2D. No framework, no runtime dependencies.

```
npm install
npm run dev      # local dev, also on your LAN for phone testing
npm run build    # type-check + production build to dist/
```

## Layout
```
src/
  config.ts        sizes, palette, app state
  canvas.ts        paint / lines / eyes / fx layers
  art/             drawing kit, characters & props, the 8 pages
  engine/          line art + ink walls, flood fill, brush, undo/save, page loading
  fx/              particles, living eyes, page turn
  ui/              view & zoom, touch input, controls
  audio.ts         Web Audio plips and swoosh
```

## Deploy
Vercel project `kolobok`, served at https://kolobok.gowdysweb.com. gowdysweb.com uses Vercel DNS, so adding the domain is all that's needed.
