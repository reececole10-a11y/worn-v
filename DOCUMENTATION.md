# Worn — Complete Reference

Everything in the app, what it does, and why it was built that way. Written to
be read start to finish or dipped into.

---

## Contents

1. [What the app is](#1-what-the-app-is)
2. [File by file](#2-file-by-file)
3. [The design system](#3-the-design-system)
4. [Motion](#4-motion)
5. [Data model](#5-data-model)
6. [Storage](#6-storage)
7. [Photo handling](#7-photo-handling)
8. [The clothing scanner](#8-the-clothing-scanner)
9. [Screens](#9-screens)
10. [Sheets](#10-sheets)
11. [Navigation](#11-navigation)
12. [Theming](#12-theming)
13. [Calculations](#13-calculations)
14. [Failure handling](#14-failure-handling)
15. [Accessibility](#15-accessibility)
16. [Known limits](#16-known-limits)

---

## 1. What the app is

A wardrobe tracker. You photograph your clothes, log what you wear each day, and
the app tells you which pieces are earning their keep and which have been
sitting untouched for months.

The core idea is **cost per wear**. A $480 jacket worn 40 times costs $12 a
wear. A $55 hoodie worn twice costs $27.50. The number reframes what "expensive"
means and tends to change what people reach for.

No account, no server, no sync. Everything lives on the device.

The app is a single React component, 1,963 lines, in `src/Worn.jsx`. One file on
purpose — everything is in one place, and the sections are separated by banner
comments you can search for.

---

## 2. File by file

```
worn/
├── api/
│   └── scan.js                    Serverless proxy hiding the API key
├── public/
│   ├── apple-touch-icon.png       180px, iOS home screen
│   ├── icon-192.png               Android home screen
│   ├── icon-512.png               Splash screens, app listings
│   ├── icon-maskable-512.png      Android adaptive icon (safe zone padded)
│   └── manifest.webmanifest       PWA metadata
├── src/
│   ├── Worn.jsx                   The entire application
│   ├── main.jsx                   React mount point
│   └── index.css                  Tailwind directives + global rules
├── .gitignore
├── index.html                     Document shell, fonts, PWA meta
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── README.md
└── DOCUMENTATION.md               This file
```

### `index.html`

- `viewport-fit=cover` — lets content reach behind the notch
- Apple web-app meta tags — launches without browser chrome from the home screen
- Inter loaded from Google Fonts, with `preconnect` so it starts downloading
  before the CSS is parsed
- Icon links for both iOS (`apple-touch-icon`) and the manifest

### `src/index.css`

Four things beyond the Tailwind directives:

- `height: 100%` on html/body/root so the layout can fill the screen
- `env(safe-area-inset-*)` padding for notched phones
- **`font-size: 16px` on all inputs** — below 16px, iOS Safari zooms the page
  when a field is focused, and it does not zoom back out. This one rule prevents
  a genuinely irritating bug.

### `api/scan.js`

A Vercel serverless function. Accepts a POST, attaches `ANTHROPIC_API_KEY` from
the environment, forwards to Anthropic, returns the response.

It exists for one reason: a browser cannot hold an API key. Anything in
client-side JavaScript is visible in devtools, and a leaked key can be used by
anyone until it is revoked.

Returns `501` if no key is configured, which the app treats as a normal failure
and falls through to its next scanner.

---

## 3. The design system

Line 3. Every colour is a CSS variable:

```js
const C = {
  bg: "var(--w-bg)",
  card: "var(--w-card)",
  accent: "var(--w-accent)",
  // ...
};
```

This indirection is what makes theming work. Components never know which theme
is active — they reference `C.text` and the browser resolves it from whichever
theme class is on the root element.

### Colour roles

| Token | Job |
|---|---|
| `bg` | Page background |
| `card` | Raised surfaces |
| `accent` | Interactive elements, the plus button, scan affordances |
| `accentSoft` | Tinted backgrounds behind accent content |
| `text` | Primary text |
| `sub` | Secondary text |
| `faint` | Labels, metadata, inactive icons |
| `line` | Hairline borders |
| `wash` | Empty thumbnails, subtle fills |
| `veil` / `navVeil` | Translucent header and nav backgrounds |
| `invBg` / `invText` | Inverted surfaces — selected days, earned badges |
| `onAccent` | Text on an accent background |
| `success` / `warning` / `danger` | Status only, used sparingly |

`invBg` and `invText` matter more than they look. A selected calendar day is
dark-on-light in light mode and light-on-dark in dark mode. Hardcoding
`backgroundColor: "#111827"` would make selected days invisible at night.

### Type

One family (Inter), four sizes that cover almost everything:

- `28px / 500` — screen titles, tight tracking
- `13–15px / 400–500` — body and controls
- `11px / 500 uppercase, 0.09em tracking` — the `Eyebrow` label component
- `9–10px` — nav labels, metadata

Weights stay between 400 and 600. Nothing is bold.

### Surfaces

There are no drop shadows on cards. Depth comes from a 1px hairline border and
the background contrast. Shadows appear in exactly two places where something
genuinely floats: the quick-action buttons and the toast.

Corner radii: `2xl` (16px) for panels, `xl` (12px) for inputs and thumbnails,
full round for chips and buttons.

---

## 4. Motion

Defined in the same `GlobalStyles` block as the colour variables, just below
them. All animation is CSS injected through a `<style>` tag, not a library.

### Keyframes

| Name | Effect | Used for |
|---|---|---|
| `wFadeUp` | Fade + 10px rise | Panels entering a screen |
| `wFadeIn` | Opacity only | Overlays, images |
| `wSheetUp` | Slide from bottom | Bottom sheets |
| `wPop` | Scale 0.7 → 1.08 → 1 | Checkmarks, selected thumbnails |
| `wRise` | Fade + rise + slight scale | Quick-action buttons |
| `wToast` | Rise from below, centred | Toast |
| `wSpin` | Rotation | Loading spinners |
| `wShimmer` | Sliding gradient | Skeleton loading |

### Easing

`cubic-bezier(.22, .9, .3, 1)` almost everywhere — fast start, soft landing.
Pops use `cubic-bezier(.34, 1.4, .5, 1)`, which overshoots slightly before
settling.

### Staggering

Lists pass an increasing `animationDelay` so items arrive in sequence rather
than all at once:

```jsx
<Panel delay={Math.min(idx * 35, 320)}>
```

Capped at 320ms — without the cap, the fortieth item in a closet would wait over
a second.

### Press feedback

`.w-press:active { transform: scale(.975) }` on every tappable element. Small
enough to read as physical rather than bouncy.

### Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}
```

Animation is set to effectively zero rather than removed, so elements still end
in the right final state.

---

## 5. Data model

### Item

```js
{
  id: "it_1730000000_a3f9k",  // timestamp + random
  name: "Nike Vintage Hoodie",
  brand: "Nike",              // "Unbranded" if left empty
  category: "Hoodie",
  color: "Black",
  size: "M",
  purchaseDate: "2024-03-15", // ISO, or ""
  price: 65,                  // number, 0 if unknown
  season: "Fall",
  condition: "Good",
  notes: "",
  favorite: true,
  wears: 28,                  // derived, kept in sync with the log
  lastWorn: "2026-07-31",     // ISO date or null
  createdAt: 1730000000000
}
```

### Outfit log

Keyed by date:

```js
{
  "2026-08-01": {
    items: ["it_abc", "it_def", "it_ghi"],
    note: "Rained all afternoon"
  }
}
```

### Categories

`Hoodie, Sweater, Shirt, Jacket, Pants, Shorts, Shoes, Hat, Accessory`

Grouped for outfit logging:

- **Tops** — Hoodie, Sweater, Shirt
- **Bottoms** — Pants, Shorts
- **Shoes** — Shoes
- **Layers** — Jacket, Hat, Accessory

### Why `wears` is stored rather than computed

It could be derived by counting the log every render. It is stored because it is
read constantly — every closet card, every stat row, every sort. Recomputing
would mean walking the entire log dozens of times per render.

The tradeoff is that it must be kept in sync, which `saveOutfit` handles
carefully (see [Calculations](#13-calculations)).

---

## 6. Storage

Line 164. Two stores, chosen deliberately.

| Data | Store | Reason |
|---|---|---|
| Items, outfit log, theme | `localStorage` | Small, synchronous, simple |
| Photos | IndexedDB | localStorage caps near 5 MB per origin |

That cap is the whole reason for the split. Compressed photos run 40–70 KB each,
so localStorage would fill at roughly 70–100 items and then throw on every
subsequent save. IndexedDB has a quota in the hundreds of megabytes.

### Photo bucketing

Photos are not stored one key per item. They are distributed across 8 buckets by
a hash of the item ID:

```js
function bucketFor(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % PHOTO_BUCKETS;
}
```

Loading 200 photos individually would mean 200 round trips. Eight bucket reads
is dramatically faster. Writing one photo rewrites its bucket — roughly an
eighth of the library — which is a reasonable trade against read speed.

### Failure behaviour

Every call is wrapped:

```js
async function safeGet(key) {
  try { /* ... */ } catch { return null; }
}
```

A failed read means "no saved data", not a crash. This matters because Safari in
private mode throws on write, and users can revoke storage permission at any
time.

---

## 7. Photo handling

Line 285.

### Compression

Photos are resized to 640px on the longest edge and encoded as JPEG at 72%
quality before saving. A modern phone photo is 3–5 MB; this brings it to roughly
40–70 KB — around a 98% reduction — with no visible difference at the sizes the
app displays.

The canvas is filled white before drawing, so transparent PNGs do not turn black
when converted to JPEG.

### Two file inputs

This is the fix for a bug from an earlier version:

```jsx
<input ref={libraryRef} type="file" accept="image/*" />
<input ref={cameraRef} type="file" accept="image/*" capture="environment" />
```

The `capture` attribute forces the camera and **removes the library option
entirely** on iOS. A single input with `capture` set gives users no way to
choose an existing photo. Two inputs, two buttons, each does one thing.

---

## 8. The clothing scanner

Line 321. Three tiers, tried in order, each a fallback for the one before.

### Tier 1 — Claude

Sends the image to `/api/scan`, which forwards to Anthropic with web search
enabled. Returns category, colour, brand, material, a suggested name, season,
and price.

The response is parsed defensively:

```js
const match = text.match(/\{[\s\S]*\}/);
const parsed = JSON.parse(match ? match[0] : text);
```

Web search results sometimes wrap the JSON in commentary, so the object is
extracted rather than assuming the whole response is JSON.

### Tier 2 — Hugging Face

A free ResNet-50 endpoint, no key required. Returns ImageNet labels, which are
mapped to categories by regex:

```js
[/sweatshirt|hoodie/i, "Hoodie"],
[/running shoe|sneaker|loafer|sandal|clog|boot|shoe/i, "Shoes"],
```

It is general-purpose, not fashion-trained, so it is decent on shoes and jackets
and vague on hoodie-versus-sweater. Twelve-second timeout, because the endpoint
cold-starts and can hang.

### Tier 3 — On-device colour

Always works. No network, no key, no failure mode.

The image is drawn to a 48×48 canvas, pixels are read, and colours are bucketed
by rounding to 4-bit precision. Two refinements:

**Centre weighting.** Pixels are weighted by distance from centre and anything
past 92% of the radius is discarded. Garments sit in the middle of photos;
backgrounds sit at the edges.

**Perceptual distance.** Matching against the 24 named colours weights green
heaviest and blue lightest:

```js
const d = (r-c[1])**2 * 0.30 + (g-c[2])**2 * 0.59 + (b-c[3])**2 * 0.11;
```

Human vision is far more sensitive to green than blue. Plain Euclidean RGB
distance produces matches that are numerically close but look wrong.

### Price

Three sources, reported honestly in the UI:

| `priceBasis` | Meaning |
|---|---|
| `tag` | Read off a price tag visible in the photo |
| `retail` | Found online for that brand and model |
| `typical` | Estimated from the category |

Anything other than `tag` is what the item *sells for*, not what you paid. The
label under the field says so, because an uncorrected retail price makes
cost-per-wear silently wrong for anything secondhand or discounted.

### Filling the form

Scan results never overwrite what you have typed:

```js
if (r.color && !f.color) { next.color = r.color; }
```

Filled fields flash an accent border for 2.6 seconds so you can see what was
guessed versus what you entered.

---

## 9. Screens

### Home (line 1115)

Greeting changes by hour. Then, in order:

- **Today's outfit** — thumbnails if logged, the log button if not, an empty
  state if the closet has no items
- **Streak** — consecutive days logged
- **Nudge** — the item unworn longest, if over 30 days
- **Most / least worn** — two tappable cards

### Closet (line 1237)

Two-column grid. Search matches name, brand, colour, and category at once.
Category chips show only categories you actually own, with counts.

### Calendar (line 1311)

Month grid where **logged days show the actual photo** of something you wore,
with a text shadow on the date number so it stays legible against any image.
Today is outlined; the selected day is inverted. Tapping a day shows its full
outfit below.

### Stats (line 1402)

- Average cost per wear and total wears
- **Heatmap** — 17 weeks, GitHub-style, shaded by how many items you logged
- **Best value** — lowest cost per wear
- **Costing you most** — highest cost per wear
- **Most worn** — top 5
- **Forgotten** — longest untouched
- **Categories** — donut chart with a legend

Chart colours have separate light and dark palettes. CSS variables do not
reliably resolve inside SVG fills across all browsers, so this one is passed as
a prop.

### Profile (line 1558)

Lifetime totals, badges, the premium panel, and the data controls (theme toggle,
clear everything).

Badges compute from real data — `uniqueLast7 >= 7` for a no-repeat week, for
instance. Nothing is hardcoded to look earned.

---

## 10. Sheets

All modals share the `Sheet` component: slides up from the bottom, dimmed
backdrop, tap outside to dismiss, `stopPropagation` inside so taps within the
sheet do not close it.

- **Log outfit** — items grouped by type, multi-select, optional note
- **Add / edit item** — photo picker, scanner, every field, delete with a
  two-step confirmation
- **Item detail** — photo, three stat cards, all fields, recent wear dates, and
  a "Wearing this today" shortcut
- **Clear everything** — destructive confirmation

---

## 11. Navigation

Five slots in one flat row: Home, Closet, **+**, Calendar, Stats. Profile moved
to the top-right of the header to free the centre.

The plus is a small accent circle inline with the other icons — the same height,
not a raised floating button. Tapping rotates it 135° and lifts two options:
**Add clothing** and **Log today's outfit**. The second is disabled when the
closet is empty, since there would be nothing to pick.

The bar is translucent with a backdrop blur, so content scrolling underneath is
faintly visible.

---

## 12. Theming

Light and dark are two blocks of CSS variables. Switching swaps a class on the
root element and every colour in the app follows in one repaint.

Dark mode is not inverted light mode. Specific decisions:

- Background is `#0E0E11`, not black — pure black against OLED makes edges
  vibrate
- Accent lightens to `#6BA5FB`; the light-mode blue lacks contrast on dark
- Heatmap shades are entirely different values, not darkened versions
- `color-scheme: dark` is set, which makes native date pickers and dropdowns
  render dark instead of appearing as bright white rectangles

Theme resolution order: saved preference → system setting → light. It is
remembered across sessions and toggleable from the header or Profile.

---

## 13. Calculations

### Streak

Counts backwards from today. If today is not logged yet, it starts from
yesterday — otherwise your streak would appear broken every morning until you
logged something.

### Wear counts when editing

The subtle part. When an outfit is edited, items are diffed:

```js
const added   = nextIds.filter(id => !prevIds.includes(id));
const removed = prevIds.filter(id => !nextIds.includes(id));
```

Added items get +1 wear. Removed items get −1 (floored at zero). And if a
removed item's `lastWorn` was that date, the log is searched for its actual
previous wear:

```js
const dates = Object.keys(nextLog)
  .filter(k => nextLog[k].items.includes(it.id))
  .sort();
lastWorn = dates.length ? dates[dates.length - 1] : null;
```

Without this, removing an item from today's outfit would leave it claiming it
was worn today forever.

### Cost per wear

`price / wears`, only for items with both a price and at least one wear.
Division by zero is guarded rather than showing `Infinity`.

### Deleting an item

Removes it from every logged outfit, drops any day left empty, and deletes its
photo from the bucket. No orphaned references.

---

## 14. Failure handling

Every external dependency can fail, and each has a defined fallback:

| Failure | Result |
|---|---|
| Storage unavailable | App runs, nothing persists |
| Corrupt saved data | Caught, starts fresh |
| One photo bucket corrupt | Skipped, other photos load |
| Claude unreachable | Falls to Hugging Face |
| Hugging Face down | Falls to on-device colour |
| All scanners fail | Message asking you to fill it in manually |
| Unreadable image file | Explains the problem, keeps the form open |
| Render crash | Error boundary shows the actual message |

The error boundary is the safety net. Without it, one thrown exception blanks
the screen with no explanation.

---

## 15. Accessibility

- `aria-label` on every icon-only button
- `:focus-visible` outlines for keyboard navigation
- Reduced-motion support
- Touch targets at or above 44px
- Text contrast meets WCAG AA in both themes
- Semantic `<button>` elements throughout, not clickable divs

---

## 16. Known limits

**No sync.** Data is per-device, per-browser. Clearing site data wipes it.
Fixing this means a backend — Firebase Auth plus Firestore is the shortest path.

**No export.** There is no way to move a closet between browsers. A JSON dump of
localStorage plus the IndexedDB photos would do it.

**No background removal.** The spec called for it. It needs either a paid API or
a large on-device model.

**No notifications.** The suggestion logic runs, but only when the app is open.
Push requires a service worker and a notification server.

**Scanner accuracy varies.** Claude is good. ResNet is mediocre on similar
garment types. Colour detection is reliable but only tells you colour.

**Price is an estimate** unless a tag was legible.

**Not an App Store app.** Web code cannot be submitted. That means rebuilding in
Flutter or React Native. It can be added to a phone home screen, which covers
most of what people actually want from "an app".

**Scanner tiers 1 and 2 are unverified end-to-end.** `npm install && npm run
build` passes and the app runs, but Tier 1 needs `ANTHROPIC_API_KEY` set on a
real deployment to exercise, and Tier 2 depends on a third-party endpoint
being reachable. Tier 3 (on-device colour) has no such dependency and always
works.
