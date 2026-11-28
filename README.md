# 🎄 Advent Arcade

A pixel-arcade advent calendar: **23 mini-games** (one per day, Dec 1–23) and a grand finale on Dec 24.
Each door opens on its day in December, based on the visitor's own local date.

- **No cookies, no tracking, no third-party requests.** The font is self-hosted. Progress (opened doors, best scores, mute) stays in the visitor's browser (`localStorage`).
- **Tiny:** about 10 KB of JS (gzipped) on the homepage. Each game is a 1–2 KB chunk that only loads when its door is opened.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # date-logic tests
npm run build      # production build in dist/
```

### Preview any day (great for filming TikToks)

While running `npm run dev`, add `?day=N` to the URL to pretend it's December N.
**This only works locally.** The live GitHub Pages build ignores `?day`, so visitors can't use it to skip ahead.

| URL | What you see |
|---|---|
| `/?day=0` | before December: countdown, all locked |
| `/?day=12` | doors 1–12 open, door 12 marked NEW |
| `/?day=24` | everything open, finale is "today" |
| `/?day=30` | free play after Christmas |

Visitors could still peek by changing their device clock or reading the source (a static site can't prevent that). Locked doors show a cheeky **ACCESS DENIED 👀** screen.

## Editing content

Everything behind the doors is in **`src/days.js`**:

```js
{ day: 1, type: 'game', game: 'cocoa', title: 'COCOA POUR', icon: 'mug' },
```

- `type`: `game` (`game` = file in `src/games/`) or `finale`. The `joke`, `riddle` and `doodle` types still work if you ever want to swap a day back (see the comment at the top of `src/days.js`).
- `icon`: any sprite name from `src/art/sprites.js` (shown on the door after opening)
- `DOOR_ORDER` at the bottom of the file sets where each door sits on the page.

**Pixel art** lives in `src/art/sprites.js` as text. One letter = one pixel, `.` = transparent, and the colour letters are listed in `src/pixel.js`.

**Adding a game:** copy any file in `src/games/`. A game exports `{ id, icon, duration, scoreLabel, help, create(api) }`, and `create` returns `{ score, update(dt), draw(ctx) }`. The shared frame (`src/engine/frame.js`) handles the title screen, READY/GO, the HUD, best scores and the score card.

## Deploy to GitHub Pages

1. Push this repo to GitHub (branch `main`).
2. In the repo, go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` now runs the tests, builds, and deploys via `.github/workflows/deploy.yml`.

The build uses relative paths, so it works at `username.github.io/repo-name/` or on a custom domain without config changes.
# adventCalender
