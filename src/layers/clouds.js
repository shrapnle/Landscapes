// Clouds: outlined puffy shapes built from overlapping arcs.

(function () {
  function drawCloud(ctx, cx, cy, scale, rng) {
    // Build a varied cluster of bumps. Heights and radii vary so the cloud
    // doesn't look like a row of identical teeth.
    const bumps = 3 + Math.floor(rng.rand() * 3);
    const totalW = scale * (1.2 + rng.rand() * 0.5);
    const baseY = cy;
    const tops = [];
    let cursor = cx - totalW / 2;
    for (let i = 0; i < bumps; i++) {
      const r = scale * (0.16 + rng.rand() * 0.22);
      // Place bump centers, allowing slight horizontal overlap.
      cursor += r * (0.55 + rng.rand() * 0.4);
      const liftBias = 1 - Math.abs((i + 0.5) / bumps - 0.5) * 1.3; // taller in middle
      const lift = r * (0.5 + Math.max(0, liftBias) * 0.9 + rng.rand() * 0.3);
      tops.push({ x: cursor, y: baseY - lift, r });
      cursor += r * (0.55 + rng.rand() * 0.3);
    }

    // Outline path: connect each bump as a tangent arc; close along the base.
    const left = tops[0];
    const right = tops[tops.length - 1];
    ctx.beginPath();
    ctx.moveTo(left.x - left.r, baseY);
    for (const b of tops) {
      // sweep over the top of each bump
      ctx.arc(b.x, b.y, b.r, Math.PI, 0, false);
    }
    ctx.lineTo(right.x + right.r, baseY);
    // Slightly wavy underside instead of straight line.
    const underSegs = 6;
    for (let s = underSegs; s >= 1; s--) {
      const t = s / (underSegs + 1);
      const ux = right.x + right.r + (left.x - left.r - (right.x + right.r)) * (1 - t);
      const uy = baseY + Math.sin(t * Math.PI) * scale * 0.025 + (rng.rand() - 0.5) * 1.2;
      ctx.lineTo(ux, uy);
    }
    ctx.closePath();

    ctx.fillStyle = window.U.PAPER;
    ctx.fill();
    ctx.strokeStyle = window.U.INK;
    ctx.lineWidth = 1.0;
    ctx.stroke();

    // Tiny inner dots for stippling.
    ctx.fillStyle = window.U.INK;
    const stipple = Math.floor(scale * 0.3);
    for (let i = 0; i < stipple; i++) {
      const t = rng.rand();
      const idx = Math.min(tops.length - 1, Math.floor(t * tops.length));
      const b = tops[idx];
      const a = Math.PI + rng.rand() * Math.PI;
      const rr = b.r * (0.55 + rng.rand() * 0.35);
      const px = b.x + Math.cos(a) * rr;
      const py = b.y + Math.sin(a) * rr;
      // Keep stipples inside cloud visually
      if (py > baseY - 2) continue;
      ctx.beginPath();
      ctx.arc(px, py, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawClouds(ctx, ctx_, scene) {
    const { w, rng, sun, horizonY } = scene;
    ctx.save();

    const count = 2 + Math.floor(rng.rand() * 3);
    const placed = [];
    for (let i = 0; i < count; i++) {
      let attempts = 0, x, y, scale, ok = false;
      while (attempts < 24 && !ok) {
        x = rng.rand() * w;
        y = horizonY - 60 - rng.rand() * 240;
        scale = 110 + rng.rand() * 130;
        const sunGap = sun.r + scale * 0.85 + 30;
        const sunClear = Math.hypot(x - sun.x, y - sun.y) > sunGap;
        const farFromOthers = placed.every(
          (p) => Math.hypot(p.x - x, p.y - y) > p.scale * 0.9 + scale * 0.9
        );
        ok = sunClear && farFromOthers;
        attempts++;
      }
      if (!ok) continue;     // skip rather than crowd the sun
      placed.push({ x, y, scale });
      drawCloud(ctx, x, y, scale, rng);
    }

    ctx.restore();
  }

  window.Layers = window.Layers || {};
  window.Layers.clouds = drawClouds;
})();
