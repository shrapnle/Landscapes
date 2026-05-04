// Water: stacked horizontal lines with shimmer breaks. Density tightest near
// the horizon and looser toward the foreground.

(function () {
  function drawWater(ctx, ctx_, scene) {
    const { w, rng, horizonY, waterTopY, waterBottomY } = scene;
    if (waterBottomY <= waterTopY) return;

    ctx.save();
    // Knock out anything behind the water with paper.
    ctx.fillStyle = window.U.PAPER;
    ctx.fillRect(0, waterTopY, w, waterBottomY - waterTopY);

    ctx.strokeStyle = window.U.INK;
    ctx.lineCap = "round";

    const totalH = waterBottomY - waterTopY;
    let y = waterTopY + 1;
    while (y < waterBottomY) {
      // Vertical spacing increases as we move down (horizon perspective).
      const t = (y - waterTopY) / totalH;
      const dy = 1.6 + t * 6.0;
      const lw = 0.45 + t * 0.5;
      ctx.lineWidth = lw;

      // Walk across, drawing dashes with random gaps.
      let x = -20 + rng.rand() * 60;
      while (x < w + 20) {
        const segLen = 30 + rng.rand() * 220 * (0.4 + t);
        const gap = 6 + rng.rand() * 60 * (0.2 + t);
        const x0 = x;
        const x1 = Math.min(w + 20, x + segLen);
        const wob = (rng.rand() - 0.5) * 0.6;
        ctx.beginPath();
        ctx.moveTo(x0, y + wob);
        ctx.lineTo(x1, y - wob);
        ctx.stroke();
        x = x1 + gap;
      }
      y += dy;
    }

    // A thin solid horizon line above the water.
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, waterTopY);
    ctx.lineTo(w, waterTopY);
    ctx.stroke();

    void horizonY;
    ctx.restore();
  }

  window.Layers = window.Layers || {};
  window.Layers.water = drawWater;
})();
