# Worn

A wardrobe tracker. Photograph your clothes, log what you wear each day, and
see which pieces are earning their keep by cost per wear.

No account, no server, no sync — everything lives on the device (localStorage
for items and the outfit log, IndexedDB for photos).

See [DOCUMENTATION.md](./DOCUMENTATION.md) for the full reference: data model,
storage design, the clothing scanner's three fallback tiers, theming, motion,
and every screen and sheet in the app.

## Getting started

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Optional: the clothing scanner's first tier

`api/scan.js` is a Vercel serverless function that proxies photo scans to
Claude with web search enabled, so the API key never reaches the browser. Set
`ANTHROPIC_API_KEY` in your deployment environment to enable it. Without it,
the scanner falls back to a free Hugging Face model, then to on-device color
detection — the app works fully either way.

## Stack

React + Vite + Tailwind CSS, in a single component file (`src/Worn.jsx`) by
design — see [DOCUMENTATION.md](./DOCUMENTATION.md#2-file-by-file) for why.
