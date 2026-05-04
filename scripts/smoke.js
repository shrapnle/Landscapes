// Headless smoke test: mock minimal browser APIs and run the layer functions
// to catch runtime errors / typos. Doesn't validate visual output.

const fs = require("fs");
const path = require("path");
const vm = require("vm");

// --- Mock canvas context ---
function makeCtx() {
  const calls = { stroke: 0, fill: 0, beginPath: 0, moveTo: 0, lineTo: 0, arc: 0, save: 0, restore: 0 };
  const handler = {
    save: () => calls.save++,
    restore: () => calls.restore++,
    beginPath: () => calls.beginPath++,
    closePath: () => {},
    moveTo: () => calls.moveTo++,
    lineTo: () => calls.lineTo++,
    quadraticCurveTo: () => {},
    bezierCurveTo: () => {},
    arc: () => calls.arc++,
    rect: () => {},
    clip: () => {},
    fill: () => calls.fill++,
    stroke: () => calls.stroke++,
    fillRect: () => {},
    fillText: () => {},
    scale: () => {},
    createRadialGradient: () => ({ addColorStop: () => {} }),
    set fillStyle(_) {},   get fillStyle() { return ""; },
    set strokeStyle(_) {}, get strokeStyle() { return ""; },
    set lineWidth(_) {},   get lineWidth() { return 1; },
    set lineCap(_) {},     get lineCap() { return ""; },
    set lineJoin(_) {},    get lineJoin() { return ""; },
    set font(_) {},        get font() { return ""; },
    set textAlign(_) {},   get textAlign() { return ""; },
  };
  return { ctx: handler, calls };
}

const { ctx, calls } = makeCtx();

// --- Mock DOM ---
const fakeCanvas = {
  width: 1600, height: 1000, style: {},
  getContext: () => ctx,
  toDataURL: () => "data:image/png;base64,",
};

const elements = {
  stage: fakeCanvas,
  seed: { value: "12345", addEventListener: () => {} },
  regen: { addEventListener: () => {} },
  save: { addEventListener: () => {} },
};

const document = {
  getElementById: (id) => elements[id],
  querySelectorAll: (sel) => {
    if (sel === "[data-layer]") {
      return ["sky", "sun", "clouds", "mountains", "water", "flora"].map((name) => ({
        checked: true,
        dataset: { layer: name },
        addEventListener: () => {},
      }));
    }
    if (sel === 'input[name="mode"]') {
      return [
        { checked: true, value: "day", addEventListener: () => {} },
        { checked: false, value: "night", addEventListener: () => {} },
      ];
    }
    return [];
  },
  createElement: () => ({ click: () => {}, set download(_) {}, set href(_) {} }),
};

const sandbox = {
  document,
  window: {
    devicePixelRatio: 1,
    addEventListener: () => {},
  },
  Math, Date, console, Float32Array, Uint32Array,
  Set, Map, Array, Object, Number, String, Boolean,
  parseInt, parseFloat,
};
sandbox.window.document = document;
sandbox.window.Math = Math;
// Make `window` self-referential like in browsers.
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

const root = path.resolve(__dirname, "..");
const files = [
  "src/rng.js",
  "src/utils.js",
  "src/layers/sky.js",
  "src/layers/sun.js",
  "src/layers/clouds.js",
  "src/layers/mountains.js",
  "src/layers/water.js",
  "src/layers/flora.js",
  "src/landscape.js",
];

for (const f of files) {
  const code = fs.readFileSync(path.join(root, f), "utf8");
  try {
    vm.runInContext(code, sandbox, { filename: f });
    console.log("loaded", f);
  } catch (err) {
    console.error("FAIL", f, err && err.stack ? err.stack : err);
    process.exit(1);
  }
}

console.log("draw calls:", JSON.stringify(calls));
console.log("registered layers:", Object.keys(sandbox.window.Layers || {}));
