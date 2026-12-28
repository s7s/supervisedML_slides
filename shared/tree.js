/* Decision trees that are really trained in the page, and a picture of a tree without boxes.

   Tree.grow(X, y, { depth, leaf, gain, kind })   kind is 'gini', 'entropy' or 'error' (regression). X is a list of rows.
   Tree.predict(tree, row), Tree.tries(X, y, f, kind) for every possible cut of one feature, Tree.boxes(tree, [[x0, x1], [y0, y1]]) for the regions.
   Tree.draw(s, { a: { x, y, t, at, kids: ['b', 'c'] } })   t is a question, art is a drawing for a leaf. at and to are the steps where it shows. */
window.Tree = (() => {
  const counts = (y) => { const c = new Map(); y.forEach((v) => c.set(v, (c.get(v) || 0) + 1)); return [...c].sort((p, q) => q[1] - p[1] || p[0] - q[0]); };
  const mean = (y) => y.reduce((t, v) => t + v, 0) / y.length;
  const measure = {
    gini: (y) => 1 - counts(y).reduce((t, [, n]) => t + (n / y.length) ** 2, 0),
    entropy: (y) => counts(y).reduce((t, [, n]) => t - n / y.length * Math.log2(n / y.length), 0),
    error: (y) => { const m = mean(y); return y.reduce((t, v) => t + (v - m) ** 2, 0); },
  };
  /* The gain of one cut. For classes it is weighted by the size of the two sides, for regression the errors are added. */
  const gain = (y, l, r, kind = 'gini') => { const m = measure[kind], w = (q) => (kind === 'error' ? 1 : q.length / y.length); return l.length && r.length ? m(y) - w(l) * m(l) - w(r) * m(r) : 0; };
  const tries = (X, y, f, kind) => { const v = [...new Set(X.map((r) => r[f]))].sort((a, b) => a - b); return v.slice(1).map((b, i) => { const t = (v[i] + b) / 2, l = y.filter((_, j) => X[j][f] <= t), r = y.filter((_, j) => X[j][f] > t); return { f, t, l, r, gain: gain(y, l, r, kind) }; }); };
  function grow(X, y, o = {}) {
    const { depth = 99, leaf = 1, gain: least = 1e-9, kind = 'gini' } = o, node = { n: y.length, value: kind === 'error' ? mean(y) : counts(y)[0][0], bad: measure[kind](y) };
    if (!depth || node.bad < 1e-9) return node;
    const best = X[0].flatMap((_, f) => tries(X, y, f, kind)).filter((c) => c.l.length >= leaf && c.r.length >= leaf).reduce((a, b) => (!a || b.gain > a.gain + 1e-12 ? b : a), null);
    if (!best || best.gain < least) return node;
    const side = (left) => { const k = X.map((r, i) => i).filter((i) => (X[i][best.f] <= best.t) === left); return grow(k.map((i) => X[i]), k.map((i) => y[i]), { ...o, depth: depth - 1 }); };
    return { ...node, f: best.f, t: best.t, gain: best.gain, yes: side(true), no: side(false) };
  }
  const predict = (t, row) => { while (t.yes) t = row[t.f] <= t.t ? t.yes : t.no; return t.value; };
  const boxes = (t, b) => { if (!t.yes) return [{ b, value: t.value }]; const cut = (i) => b.map((r, f) => (f === t.f ? (i ? [t.t, r[1]] : [r[0], t.t]) : r)); return [...boxes(t.yes, cut(0)), ...boxes(t.no, cut(1))]; };
  const leaves = (t) => (t.yes ? leaves(t.yes) + leaves(t.no) : 1);

  function draw(s, N) {
    for (const n of Object.values(N)) {
      const { at = 0, to = 99, size = 'lg' } = n;
      (n.kids || []).forEach((k, i) => {
        const c = N[k], x0 = n.x + (c.x - n.x) * .12, y0 = n.y + 28, y1 = c.y - (c.art ? 52 : 44), left = c.x < n.x, end = Math.min(to, c.to || 99);
        s.pen(`M${x0},${y0}L${c.x},${y1}`, c.at || 0, 'sl', end);
        s.t((n.say || ['yes', 'no'])[i], (x0 + c.x) / 2 + (left ? -26 : 26), (y0 + y1) / 2 - 4, `bold dim ${left ? 'e' : ''}`, c.at || 0, end);
      });
      if (n.t) s.t(n.t, n.x, n.y + 14, `${size} m ${n.c || ''}`, at, to);
      if (n.art) s.g(n.art, { [at]: { x: n.x, y: n.y, k: n.k || 1 }, [to]: { o: 0 } });
      if (n.name) s.t(n.name, n.x + 58 * (n.k || 1), n.y + 12, 'bold', at, to);
    }
  }
  return { ...measure, gain, tries, grow, predict, boxes, leaves, mean, draw };
})();
