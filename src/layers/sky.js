// Sky layer: woven crosshatch oriented along radial vectors from the sun.
// Produces the sunburst effect seen in the reference images.

(function () {
  function drawSky(ctx, ctx_, scene) {
    const { w, h } = scene;
    const { rng, noise, sun, horizonY, mode } = scene;

    ctx.save();
    // Clip to sky region (above horizon).
    ctx.beginPath();
    ctx.rect(0, 0, w, horizonY + 2);
    ctx.clip();

    ctx.strokeStyle = mode === "night" ? "#1a1714" : "#14110f";
    ctx.lineCap = "round";

    const sx = sun.x;
    const sy = sun.y;
    const sunR = sun.r;

    // Polar grid centered at sun. We iterate radial bands and place
    // angular marks with constant arc spacing so density stays uniform.
    const arcStep = 8.5;          // tangential spacing (px)
    const radialStep = 8.5;       // radial spacing (px)
    const maxR = Math.hypot(Math.max(sx, w - sx), Math.max(sy, h - sy)) + 40;

    // Inner gap so the texture doesn't touch the sun disc.
    const innerGap = sunR + 4;

    for (let r = innerGap; r < maxR; r += radialStep) {
      const slots = Math.max(8, Math.round((2 * Math.PI * r) / arcStep));
      const dtheta = (2 * Math.PI) / slots;
      const phaseJitter = rng.rand() * dtheta;

      for (let i = 0; i < slots; i++) {
        const theta = i * dtheta + phaseJitter;
        // Slight per-mark jitter
        const rj = r + (rng.rand() - 0.5) * 1.6;
        const tj = theta + (rng.rand() - 0.5) * (dtheta * 0.25);
        const x = sx + Math.cos(tj) * rj;
        const y = sy + Math.sin(tj) * rj;

        if (y > horizonY - 1) continue;
        if (x < -4 || x > w + 4 || y < -4) continue;

        // Density modulation via noise for variety.
        const n = noise.fbm(x * 0.012, y * 0.012, 3);
        if (n < 0.32) continue;             // small bald patches
        const heavy = n > 0.62;

        // Mark: two short perpendicular strokes aligned to radial direction.
        const cosT = Math.cos(tj);
        const sinT = Math.sin(tj);
        const len = 3.4 + (heavy ? 1.4 : 0) + rng.rand() * 0.8;
        const lw = heavy ? 0.55 : 0.42;
        ctx.lineWidth = lw;

        // Radial segment
        ctx.beginPath();
        ctx.moveTo(x - cosT * len, y - sinT * len);
        ctx.lineTo(x + cosT * len, y + sinT * len);
        ctx.stroke();

        // Tangential segment (slightly shorter for woven feel)
        const tlen = len * 0.78;
        ctx.beginPath();
        ctx.moveTo(x + sinT * tlen, y - cosT * tlen);
        ctx.lineTo(x - sinT * tlen, y + cosT * tlen);
        ctx.stroke();
      }
    }

    // A few stray "rays" — longer radial strokes scattered around the sun
    // for additional sunburst emphasis.
    ctx.lineWidth = 0.45;
    const rayCount = 60 + Math.floor(rng.rand() * 40);
    for (let i = 0; i < rayCount; i++) {
      const a = rng.rand() * 2 * Math.PI;
      // Bias rays to go upward / sideways, not down into ground.
      const r0 = sunR + 6 + rng.rand() * 30;
      const r1 = r0 + 40 + rng.rand() * 220;
      const x0 = sx + Math.cos(a) * r0;
      const y0 = sy + Math.sin(a) * r0;
      const x1 = sx + Math.cos(a) * r1;
      const y1 = sy + Math.sin(a) * r1;
      if (y0 > horizonY || y1 > horizonY) continue;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    // Night stars
    if (mode === "night") {
      ctx.fillStyle = "#14110f";
      const stars = 80 + Math.floor(rng.rand() * 60);
      for (let i = 0; i < stars; i++) {
        const x = rng.rand() * w;
        const y = rng.rand() * (horizonY - 20);
        // Avoid sun
        if (Math.hypot(x - sx, y - sy) < sunR + 30) continue;
        const r = rng.rand() < 0.85 ? 0.6 : 1.2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  window.Layers = window.Layers || {};
  window.Layers.sky = drawSky;
})();
