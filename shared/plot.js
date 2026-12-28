/* Graphs with axes, straight lines and houses, for the lectures about fitting a line.

   const g = Plot.axes(s, { x, y, w, h, xs: [0, 8], ys: [0, 500], xt: [1, 2], yt: [100], xl: 'Rooms', yl: 'Price' });
   g.X(v), g.Y(v)     data to picture units
   g.line(cls)        a straight line. Call .set(slope, height) to place it; it stops at the edges of the graph.
   g.gaps(cls)        the distances from points to a line. Call .set(points, slope, height).
   Plot.glide(...)    moves a list of numbers to new values and redraws on the way. */
window.Plot = (() => {
  function axes(s, { x = 110, y = 130, w = 1000, h = 440, xs = [0, 8], ys = [0, 500], xt = [], yt = [], xl = '', yl = '', cross = false, keys = { 0: {} } }) {
    const X = (v) => x + (v - xs[0]) / (xs[1] - xs[0]) * w, Y = (v) => y + h - (v - ys[0]) / (ys[1] - ys[0]) * h;
    const lines = cross ? `M${X(0)},${y}V${y + h}M${x},${Y(0)}H${x + w}` : `M${x},${y}V${y + h}H${x + w}`;
    s.g(`<path class="s n sl" d="${lines}"/>${xt.map((v) => `<text class="sm m dim" x="${X(v)}" y="${y + h + 30}">${v}</text>`).join('')}${yt.map((v) => `<text class="sm e dim" x="${x - 12}" y="${Y(v) + 8}">${v}</text>`).join('')}`
      + `<text class="sm e dim" x="${x + w}" y="${cross ? Y(0) + 32 : xt.length ? y + h - 14 : y + h + 32}">${xl}</text><text class="sm dim" x="${cross ? X(0) + 14 : x + 14}" y="${y + 14}">${yl}</text>`, keys);
    const path = (cls, k, style) => s.g(`<path class="s n ${cls}" style="${style}"/>`, k).firstElementChild;
    return {
      X, Y,
      line(cls = '', k = { 0: {} }, style = 'stroke-width:5') {
        const e = path(cls, k, style);
        return { e, set(m, b) {
          let [p, q] = xs;
          if (m) { const u = (ys[0] - b) / m, v = (ys[1] - b) / m; p = Math.max(p, Math.min(u, v)); q = Math.min(q, Math.max(u, v)); }
          const on = p < q && (m || (b >= ys[0] && b <= ys[1]));
          e.setAttribute('d', on ? `M${X(p).toFixed(1)},${Y(m * p + b).toFixed(1)}L${X(q).toFixed(1)},${Y(m * q + b).toFixed(1)}` : '');
        } };
      },
      gaps(cls = 'sb', k = { 0: {} }) {
        const e = path(cls, k, 'stroke-width:4;stroke-dasharray:2 8');
        return { e, set: (pts, m, b) => e.setAttribute('d', pts.map(([r, p]) => `M${X(r)},${Y(p)}V${Math.max(y, Math.min(y + h, Y(m * r + b))).toFixed(1)}`).join('')) };
      },
    };
  }

  /* cur is changed in place, so the next move starts from what is on the screen. */
  const glide = (s, cur, to, ms, draw, instant) => { const from = [...cur]; s.tween(ms, (q) => { from.forEach((v, i) => { cur[i] = v + (to[i] - v) * q; }); draw(); }, instant); };

  /* The best line for a list of [x, y] points (least squares). */
  const fit = (pts) => { const n = pts.length, a = pts.reduce((t, p) => t + p[0], 0) / n, c = pts.reduce((t, p) => t + p[1], 0) / n, m = pts.reduce((t, p) => t + (p[0] - a) * (p[1] - c), 0) / pts.reduce((t, p) => t + (p[0] - a) ** 2, 0); return [m, c - m * a]; };
  /* One move of the square trick. */
  const nudge = ([m, b], [r, p], rate) => { const e = p - (m * r + b); return [m + rate * r * e, b + rate * e]; };
  return { axes, glide, fit, nudge };
})();
