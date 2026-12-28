/* Graphs with axes, straight lines and houses, for the lectures about fitting a line.

   const g = Plot.axes(s, { x, y, w, h, xs: [0, 8], ys: [0, 500], xt: [1, 2], yt: [100], xl: 'Rooms', yl: 'Price' });
   g.X(v), g.Y(v)     data to picture units
   g.line(cls)        a straight line. Call .set(slope, height) to place it; it stops at the edges of the graph.
   g.gaps(cls)        the distances from points to a line. Call .set(points, slope, height).
   Plot.glide(...)    moves a list of numbers to new values and redraws on the way. */
window.Plot = (() => {
  const neat = (v) => String(v).replace('-', '−');
  function axes(s, { x = 110, y = 130, w = 1000, h = 440, xs = [0, 8], ys = [0, 500], xt = [], yt = [], xl = '', yl = '', cross = false, keys = { 0: {} } }) {
    const X = (v) => x + (v - xs[0]) / (xs[1] - xs[0]) * w, Y = (v) => y + h - (v - ys[0]) / (ys[1] - ys[0]) * h;
    const lines = cross ? `M${X(0)},${y}V${y + h}M${x},${Y(0)}H${x + w}` : `M${x},${y}V${y + h}H${x + w}`;
    s.g(`<path class="s n sl" d="${lines}"/>${xt.map((v) => `<text class="sm m dim" x="${X(v)}" y="${y + h + 30}">${neat(v)}</text>`).join('')}${yt.map((v) => `<text class="sm e dim" x="${x - 12}" y="${Y(v) + 8}">${neat(v)}</text>`).join('')}`
      + `<text class="sm e dim" x="${x + w}" y="${cross ? Y(0) + 32 : xt.length ? y + h - 14 : y + h + 32}">${xl}</text><text class="sm dim" x="${cross ? X(0) + 14 : x + 14}" y="${y + 14}">${yl}</text>`, keys);
    const path = (cls, k, style) => s.g(`<path class="s n ${cls}" style="${style}"/>`, k).firstElementChild;
    const ring = [[xs[0], ys[0]], [xs[1], ys[0]], [xs[1], ys[1]], [xs[0], ys[1]]];
    const walk = (a, b, c, see) => ring.forEach((p, i) => { const q = ring[(i + 1) % 4], f = a * p[0] + b * p[1] + c, n = a * q[0] + b * q[1] + c; see(p, f, f * n < 0 ? [p[0] + (q[0] - p[0]) * f / (f - n), p[1] + (q[1] - p[1]) * f / (f - n)] : null); });
    const spot = ([u, v]) => `${X(u).toFixed(1)},${Y(v).toFixed(1)}`;
    const part = (a, b, c) => { const out = []; walk(a, b, c, (p, f, m) => { if (f >= 0) out.push(p); if (m) out.push(m); }); return out.map(spot).join(' '); };
    const ends = (a, b, c) => { const out = []; walk(a, b, c, (p, f, m) => { if (f === 0) out.push(p); if (m) out.push(m); }); return out.slice(0, 2); };
    return {
      X, Y,
      /* A boundary a·x + b·y + c = 0, for lectures about classes. zones colours the two sides, cut draws the line. Both have set(a, b, c), and zones leaves the scores between -m and m empty with set(a, b, c, m). */
      zones(k = { 0: {} }) {
        const both = s.g('<polygon style="fill:var(--af)"/><polygon style="fill:var(--bf)"/>', k), [p, q] = both.children;
        both.parentNode.prepend(both);
        for (const e of [p, q]) e.style.opacity = .5;
        return { set(a, b, c, m = 0) { p.setAttribute('points', part(a, b, c - m)); q.setAttribute('points', part(-a, -b, -c - m)); } };
      },
      cut(cls = '', k = { 0: {} }, style = 'stroke-width:6') {
        const e = path(cls, k, style);
        return { e, set(a, b, c) { const p = ends(a, b, c); e.setAttribute('d', p.length > 1 ? 'M' + p.map(spot).join('L') : ''); } };
      },
      /* A curve that stops at the edges of the graph. set(f) places it. To move it, glide c.v to c.sample(f) with c.draw. */
      curve(cls = '', k = { 0: {} }, style = 'stroke-width:5') {
        const N = 240, e = s.g(`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" style="overflow:hidden"><path class="s n ${cls}" style="${style}"/></svg>`, k).querySelector('path');
        const far = ys[1] - ys[0], keep = (v) => Math.max(ys[0] - far, Math.min(ys[1] + far, v)), at = Array.from({ length: N + 1 }, (_, i) => xs[0] + (xs[1] - xs[0]) * i / N);
        const c = { e, v: at.map(() => 0), sample: (f) => at.map((v) => keep(f(v))), draw: () => e.setAttribute('d', 'M' + c.v.map((v, i) => `${X(at[i]).toFixed(1)},${Y(v).toFixed(1)}`).join('L')), set(f) { c.v = c.sample(f); c.draw(); } };
        return c;
      },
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
  /* Controls for the demos. They give the keyboard back to the clicker after a mouse or touch. */
  const range = (id, label, min, max, value, step, w) => `<label>${label} <input data-${id} type="range" min="${min}" max="${max}" step="${step}" value="${value}" style="width:${w}px;vertical-align:middle;accent-color:var(--a)"></label>`;
  const free = (input) => input.addEventListener('change', () => { if (!input.matches(':focus-visible')) input.blur(); });
  /* Buttons where one is chosen. pick(i) runs on a click; the returned function marks a choice. */
  const choice = (box, pick) => { const all = [...box.querySelectorAll('button')], mark = (i) => all.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); all.forEach((b, i) => b.addEventListener('click', () => { mark(i); pick(i); })); return mark; };
  /* Points: circles are for training, triangles for validation or testing. */
  const mark = { train: '<circle class="s a" r="10"/>', valid: '<path class="s b" d="M0,-13L13,10H-13Z"/>' };
  return { axes, glide, fit, nudge, range, free, choice, mark };
})();
