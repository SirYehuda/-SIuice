# Sluice

A small 3D incremental/idle game about draining a reservoir with a paper cup and
then automating the terrible idea. Built with plain HTML5, CSS, JavaScript, and a
vendored copy of Three.js — no build step, no dependencies to install.

## Play

Open `index.html` in a modern browser, or serve the folder:

```sh
cd sluice
python3 -m http.server 8000
# then visit http://localhost:8000
```

The 3D view needs WebGL. If it cannot start, the game falls back to a flat
message and the rest of the interface still works.

## How to play

1. **Scoop** water from the reservoir (click the 3D scene or the Scoop button).
2. **Sell water** to turn your holding tank into cash.
3. Spend the funds on bigger containers, storage, pumps, generators, filters,
   and bottling lines.
4. Drain all **10,240,000 L** to see what the basin is hiding.
5. Start the next reservoir with a permanent sale-price bonus.

Extra controls: `Space` scoops, `S` sells. Progress auto-saves to `localStorage`.

## Features

- Low-poly 3D reservoir diorama with animated water, a duck, rain, and a dam.
- Idle pumps, a power grid, filtration tiers, and automated bottling/selling.
- Rain events that refill the reservoir (yes, into the reservoir).
- Offline progress (up to 8 hours) and persistent saves.
- New-game-plus loop with permanent price multipliers.
- Hand-drawn line icons, no emoji, responsive layout, and sound effects.

Not affiliated with any other dam-draining game. All code and text here are
original.

## Publishing to itch.io

```sh
sh package.sh
```

That creates `dist/sluice-itch.zip` with `index.html` at the archive root, which
is exactly what itch.io expects for an HTML game. `cover.png` is a ready-made
630 × 500 cover image. See `ITCH.md` for the full upload checklist, suggested
tags, and copy-paste description.

## License

MIT — see `LICENSE`. Three.js is included under its own MIT license.

