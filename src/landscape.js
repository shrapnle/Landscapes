// Composer: builds a scene config from a seed, then invokes layers in order.

(function () {
  const canvas = document.getElementById("stage");
  const seedInput = document.getElementById("seed");
  const regenBtn = document.getElementById("regen");
  const saveBtn = document.getElementById("save");
  const layerToggles = Array.from(document.querySelectorAll("[data-layer]"));
  const modeRadios = Array.from(document.querySelectorAll('input[name="mode"]'));

  const { ctx, w, h } = window.U.setupHiDpi(canvas);

  function activeLayers() {
    const set = new Set();
    for (const el of layerToggles) if (el.checked) set.add(el.dataset.layer);
    return set;
  }

  function activeMode() {
    const r = modeRadios.find((x) => x.checked);
    return r ? r.value : "day";
  }

  function buildScene(seedStr) {
    const rng = window.RNG.makeRng(seedStr);
    const noise = window.RNG.makeValueNoise(rng);
    const mode = activeMode();

    // Horizon between 45-65% down the canvas.
    const horizonY = Math.round(h * (0.45 + rng.rand() * 0.2));

    // Sun: pick a position along the horizon, but biased toward the center.
    const sunR = 60 + rng.rand() * 50;
    const sunX = w * (0.25 + rng.rand() * 0.5);
    // Sun sits so its center is slightly above horizon (cresting it).
    const sunY = horizonY - sunR * (0.05 + rng.rand() * 0.6);

    // Optional water band between mountains and flora foreground.
    const hasWater = rng.chance(0.55);
    const groundLineY = horizonY + 22; // drawn by mountains base
    const floraTopY = Math.round(h * (0.72 + rng.rand() * 0.10));
    const waterTopY = hasWater ? groundLineY + 6 : null;
    const waterBottomY = hasWater ? floraTopY - 2 : null;

    return {
      w, h, rng, noise, mode,
      sun: { x: sunX, y: sunY, r: sunR },
      horizonY,
      waterTopY, waterBottomY,
      floraTopY,
    };
  }

  function render() {
    const seedStr = seedInput.value.trim();
    const scene = buildScene(seedStr);

    window.U.clear(ctx, w, h, window.U.PAPER);

    const layers = activeLayers();

    // Draw order matters: distant -> near.
    if (layers.has("sky"))       window.Layers.sky(ctx, null, scene);
    if (layers.has("sun"))       window.Layers.sun(ctx, null, scene);
    if (layers.has("clouds"))    window.Layers.clouds(ctx, null, scene);
    if (layers.has("mountains")) window.Layers.mountains(ctx, null, scene);
    if (layers.has("water") && scene.waterTopY != null) {
      window.Layers.water(ctx, null, scene);
    }
    if (layers.has("flora"))     window.Layers.flora(ctx, null, scene);

    // Subtle paper texture / vignette.
    drawPaperVignette();

    // Signature.
    ctx.save();
    ctx.fillStyle = "#3a342c";
    ctx.font = "italic 12px ui-serif, Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText(`seed ${scene.rng.seed}`, w - 14, h - 10);
    ctx.restore();
  }

  function drawPaperVignette() {
    ctx.save();
    const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.4, w / 2, h / 2, Math.max(w, h) * 0.75);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.10)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  function newSeed() {
    seedInput.value = String(Math.floor(Math.random() * 1e9));
  }

  function save() {
    // Re-render to a temp canvas at native resolution for crisp export.
    const link = document.createElement("a");
    link.download = `landscape-${seedInput.value || "seed"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  regenBtn.addEventListener("click", () => { newSeed(); render(); });
  saveBtn.addEventListener("click", save);
  seedInput.addEventListener("change", render);
  layerToggles.forEach((el) => el.addEventListener("change", render));
  modeRadios.forEach((el) => el.addEventListener("change", render));

  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "r" || e.key === "R") { newSeed(); render(); }
    if (e.key === "s" || e.key === "S") { save(); }
  });

  // Initial render with a fresh seed.
  newSeed();
  render();
})();
