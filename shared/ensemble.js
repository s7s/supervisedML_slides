/* Groups of trees that are really trained in the page. X is a list of rows. y is a list of numbers, with 0 and 1 for two classes.

   Ens.tree(X, y, { w, depth, leaf, m, random, lambda, r })   one quick tree. w are the point weights, m is how many features each question may
                                                             use, random takes random cuts (extra-trees), r is a random function.
   Ens.forest(X, y, { trees, depth, boot, seed, ... })        a list of trees, each trained on its own sample
   Ens.ada(X, y, { rounds, depth })                          AdaBoost: a list of { tree, say }
   Ens.boost(X, y, { trees, rate, depth, start })            gradient boosting: { start, rate, list }
   Ens.sums(list, rows)                                      for every row, the running total of the predictions of 1, 2, 3... trees
   Ens.paint(s, g, { xs, ys }, keys, nx)                     colours a graph. cells are the places, set(fn) asks fn(i) if place i is class 1. */
window.Ens = (() => {
  function tree(X, y, o = {}, ids = X.map((_, i) => i)) {
    const { w, depth = 99, leaf = 1, m = 0, random = false, lambda = 0, r = Math.random } = o, W = (i) => (w ? w[i] : 1);
    let n = 0, sum = 0; for (const i of ids) { n += W(i); sum += W(i) * y[i]; }
    const node = { value: sum / (n + lambda), n: ids.length }, score = (t, k) => (k ? t * t / (k + lambda) : 0), base = score(sum, n);
    if (!depth || ids.length < 2 * leaf || ids.every((i) => y[i] === y[ids[0]])) return node;
    let F = X[0].map((_, f) => f); if (m && m < F.length) F = F.map((f) => [r(), f]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
    let best = null, seen = 0;
    for (const f of F) {
      if (m && seen >= m) break;
      const q = [...ids].sort((a, b) => X[a][f] - X[b][f]), lo = X[q[0]][f], hi = X[q[q.length - 1]][f];
      if (lo === hi) continue;
      seen++;
      const only = random ? lo + r() * (hi - lo) : null; let nl = 0, sl = 0;
      for (let k = 1; k < q.length; k++) {
        const a = q[k - 1], b = q[k]; nl += W(a); sl += W(a) * y[a];
        if (X[a][f] === X[b][f] || k < leaf || q.length - k < leaf || (random && !(X[a][f] <= only && X[b][f] > only))) continue;
        const gain = score(sl, nl) + score(sum - sl, n - nl) - base;
        if (!best || gain > best.gain + 1e-12) best = { f, gain, t: random ? only : (X[a][f] + X[b][f]) / 2 };
      }
    }
    if (!best || best.gain < 1e-9) return node;
    const next = { ...o, depth: depth - 1 };
    return { ...node, f: best.f, t: best.t, gain: best.gain, yes: tree(X, y, next, ids.filter((i) => X[i][best.f] <= best.t)), no: tree(X, y, next, ids.filter((i) => X[i][best.f] > best.t)) };
  }
  const ask = (t, row) => { while (t.yes) t = row[t.f] <= t.t ? t.yes : t.no; return t.value; };
  const forest = (X, y, { trees = 100, boot = true, size = X.length, seed = 1, ...o } = {}) => { const r = Deck.random(seed); return Array.from({ length: trees }, () => tree(X, y, { ...o, r }, boot ? Array.from({ length: size }, () => Math.floor(r() * X.length)) : undefined)); };
  function ada(X, y, { rounds = 50, depth = 1 } = {}) {
    let w = y.map(() => 1); const out = [];
    for (let k = 0; k < rounds; k++) {
      const t = tree(X, y, { w, depth }), ok = X.map((row, i) => (ask(t, row) > .5 ? 1 : 0) === y[i]), good = w.reduce((s, v, i) => s + (ok[i] ? v : 0), 0), bad = w.reduce((s, v, i) => s + (ok[i] ? 0 : v), 0);
      if (!bad) { out.push({ tree: t, say: 5 }); break; }
      const f = good / bad; if (f <= 1.0001) break; // Not better than a coin any more.
      out.push({ tree: t, say: Math.log(f), factor: f }); w = w.map((v, i) => (ok[i] ? v : v * f)); const all = w.reduce((a, b) => a + b, 0); w = w.map((v) => v * y.length / all);
    }
    return out;
  }
  function boost(X, y, { trees = 100, rate = .3, start = .5, ...o } = {}) {
    let left = y.map((v) => v - start); const list = [];
    for (let k = 0; k < trees; k++) { const t = tree(X, left, { depth: 2, ...o }); list.push(t); left = left.map((v, i) => v - rate * ask(t, X[i])); }
    return { start, rate, list };
  }
  const sums = (list, rows, of = ask) => rows.map((row) => { let t = 0; const out = new Float32Array(list.length); list.forEach((e, k) => { t += of(e, row); out[k] = t; }); return out; });
  function paint(s, g, { xs, ys }, keys = { 0: {} }, nx = 100, ny = Math.round(nx * .7)) {
    const w = (xs[1] - xs[0]) / nx, h = (ys[1] - ys[0]) / ny, box = s.g('<path class="fa" shape-rendering="crispEdges"/><path class="fb" shape-rendering="crispEdges"/>', keys), cells = [];
    box.parentNode.prepend(box);
    for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) cells.push([xs[0] + (c + .5) * w, ys[0] + (r + .5) * h]);
    return { box, cells, set(fn) {
      const d = ['', ''], X = (c) => g.X(xs[0] + c * w).toFixed(1), Y = (r) => g.Y(ys[0] + r * h).toFixed(1);
      for (let r = 0; r < ny; r++) for (let c = 0, from = 0, v = fn(r * nx); c < nx; c++) { const next = c + 1 < nx ? fn(r * nx + c + 1) : null; if (next === v) continue; d[v ? 0 : 1] += `M${X(from)},${Y(r)}H${X(c + 1)}V${Y(r + 1)}H${X(from)}Z`; from = c + 1; v = next; }
      box.children[0].setAttribute('d', d[0]); box.children[1].setAttribute('d', d[1]);
    } };
  }
  return { tree, ask, forest, ada, boost, sums, paint };
})();
