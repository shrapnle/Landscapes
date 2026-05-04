// Drawing utilities. Exposed on window.U.

(function () {
  const INK = "#14110f";
  const PAPER = "#f3efe4";

  function setupHiDpi(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.width;   // logical px from attribute
    const h = canvas.height;
    canvas.style.aspectRatio = `${w} / ${h}`;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    return { ctx, w, h, dpr };
  }

  function clear(ctx, w, h, color = PAPER) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Slightly hand-drawn line: small jitter on each subsegment.
  function wobblyLine(ctx, x1, y1, x2, y2, jitter, rng, segments) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const segs = segments != null ? segments : Math.max(2, Math.round(len / 6));
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      const px = x1 + dx * t;
      const py = y1 + dy * t;
      const ox = (rng.rand() - 0.5) * jitter;
      const oy = (rng.rand() - 0.5) * jitter;
      ctx.lineTo(px + ox, py + oy);
    }
    ctx.stroke();
  }

  function strokeCircle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  function fillCircle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Smoothed polyline through points.
  function smoothPath(ctx, pts, close) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const mx = (x0 + x1) / 2;
      const my = (y0 + y1) / 2;
      ctx.quadraticCurveTo(x0, y0, mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
    if (close) ctx.closePath();
  }

  window.U = {
    INK, PAPER,
    setupHiDpi, clear,
    wobblyLine, strokeCircle, fillCircle, smoothPath,
  };
})();
