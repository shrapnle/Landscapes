// Sun / Moon: a clean filled circle (paper-colored) with a strong outline.

(function () {
  function drawSun(ctx, ctx_, scene) {
    const { sun, mode } = scene;

    // Knock out the sky texture inside the disc with paper color, then outline.
    ctx.save();
    ctx.fillStyle = window.U.PAPER;
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = window.U.INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(sun.x, sun.y, sun.r, 0, Math.PI * 2);
    ctx.stroke();

    // Moon: add a couple of crater rings.
    if (mode === "night") {
      ctx.lineWidth = 0.7;
      const { rng } = scene;
      const craters = 3 + Math.floor(rng.rand() * 3);
      for (let i = 0; i < craters; i++) {
        const a = rng.rand() * 2 * Math.PI;
        const d = rng.rand() * sun.r * 0.55;
        const cx = sun.x + Math.cos(a) * d;
        const cy = sun.y + Math.sin(a) * d;
        const cr = sun.r * (0.06 + rng.rand() * 0.12);
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  window.Layers = window.Layers || {};
  window.Layers.sun = drawSun;
})();
