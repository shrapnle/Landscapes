// Mountains: jagged silhouette filled with paper color, with low-poly facet
// lines drawn from the ridge down to the base — matching the reference style.

(function () {
  // Midpoint displacement to build a ragged ridgeline between two anchors.
  function ridge(rng, x0, y0, x1, y1, depth, rough) {
    if (depth <= 0) return [[x0, y0], [x1, y1]];
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2 + (rng.rand() - 0.5) * rough;
    const left = ridge(rng, x0, y0, mx, my, depth - 1, rough * 0.55);
    const right = ridge(rng, mx, my, x1, y1, depth - 1, rough * 0.55);
    return left.slice(0, -1).concat(right);
  }

  function drawRange(ctx, scene, opts) {
    const { rng } = scene;
    const { baseY, peakY, x0, x1, peaks, lineWidth, facetCount, sunGuard } = opts;

    // Build a series of peaks across the range.
    const anchors = [[x0, baseY]];
    const segW = (x1 - x0) / peaks;
    for (let i = 1; i <= peaks; i++) {
      const px = x0 + segW * i - segW / 2 + (rng.rand() - 0.5) * segW * 0.4;
      const py = peakY + (rng.rand() - 0.5) * (baseY - peakY) * 0.35;
      anchors.push([px, py]);
      // valley
      anchors.push([x0 + segW * i, baseY - (rng.rand() - 0.2) * 12]);
    }

    // Refine via midpoint displacement
    const ridgePts = [];
    for (let i = 0; i < anchors.length - 1; i++) {
      const [ax, ay] = anchors[i];
      const [bx, by] = anchors[i + 1];
      const seg = ridge(rng, ax, ay, bx, by, 3, Math.abs(by - ay) * 0.3 + 8);
      if (i === 0) ridgePts.push(...seg);
      else ridgePts.push(...seg.slice(1));
    }

    // Optional: lower the ridge in a band around the sun so the sun's top
    // arc cleanly crests above the silhouette (matches the reference image).
    if (sunGuard) {
      const { sx, sy, sr, exposure } = sunGuard;
      const minY = sy - sr * (1 + exposure); // ridge must not be above this
      const band = sr * 1.6;
      for (let i = 0; i < ridgePts.length; i++) {
        const [px, py] = ridgePts[i];
        const d = Math.abs(px - sx);
        if (d > band) continue;
        // Falloff: full lowering at center, none at band edge.
        const k = 1 - d / band;
        // Smooth it
        const w = k * k * (3 - 2 * k);
        const target = sy + sr * 0.15 + (1 - w) * (py - (sy + sr * 0.15));
        const lowered = Math.max(py, Math.min(target, baseY - 4));
        // Ensure we keep the ridge below the exposed sun top.
        ridgePts[i] = [px, Math.max(lowered, minY + 1)];
      }
    }

    // Fill silhouette with paper color (so it knocks out the sky behind).
    ctx.fillStyle = window.U.PAPER;
    ctx.beginPath();
    ctx.moveTo(x0, baseY + 30);
    for (const [px, py] of ridgePts) ctx.lineTo(px, py);
    ctx.lineTo(x1, baseY + 30);
    ctx.closePath();
    ctx.fill();

    // Stroke the ridgeline.
    ctx.strokeStyle = window.U.INK;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(ridgePts[0][0], ridgePts[0][1]);
    for (let i = 1; i < ridgePts.length; i++) ctx.lineTo(ridgePts[i][0], ridgePts[i][1]);
    ctx.stroke();

    // Facet lines: from selected ridge points down to the base, plus
    // diagonals between adjacent verts to suggest planes.
    ctx.lineWidth = Math.max(0.5, lineWidth * 0.6);
    const stepIdx = Math.max(2, Math.floor(ridgePts.length / facetCount));
    for (let i = stepIdx; i < ridgePts.length - 1; i += stepIdx) {
      const [px, py] = ridgePts[i];
      // down-line to base with a slight tilt
      const tiltX = (rng.rand() - 0.5) * 30;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + tiltX, baseY + 8);
      ctx.stroke();

      // a diagonal to a non-adjacent vertex above the base
      const j = Math.min(ridgePts.length - 1, i + Math.floor(stepIdx * 0.7));
      const [qx, qy] = ridgePts[j];
      const ty = baseY - (baseY - Math.max(py, qy)) * (0.15 + rng.rand() * 0.35);
      const tx = (px + qx) / 2 + (rng.rand() - 0.5) * 20;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(tx, ty);
      ctx.lineTo(qx, qy);
      ctx.stroke();
    }
  }

  function drawMountains(ctx, ctx_, scene) {
    const { w, rng, horizonY, sun } = scene;
    ctx.save();

    // Far range — smaller, lighter, behind the sun if the sun is low.
    const farBase = horizonY + 4;
    const farPeak = horizonY - 80 - rng.rand() * 60;
    drawRange(ctx, scene, {
      x0: -40, x1: w + 40,
      baseY: farBase, peakY: farPeak,
      peaks: 3 + Math.floor(rng.rand() * 3),
      lineWidth: 0.8,
      facetCount: 6,
    });

    // Near range — bigger, darker, partially overlapping the sun like the refs.
    const nearBase = horizonY + 6;
    const nearPeak = horizonY - 160 - rng.rand() * 100;

    // Lower the near ridge around the sun so the sun's top crests cleanly.
    drawRange(ctx, scene, {
      x0: -40, x1: w + 40,
      baseY: nearBase, peakY: nearPeak,
      peaks: 2 + Math.floor(rng.rand() * 2),
      lineWidth: 1.3,
      facetCount: 5,
      sunGuard: { sx: sun.x, sy: sun.y, sr: sun.r, exposure: 0.35 },
    });

    // Knock out the sun's lower half if the near range crosses it: handled by
    // the silhouette fill since mountains are drawn after sky+sun. The sun
    // still pokes above wherever the ridgeline doesn't reach.

    void sun;
    ctx.restore();
  }

  window.Layers = window.Layers || {};
  window.Layers.mountains = drawMountains;
})();
