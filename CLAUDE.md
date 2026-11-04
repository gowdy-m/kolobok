# Kolobok colouring app (gift for Oksi)

Vite + TypeScript static web app. Opens in the browser from a link: no PWA, no install, no service worker. Keep it that way.

## Commands
- `npm install`, `npm run dev`, `npm run build` (runs `tsc --noEmit` then `vite build` to `dist/`)

## First-time setup (Gowdy will ask for this)
1. GitHub: `git init -b main`, commit everything, then `gh repo create gowdy-m/kolobok --private --source . --push`.
2. Vercel: create project `kolobok` linked to the GitHub repo so pushes to `main` auto-deploy.
   - CLI: `npx vercel link --yes --project kolobok`, then `npx vercel git connect`, then `npx vercel deploy --prod --yes`.
   - Framework: Vite. Build: `npm run build`. Output: `dist`. (Also set in `vercel.json`.)
3. Domain: `npx vercel domains add kolobok.gowdysweb.com kolobok`. gowdysweb.com is on Vercel DNS (ns1/ns2.vercel-dns.com), no external DNS changes.
4. Verify https://kolobok.gowdysweb.com returns 200 and the title is "Kolobok's Great Escape".

## Notes
- Paper is 1000x1250 px; art is authored in 800x1000 units (`SC = 1.25`).
- Kolobok pupils are not inked: `collectEyes()` records them and `fx/eyes.ts` animates them on their own layer.
- Flood fill walls come from the line layer's alpha (`engine/lineart.ts`).
