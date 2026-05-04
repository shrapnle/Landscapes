// Render the landscape to a PNG using node-canvas, for offline inspection.
// Usage: node scripts/render.js [seed] [out.png]

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createCanvas } = require(path.resolve("/tmp/node_modules/canvas"));

const seed = process.argv[2] || "42";
const out = process.argv[3] || `out-${seed}.png`;
const W = 1600, H = 1000;

const canvas = createCanvas(W, H);
const realCtx = canvas.getContext("2d");

const elements = {
  stage: {
    width: W, height: H, style: {},
    getContext: () => realCtx,
    toDataURL: () => "",
  },
  seed: { value: String(seed), addEventListener: () => {} },
  regen: { addEventListener: () => {} },
  save: { addEventListener: () => {} },
};
const document = {
  getElementById: (id) => elements[id],
  querySelectorAll: (sel) => {
    if (sel === "[data-layer]") {
      return ["sky", "sun", "clouds", "mountains", "water", "flora"].map((n) => ({
        checked: true, dataset: { layer: n }, addEventListener: () => {},
      }));
    }
    if (sel === 'input[name="mode"]') {
      const mode = process.env.MODE || "day";
      return [
        { checked: mode === "day", value: "day", addEventListener: () => {} },
        { checked: mode === "night", value: "night", addEventListener: () => {} },
      ];
    }
    return [];
  },
  createElement: () => ({ click: () => {}, set download(_) {}, set href(_) {} }),
};

const sandbox = {
  document,
  window: { devicePixelRatio: 1, addEventListener: () => {} },
  Math, Date, console, Float32Array, Uint32Array,
  Set, Map, Array, Object, Number, String, Boolean,
  parseInt, parseFloat,
};
sandbox.window.document = document;
vm.createContext(sandbox);

const root = path.resolve(__dirname, "..");
const files = [
  "src/rng.js", "src/utils.js",
  "src/layers/sky.js", "src/layers/sun.js", "src/layers/clouds.js",
  "src/layers/mountains.js", "src/layers/water.js", "src/layers/flora.js",
  "src/landscape.js",
];
for (const f of files) {
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sandbox, { filename: f });
}

fs.writeFileSync(out, canvas.toBuffer("image/png"));
console.log("wrote", out);
