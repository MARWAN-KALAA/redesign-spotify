# Concept by MARWAN — Light Music Player

Unofficial redesign concept of Spotify's web player: light, soft, clean, full of
green energy. **Not affiliated with Spotify.** No Spotify logo. Tracks, invented
artists and cover art (CSS gradients + inline SVG) are invented for the concept.

This is a **new project**, separate from the earlier dark concept in `../web/`
(which is untouched).

## Screens

- ✅ **HOME** — sidebar, featured vinyl with progress ring, trending list,
  mood cards, Popular artists row, black player bar
- ✅ **PLAYLIST** — click a mood card (or Playlists nav): mood-colored header,
  clean track list, animated equalizer on the playing song
- ✅ **NOW PLAYING** — Now Playing nav or click the player cover: full-screen
  vinyl, big controls, invented lyrics lines, «صوتك، مودك»

All navigation works between the three screens; search and Liked Songs return
home filtered. Player state (track, progress, volume, shuffle/repeat, likes)
stays in sync everywhere.

## Popular artists photos — names pending

`public/images/artists/` holds 5 user-supplied photos of **real people**.
They are listed in `lib/artists.ts` with temporary labels ("Artist 1" …
"Artist 5") because the files still have random-code names and the exact
artist names are pending from the user. Swap names + renamed files in that
one array. Only names are shown — no invented songs, play counts, quotes or
lyrics are attached to these artists, and clicking one never starts an
invented track.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
# or production:
npm run build && npm run start
```

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS v4 · lucide-react.
Fonts: Plus Jakarta Sans + IBM Plex Sans Arabic via `next/font`.
No Three.js, no WebGL, no smooth-scroll library, no heavy blur.

## Playback is simulated

There are **no audio files**. Play/pause, progress, seek, equalizer, volume,
shuffle and repeat are simulated UI state on a timer — the interface behaves
like a player, but nothing actually sounds.

## Performance

- Animations use only `transform` and `opacity` (vinyl spin, equalizer
  `scaleY`, hovers, entrance).
- `prefers-reduced-motion` stops the vinyl, equalizer and entrance motion.
- Minimal dependencies (next, react, react-dom, lucide-react + Tailwind tooling).
- Designed to run smoothly on a weak PC; responsive at 1137–1440px desktop
  and 390px mobile (bottom nav above the player bar).

## Visual QA

`scripts/qa-v2.mjs` (Playwright) captures Home (Sunday featured + artists row
+ toast), Playlist and Now Playing at 1440×900, 1137×748 and 390×844 into
`../qa-light/`:

```bash
npm run build && npm run start -- -p 3221
BASE=http://localhost:3221 node scripts/qa-v2.mjs
```
