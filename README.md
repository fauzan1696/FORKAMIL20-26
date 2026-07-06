# GOLDEN TWENTY ✨
### A luxury cinematic birthday experience for Kamil's 20th — 11 July 2026

A single-page, framework-free (HTML/CSS/JS only) birthday site built to feel like an Apple
keynote, a luxury fashion drop, and a concert opening ceremony rolled into one. Zero backend,
zero build step — just open `index.html` or deploy straight to GitHub Pages.

---

## ✨ What's inside

| File | Purpose |
|---|---|
| `index.html` | Page structure: intro, hero, player, lyrics panel, ending |
| `style.css` | All visual design — scenes, glass panels, neon type, keyframes |
| `script.js` | Everything that moves: particle engine, cursor, scene cycler, intro timeline, Web Audio visualizer, karaoke renderer, ending sequence |
| `music/birthday.mp3` | The birthday anthem |
| `music/birthday.lrc` | Synced karaoke lyrics (see note below) |
| `assets/favicon.png` | Browser tab icon |
| `assets/gallery/` | Empty — drop photos here if you want to extend the gallery later |

`lyrics.js` from the previous version is no longer used — lyrics are now driven entirely by
`music/birthday.lrc`, parsed at runtime.

---

## 🎬 The experience, in order

1. **Enter the Celebration** gate — a single tap/click. This is required by every browser's
   autoplay policy (audio can't play until a real user gesture happens), so this tap doubles
   as that gesture and unlocks the Web Audio engine.
2. **Cinematic intro** — black screen, floating spark, the five whispered lines from the brief,
   then a massive `3 → 2 → 1` countdown.
3. **The explosion** — screen shake, a wave of fireworks, confetti, and balloons, then the hero
   reveals.
4. **Hero** — the 3D/neon/gradient-sweep title, then **Start The Celebration** kicks off the
   music, the karaoke lyrics panel, and the floating music player.
5. While the song plays: ambient fireworks/confetti/balloons fire automatically, the circular
   bar visualizer reacts to real audio frequency data (bass, mid, treble), strong bass hits
   trigger a screen-shake + sparkle burst, and a handful of timed "cues" (see `cues` array in
   `script.js`) fire bigger bursts and the *"Selamat Ulang Tahun, Kamil!"* banner around the
   bridge.
6. **Ending** — when the song finishes (or you skip near the end), everything fades to black,
   one last firework fires, and the golden closing lines animate in with a **Relive The Night**
   button to restart the whole thing.

Throughout, the background quietly cross-fades between 10 scenes (ballroom, palace, rooftop,
skyline, galaxy, abstract, crystal hall, aurora, neon tunnel, golden universe) roughly every
17 seconds, entirely via CSS gradients — no image assets required, so there's nothing to break
on GitHub Pages.

---

## 🎤 About the karaoke timing

I can't listen to `birthday.mp3` directly, so I couldn't sync the lyrics to the *actual* beats,
vocal entries, or pauses in your recording. What I *could* measure was the file's real length
(**2:58 / 178.3s**), and I used that to lay out all 51 lines of the song across the full runtime
at a pace that roughly matches the song's structure (verses ~4s/line, chorus/drop a bit faster,
outro a bit slower).

**This will very likely need a manual pass.** Open `music/birthday.lrc` in any text editor —
each line looks like:

```
[01:02.00] Happy Birthday to me tonight,
```

The number in brackets is `minutes:seconds.hundredths`. Play the song, and nudge each timestamp
to match where the line is actually sung. No tools needed — just save the `.lrc` file and
refresh the page. If you'd rather use a proper syncing tool, any free "LRC lyrics editor" (there
are browser-based ones) will let you tap along to the track and export timestamps directly.

If `birthday.lrc` is ever missing or fails to load, the site falls back to a plain
*"Please add synchronized lyrics."* message instead of breaking.

The same honesty applies to the timed **cues** in `script.js` (the big chorus/drop fireworks and
the birthday banner) — they're placed at estimated moments (bridge around 1:56, etc.) and are
worth nudging once you've listened alongside the lyric timestamps.

---

## 🛠 Customizing

- **Colors / fonts** — all defined as CSS variables at the top of `style.css` (`:root`).
- **Particle density** — `AMBIENT_CAP` near the top of `script.js` (lower it if it feels heavy
  on an older phone; it's already reduced automatically on touch devices).
- **Scene order/timing** — the `.scene-*` blocks in `style.css` + the `setInterval(..., 17000)`
  cycle in `script.js`.
- **Cues** — the `cues` array in `script.js` (search for `SYNCED CUES`) — each has a timestamp
  in seconds and an action; add, remove, or retime freely.
- **Ending text** — the five `.ending-line` elements in `index.html`.

---

## 🚀 Deploying to GitHub Pages

1. Push this folder's contents to a repo (root, or a `/docs` folder).
2. Repo → **Settings → Pages** → set source to the branch/folder you used.
3. Done — no build step, no dependencies to install.

The only external network request the page makes is to Google Fonts
(`fonts.googleapis.com`) for the display typefaces; if that's ever unreachable the page still
works fine using the system serif/sans fallbacks baked into the font stacks.

---

## ⚡ Performance notes

- All particle/cursor effects render on `<canvas>` (not DOM nodes), so hundreds of ambient
  particles plus bursts stay smooth at 60 FPS on modern phones and laptops alike.
- Ambient particle count and shooting-star frequency are capped lower automatically on
  touch/mobile devices.
- `prefers-reduced-motion` is respected — animation durations collapse for anyone with that
  system setting on.

Happy 20th, Kamil. 🎉🥂✨
