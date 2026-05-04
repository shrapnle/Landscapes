// Flora: dense pen-style foreground of flowers, leaves, grass, and mushrooms.
// Plants are placed on a jittered grid and drawn back-to-front for overlap.

(function () {
  function leaf(ctx, x, y, size, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const len = size;
    const wid = size * 0.5;
    // Two arcs forming an almond shape.
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(
      x + c * len * 0.4 - s * wid, y + s * len * 0.4 + c * wid,
      x + c * len * 0.7 - s * wid * 0.6, y + s * len * 0.7 + c * wid * 0.6,
      x + c * len, y + s * len,
    );
    ctx.bezierCurveTo(
      x + c * len * 0.7 + s * wid * 0.6, y + s * len * 0.7 - c * wid * 0.6,
      x + c * len * 0.4 + s * wid, y + s * len * 0.4 - c * wid,
      x, y,
    );
    ctx.fillStyle = window.U.PAPER;
    ctx.fill();
    ctx.lineWidth = 0.7;
    ctx.stroke();
    // Center vein.
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + c * len * 0.95, y + s * len * 0.95);
    ctx.lineWidth = 0.45;
    ctx.stroke();
  }

  function flower(ctx, x, y, size, rng) {
    const petals = rng.chance(0.7) ? 5 : (rng.chance(0.5) ? 6 : 4);
    const pr = size * 0.45;
    const ringR = size * 0.55;
    const phase = rng.rand() * Math.PI * 2;
    // Petals (filled with paper to mask underlying strokes, then outlined).
    for (let i = 0; i < petals; i++) {
      const a = phase + (i / petals) * Math.PI * 2;
      const px = x + Math.cos(a) * ringR;
      const py = y + Math.sin(a) * ringR;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fillStyle = window.U.PAPER;
      ctx.fill();
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
    // Center disk.
    ctx.beginPath();
    ctx.arc(x, y, size * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = window.U.PAPER;
    ctx.fill();
    ctx.lineWidth = 0.7;
    ctx.stroke();
    // A few stamens.
    const stamens = 4 + Math.floor(rng.rand() * 4);
    ctx.lineWidth = 0.4;
    for (let i = 0; i < stamens; i++) {
      const a = rng.rand() * Math.PI * 2;
      const r = size * 0.12;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
    }
  }

  function grassTuft(ctx, x, y, size, rng) {
    const blades = 4 + Math.floor(rng.rand() * 4);
    ctx.lineWidth = 0.55;
    for (let i = 0; i < blades; i++) {
      const t = i / (blades - 1);
      const a = -Math.PI / 2 + (t - 0.5) * 0.9;
      const len = size * (0.7 + rng.rand() * 0.5);
      const cx = x + Math.cos(a) * len * 0.4;
      const cy = y + Math.sin(a) * len * 0.4 - 1;
      const ex = x + Math.cos(a) * len;
      const ey = y + Math.sin(a) * len;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      ctx.stroke();
    }
  }

  function mushroom(ctx, x, y, size, rng) {
    const capR = size * 0.55;
    const capH = size * 0.45;
    const stemH = size * 0.6;
    const stemW = size * 0.25;
    // Stem
    ctx.beginPath();
    ctx.moveTo(x - stemW / 2, y);
    ctx.lineTo(x - stemW / 2, y - stemH);
    ctx.quadraticCurveTo(x, y - stemH - 2, x + stemW / 2, y - stemH);
    ctx.lineTo(x + stemW / 2, y);
    ctx.closePath();
    ctx.fillStyle = window.U.PAPER;
    ctx.fill();
    ctx.lineWidth = 0.7;
    ctx.stroke();
    // Cap
    ctx.beginPath();
    ctx.moveTo(x - capR, y - stemH + 2);
    ctx.quadraticCurveTo(x, y - stemH - capH, x + capR, y - stemH + 2);
    ctx.closePath();
    ctx.fillStyle = window.U.PAPER;
    ctx.fill();
    ctx.stroke();
    // Cap dots
    const spots = 3 + Math.floor(rng.rand() * 3);
    ctx.fillStyle = window.U.INK;
    for (let i = 0; i < spots; i++) {
      const dx = (rng.rand() - 0.5) * capR * 1.4;
      const dy = -stemH - rng.rand() * capH * 0.6;
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 0.9 + rng.rand() * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function plant(ctx, x, y, size, rng) {
    // Stem (slightly wobbly).
    const stemH = size * (1.1 + rng.rand() * 0.7);
    const sway = (rng.rand() - 0.5) * size * 0.3;
    ctx.strokeStyle = window.U.INK;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sway * 0.5, y - stemH * 0.5, x + sway, y - stemH);
    ctx.stroke();

    // 1-2 leaves on the stem.
    const leafCount = rng.chance(0.7) ? 2 : 1;
    for (let i = 0; i < leafCount; i++) {
      const t = 0.35 + i * 0.35;
      const lx = x + sway * t;
      const ly = y - stemH * t;
      const lsize = size * (0.55 + rng.rand() * 0.35);
      const dir = rng.chance(0.5) ? 1 : -1;
      leaf(ctx, lx, ly, lsize, dir * (0.2 + rng.rand() * 0.4));
    }

    // Flower head at the top.
    flower(ctx, x + sway, y - stemH, size * (0.7 + rng.rand() * 0.3), rng);
  }

  function drawFlora(ctx, ctx_, scene) {
    const { w, h, rng, floraTopY } = scene;
    ctx.save();
    ctx.strokeStyle = window.U.INK;

    // Optional ground line at top of foreground.
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(0, floraTopY);
    ctx.lineTo(w, floraTopY);
    ctx.stroke();

    // Build a list of plants on a jittered grid, sort by y, draw back-to-front.
    // Sizes scale strongly with depth so foreground flowers read as individual
    // blooms (matching the reference closeups).
    const items = [];
    for (let y = floraTopY - 4; y < h + 20; ) {
      const t = Math.max(0, Math.min(1, (y - floraTopY) / Math.max(1, h - floraTopY)));
      const baseSize = 11 + Math.pow(t, 1.4) * 30;     // big in front, small at back
      const colSpacing = 16 + (1 - t) * 6;
      const rowSpacing = 11 + Math.pow(t, 1.3) * 14;
      for (let x = -colSpacing; x < w + colSpacing; x += colSpacing) {
        const jx = x + (rng.rand() - 0.5) * colSpacing * 1.2;
        const jy = y + (rng.rand() - 0.5) * rowSpacing * 0.9;
        if (jy < floraTopY - 6) continue;
        const size = baseSize * (0.7 + rng.rand() * 0.6);
        const r = rng.rand();
        let kind = "flower";
        if (r < 0.16) kind = "grass";
        else if (r < 0.18 && t > 0.5) kind = "mushroom";
        items.push({ x: jx, y: jy, size, kind });
      }
      y += rowSpacing;
    }
    items.sort((a, b) => a.y - b.y);

    for (const it of items) {
      switch (it.kind) {
        case "grass":    grassTuft(ctx, it.x, it.y, it.size * 0.9, rng); break;
        case "mushroom": mushroom(ctx, it.x, it.y, it.size * 1.0, rng); break;
        default:         plant(ctx, it.x, it.y, it.size, rng);
      }
    }

    // Final scattering of grass strokes at the very base.
    ctx.lineWidth = 0.4;
    for (let i = 0; i < 350; i++) {
      const x = rng.rand() * w;
      const y = floraTopY + 4 + rng.rand() * (h - floraTopY - 4);
      const a = -Math.PI / 2 + (rng.rand() - 0.5) * 0.8;
      const len = 4 + rng.rand() * 7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }

    ctx.restore();
  }

  window.Layers = window.Layers || {};
  window.Layers.flora = drawFlora;
})();
