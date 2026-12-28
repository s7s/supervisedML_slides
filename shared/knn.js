/* K-nearest neighbors, calculated live in the page.

   Knn.near(X, q, k)      the indexes of the k rows of X nearest to q
   Knn.vote(ids, y)       the share of class 1 among them. Knn.mean(ids, y) is the average label.
   Knn.classify(X, y, q, k)   0 or 1
   Knn.field(s, g, X, y, box) colours the two sides of the boundary behind the points. set(k) draws it. */
window.Knn = (() => {
  const far = (p, q) => { let t = 0; for (let j = 0; j < q.length; j++) t += (p[j] - q[j]) ** 2; return Math.sqrt(t); };
  const near = (X, q, k = X.length) => X.map((p, i) => [far(p, q), i]).sort((a, b) => a[0] - b[0]).slice(0, k).map((v) => v[1]);
  const mean = (ids, y) => ids.reduce((t, i) => t + y[i], 0) / ids.length;
  const classify = (X, y, q, k) => (mean(near(X, q, k), y) > .5 ? 1 : 0);

  function field(s, g, X, y, { xs, ys }, keys = { 0: {} }, nx = 90) {
    const w = (xs[1] - xs[0]) / nx, ny = Math.round((ys[1] - ys[0]) / w), h = (ys[1] - ys[0]) / ny;
    const box = s.g('<path class="fa" shape-rendering="crispEdges"/><path class="fb" shape-rendering="crispEdges"/>', keys), [a, b] = box.children;
    box.parentNode.prepend(box);
    let sums = null; // For every small square: how many of its nearest 1, 2, 3... points are class 1.
    const learn = () => { sums = Array.from({ length: ny }, (_, r) => Array.from({ length: nx }, (_, c) => { let t = 0; return near(X, [xs[0] + (c + .5) * w, ys[0] + (r + .5) * h]).map((i) => (t += y[i])); })); };
    return { box, set(k) {
      if (!sums) learn();
      const d = ['', ''];
      sums.forEach((row, r) => { for (let c = 0, from = 0; c < nx; c++) { const v = row[c][k - 1] * 2 > k; if (c + 1 < nx && row[c + 1][k - 1] * 2 > k === v) continue; d[v ? 0 : 1] += `M${g.X(xs[0] + from * w).toFixed(1)},${g.Y(ys[0] + r * h).toFixed(1)}H${g.X(xs[0] + (c + 1) * w).toFixed(1)}V${g.Y(ys[0] + (r + 1) * h).toFixed(1)}H${g.X(xs[0] + from * w).toFixed(1)}Z`; from = c + 1; } });
      a.setAttribute('d', d[0]); b.setAttribute('d', d[1]);
    } };
  }
  return { far, near, vote: mean, mean, classify, field };
})();
