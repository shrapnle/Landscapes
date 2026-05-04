// Seeded RNG + noise utilities.
// Exposed on window.RNG.

(function () {
  function hashStringToInt(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // Mulberry32: small, fast, deterministic 32-bit PRNG.
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeRng(seedInput) {
    let seed;
    if (typeof seedInput === "number") seed = seedInput >>> 0;
    else if (typeof seedInput === "string" && /^\d+$/.test(seedInput)) seed = parseInt(seedInput, 10) >>> 0;
    else if (typeof seedInput === "string") seed = hashStringToInt(seedInput);
    else seed = (Math.random() * 2 ** 32) >>> 0;

    const rand = mulberry32(seed);
    const api = {
      seed,
      rand,
      range: (a, b) => a + (b - a) * rand(),
      int: (a, b) => Math.floor(a + (b - a + 1) * rand()),
      pick: (arr) => arr[Math.floor(rand() * arr.length)],
      chance: (p) => rand() < p,
      // Box-Muller normal
      gauss: (mu = 0, sigma = 1) => {
        const u = Math.max(1e-12, rand());
        const v = rand();
        return mu + sigma * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      },
    };
    return api;
  }

  // Cheap value noise (2D), seeded.
  function makeValueNoise(rng) {
    const size = 256;
    const grid = new Float32Array(size * size);
    for (let i = 0; i < grid.length; i++) grid[i] = rng.rand();
    const lerp = (a, b, t) => a + (b - a) * t;
    const fade = (t) => t * t * (3 - 2 * t);
    function at(x, y) {
      const xi = Math.floor(x), yi = Math.floor(y);
      const xf = x - xi, yf = y - yi;
      const x0 = ((xi % size) + size) % size;
      const y0 = ((yi % size) + size) % size;
      const x1 = (x0 + 1) % size;
      const y1 = (y0 + 1) % size;
      const a = grid[y0 * size + x0];
      const b = grid[y0 * size + x1];
      const c = grid[y1 * size + x0];
      const d = grid[y1 * size + x1];
      const u = fade(xf), v = fade(yf);
      return lerp(lerp(a, b, u), lerp(c, d, u), v);
    }
    function fbm(x, y, octaves = 4, lac = 2.0, gain = 0.5) {
      let amp = 1, freq = 1, sum = 0, norm = 0;
      for (let i = 0; i < octaves; i++) {
        sum += amp * at(x * freq, y * freq);
        norm += amp;
        amp *= gain;
        freq *= lac;
      }
      return sum / norm;
    }
    return { at, fbm };
  }

  window.RNG = { makeRng, makeValueNoise, hashStringToInt };
})();
