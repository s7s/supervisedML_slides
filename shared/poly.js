/* Real polynomial models, fitted in the browser, for the lectures about curves, overfitting and regularization.

   Poly.fit(points, degree)              the best curve (least squares). Returns a function f(x).
   Poly.shrink(points, degree, l1, l2)   the same with a complexity cost: MSE / 2 + l1 * sum|w| + l2 * sum w².
                                         Returns { f, w }. The powers of x are scaled first, so the weights can be compared.
   Poly.rmse(f, points)
   x is expected between -5 and 5. */
window.Poly = (() => {
  const R = 5, sum = (a) => a.reduce((t, v) => t + v, 0);
  /* Legendre polynomials: the same curves as 1, x, x², ... but safe to compute with. */
  const base = (x, d) => { const t = x / R, p = [1, t]; for (let k = 1; k < d; k++) p.push(((2 * k + 1) * t * p[k] - k * p[k - 1]) / (k + 1)); return p.slice(0, d + 1); };
  /* Least squares by QR (Gram-Schmidt, done twice for accuracy). */
  function least(A, y) {
    const n = A.length, m = A[0].length, Q = [], U = Array.from({ length: m }, () => Array(m).fill(0));
    for (let j = 0; j < m; j++) {
      const v = A.map((r) => r[j]);
      for (let twice = 0; twice < 2; twice++) for (let i = 0; i < j; i++) { const c = sum(v.map((e, k) => e * Q[i][k])); U[i][j] += c; for (let k = 0; k < n; k++) v[k] -= c * Q[i][k]; }
      const l = Math.sqrt(sum(v.map((e) => e * e))) || 1e-12; U[j][j] = l; Q.push(v.map((e) => e / l));
    }
    const w = Array(m).fill(0), q = Q.map((v) => sum(v.map((e, k) => e * y[k])));
    for (let i = m - 1; i >= 0; i--) { let t = q[i]; for (let j = i + 1; j < m; j++) t -= U[i][j] * w[j]; w[i] = t / U[i][i]; }
    return w;
  }
  const fit = (pts, d) => { const w = least(pts.map(([x]) => base(x, d)), pts.map((p) => p[1])); return (x) => sum(base(x, d).map((b, i) => b * w[i])); };

  function shrink(pts, d, l1 = 0, l2 = 0) {
    const n = pts.length, pow = (x) => Array.from({ length: d }, (_, i) => (x / R) ** (i + 1)), X = pts.map(([x]) => pow(x)), my = sum(pts.map((p) => p[1])) / n;
    const mu = X[0].map((_, j) => sum(X.map((r) => r[j])) / n), sd = mu.map((m, j) => Math.sqrt(sum(X.map((r) => (r[j] - m) ** 2)) / n));
    const Z = X.map((r) => r.map((v, j) => (v - mu[j]) / sd[j])), y = pts.map((p) => p[1] - my);
    let w;
    if (!l1) { // l2 as extra rows
      const g = Math.sqrt(2 * l2 * n); w = least([...Z, ...(l2 ? mu.map((_, j) => mu.map((_, k) => (j === k ? g : 0))) : [])], [...y, ...(l2 ? mu.map(() => 0) : [])]);
    } else { // one weight at a time, with soft thresholding
      w = Array(d).fill(0); const e = [...y];
      for (let it = 0; it < 3000; it++) { let big = 0; for (let j = 0; j < d; j++) { let c = 0; for (let i = 0; i < n; i++) c += Z[i][j] * (e[i] + Z[i][j] * w[j]); c /= n; const v = Math.sign(c) * Math.max(0, Math.abs(c) - l1) / (1 + 2 * l2), h = v - w[j]; if (h) { for (let i = 0; i < n; i++) e[i] -= h * Z[i][j]; w[j] = v; big = Math.max(big, Math.abs(h)); } } if (big < 1e-5) break; }
    }
    return { w, f: (x) => my + sum(pow(x).map((v, j) => w[j] * (v - mu[j]) / sd[j])) };
  }
  const rmse = (f, pts) => Math.sqrt(sum(pts.map(([x, y]) => (f(x) - y) ** 2)) / pts.length);
  return { fit, shrink, rmse };
})();
