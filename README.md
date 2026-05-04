# Landscapes

Generative pen-style landscapes. Layered, seeded, and rendered with Canvas 2D.

Inspired by intricate hand-drawn ink scenes: a woven crosshatch sky with the
sun's radial direction baked into the texture, low-poly faceted mountains, a
shimmering water band, and a dense flower-field foreground.

## Run it

It's a static site with no build step or dependencies.

```sh
python3 -m http.server
# open http://localhost:8000
```

Or just open `index.html` directly in a browser (works from `file://`).

### Controls

- **Regenerate** (or press `R`) — picks a new random seed and redraws.
- **Seed** — type any string or number; the same input always produces the
  same image.
- **Composition** — toggle individual layers on/off.
- **Mode** — day or night (night swaps the sun for a moon and adds stars).
- **Save PNG** (or press `S`) — exports the current canvas.

## How it works

Each scene is built from a seeded PRNG (`mulberry32`) plus a 2D value-noise
field. A scene config is generated (horizon, sun position, water band, etc.)
and then layers are drawn back-to-front:

```
sky → sun → clouds → mountains → water → flora
```

| File                       | Layer                                                     |
| -------------------------- | --------------------------------------------------------- |
| `src/layers/sky.js`        | Polar grid of cross strokes oriented toward the sun, plus stray rays |
| `src/layers/sun.js`        | Filled disc with outline; crater rings in night mode      |
| `src/layers/clouds.js`     | Outlined puffy bumps with stipple, kept clear of the sun  |
| `src/layers/mountains.js`  | Two ranges via midpoint displacement; near range carves a notch around the sun so the disc cleanly crests above |
| `src/layers/water.js`      | Stacked dashed horizontals; spacing widens with depth     |
| `src/layers/flora.js`      | Jittered grid of plants (flower / grass / mushroom), drawn back-to-front so foreground overlaps |

Common helpers live in `src/utils.js`; the seeded RNG and noise live in
`src/rng.js`.

## Testing

```sh
node scripts/smoke.js           # mocks Canvas, just checks layers register and run
node scripts/render.js 42 out.png   # actual PNG via node-canvas (requires the package)
MODE=night node scripts/render.js 42 night.png
```

The `render.js` script depends on a `canvas` install at
`/tmp/node_modules/canvas` (or any `node_modules` reachable from the repo);
install it once with `npm install canvas` to use it.

## Inspiration

Started from the visual language of [Shawn Kemp's Voronoi
project](https://github.com/Shawn-Kemp-Art/Voronoi). This repo doesn't share
code with it — it's a separate Canvas 2D implementation aimed specifically at
landscape composition rather than Voronoi tessellation.
