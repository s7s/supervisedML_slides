/* Support vector machines that are really fitted, and drawings for boundaries that bend.
   SVM.classify(points, { C, kernel }) and SVM.regress(points, { C, eps, kernel }) return { f(x), w, b, support }.
   A point is [x1, x2, label] with label 1 or 0 for classify, and [x, y] for regress. */
(() => {
  const dot = (p, q) => { let t = 0; for (let i = 0; i < p.length; i++) t += p[i] * q[i]; return t; };
  const kernels = {
    linear: () => dot,
    poly: (d, c = 1) => (p, q) => (dot(p, q) + c) ** d,
    rbf: (g) => (p, q) => { let t = 0; for (let i = 0; i < p.length; i++) t += (p[i] - q[i]) ** 2; return Math.exp(-g * t); },
  };
  /* The dual problem, solved two weights at a time (SMO): min ½ aᵀQa + pᵀa with yᵀa = 0 and 0 ≤ a ≤ C. */
  const solve = (K, p, y, C, max = 30000, tol = 1e-3) => {
    const n = p.length, a = new Float64Array(n), G = Float64Array.from(p); let hi = 0, lo = 0;
    for (let it = 0; it < max; it++) {
      let i = -1, j = -1; hi = -Infinity; lo = Infinity;
      for (let t = 0; t < n; t++) { const v = -y[t] * G[t]; if ((y[t] > 0 ? a[t] < C : a[t] > 0) && v > hi) { hi = v; i = t; } if ((y[t] > 0 ? a[t] > 0 : a[t] < C) && v < lo) { lo = v; j = t; } }
      if (i < 0 || j < 0 || hi - lo < tol) break;
      const curve = Math.max(1e-12, K[i][i] + K[j][j] - 2 * K[i][j]); let s = (hi - lo) / curve;
      s = Math.min(s, y[i] > 0 ? C - a[i] : a[i], y[j] > 0 ? a[j] : C - a[j]);
      a[i] += y[i] * s; a[j] -= y[j] * s;
      for (let t = 0; t < n; t++) G[t] += y[t] * s * (K[t][i] - K[t][j]);
    }
    return [a, (hi + lo) / 2];
  };
  const matrix = (X, k) => X.map((p) => X.map((q) => k(p, q)));
  const model = (X, v, b, k, extra) => { const S = X.map((x, i) => [x, v[i]]).filter((s) => Math.abs(s[1]) > 1e-7); return { b, v, support: X.map((_, i) => i).filter((i) => Math.abs(v[i]) > 1e-7), f: (...x) => S.reduce((t, [q, c]) => t + c * k(x, q), b), w: X[0].map((_, d) => X.reduce((t, x, i) => t + v[i] * x[d], 0)), ...extra }; };
  window.SVM = {
    kernels, dot,
    classify(pts, { C = 1, kernel = dot } = {}) {
      const X = pts.map((p) => p.slice(0, -1)), y = pts.map((p) => (p[p.length - 1] ? 1 : -1)), [a, b] = solve(matrix(X, kernel), y.map(() => -1), y, C);
      return model(X, y.map((l, i) => l * a[i]), b, kernel, { alpha: a });
    },
    regress(pts, { C = 1, eps = .1, kernel = dot } = {}) {
      const X = pts.map((p) => p.slice(0, -1)), t = pts.map((p) => p[p.length - 1]), n = X.length, M = matrix(X, kernel), K = Array.from({ length: 2 * n }, (_, i) => { const r = new Float64Array(2 * n); for (let j = 0; j < 2 * n; j++) r[j] = M[i % n][j % n]; return r; });
      const [a, b] = solve(K, [...t.map((v) => eps - v), ...t.map((v) => eps + v)], Array.from({ length: 2 * n }, (_, i) => (i < n ? 1 : -1)), C);
      return model(X, X.map((_, i) => a[i] - a[i + n]), b, kernel);
    },
    /* Two coloured sides and the boundary f = 0 for any function of two features. lines adds other levels, for example the margin. */
    field(s, g, { xs, ys }, k = { 0: {} }, { nx = 66, ny = 44, lines = [] } = {}) {
      const e = s.g(`<g style="opacity:.5"><rect style="fill:var(--bf)" x="${g.X(xs[0])}" y="${g.Y(ys[1])}" width="${g.X(xs[1]) - g.X(xs[0])}" height="${g.Y(ys[0]) - g.Y(ys[1])}"/><path style="fill:var(--af)" shape-rendering="crispEdges"/></g><path class="s n" style="stroke-width:6"/>${lines.map(() => '<path class="s n dash" style="stroke-width:3"/>').join('')}`, k);
      e.parentNode.prepend(e); const P = [...e.querySelectorAll('path')], X = (i) => g.X(xs[0] + (xs[1] - xs[0]) * i / nx), Y = (j) => g.Y(ys[0] + (ys[1] - ys[0]) * j / ny), r = (v) => v.toFixed(1);
      return { e, set(f) {
        const V = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => f(xs[0] + (xs[1] - xs[0]) * i / nx, ys[0] + (ys[1] - ys[0]) * j / ny)));
        const trace = (level, fill) => {
          let d = '', area = '';
          for (let j = 0; j < ny; j++) for (let i = 0, run = -1; i <= nx; i++) {
            const q = i < nx ? [V[j][i] - level, V[j][i + 1] - level, V[j + 1][i + 1] - level, V[j + 1][i] - level] : null, all = q && q.every((v) => v >= 0);
            if (all && run < 0) run = i; if (!all && run >= 0) { area += `M${r(X(run))},${r(Y(j))}H${r(X(i))}V${r(Y(j + 1))}H${r(X(run))}Z`; run = -1; }
            if (!q || all || q.every((v) => v < 0)) continue;
            const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], poly = [], cut = [];
            for (let m = 0; m < 4; m++) { const u = q[m], v = q[(m + 1) % 4], a = c[m], b = c[(m + 1) % 4]; if (u >= 0) poly.push(a); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v), z = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; poly.push(z); cut.push(z); } }
            area += `M${poly.map(([a, b]) => `${r(X(a))},${r(Y(b))}`).join('L')}Z`;
            for (let m = 0; m + 1 < cut.length; m += 2) d += `M${r(X(cut[m][0]))},${r(Y(cut[m][1]))}L${r(X(cut[m + 1][0]))},${r(Y(cut[m + 1][1]))}`;
          }
          if (fill) P[0].setAttribute('d', area); return d;
        };
        P[1].setAttribute('d', trace(0, true)); lines.forEach((l, i) => P[i + 2].setAttribute('d', trace(l)));
      } };
    },
    /* A simple 3D view: turn and tilt in degrees. Returns a function from [x, y, z] to [screen x, screen y, depth]. */
    view(turn, tilt, scale, cx, cy) { const t = turn * Math.PI / 180, u = tilt * Math.PI / 180, [ct, st, cu, su] = [Math.cos(t), Math.sin(t), Math.cos(u), Math.sin(u)]; return ([x, y, z]) => { const a = x * ct - y * st, b = x * st + y * ct; return [cx + a * scale, cy - (z * cu + b * su) * scale, b * cu - z * su]; }; },
  };
})();
