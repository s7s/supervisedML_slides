/* Kernels: polynomial and RBF. */
(() => {
  const S = window.SCENES, { mini, col, lines, cell, dots, rings } = SV, { range, free, glide } = Plot, K = SVM.kernels;

  /* The twelve points of the original example. Class 1 is outside the circle. */
  const CIRC = [[.3, .3, 0], [.2, .8, 0], [-.6, .4, 0], [.6, -.4, 0], [-.4, -.3, 0], [0, -.8, 0], [-.4, 1.2, 1], [.9, -.7, 1], [-1.1, -.8, 1], [.7, .9, 1], [-.9, .8, 1], [.6, -1, 1]], SQ = { xs: [-1.7, 1.7], ys: [-1.55, 1.55] };
  S.push({
    part: 'Kernels', icon: '<path class="s n sl" d="M-44,34H44M0,-42V34"/><path class="s n sa" style="stroke-width:6" d="M-36,-36Q0,72 36,-36"/><circle class="solid-b" cx="-9" cy="14" r="6"/><circle class="solid-b" cx="9" cy="14" r="6"/>', lead: 'A line is enough for simple data. What if no line can work?',
    id: 'no-line-works', title: 'Kernels: when no line can work', steps: 3,
    say: ['One class is in the middle, and the other class is around it.', 'Turn the line in every direction. There are always mistakes.', 'We need a boundary like this one. How can a linear model make a circle?'],
    notes: 'The model that we have is linear. It gives a line with two features. Here a line has no chance. Ask the students what we did when a line was too simple for regression. We added new columns, x squared and x to the power of three, and the linear model could make a curve. We will do the same thing here.',
    draw(s) {
      const g = Plot.axes(s, { ...SQ, cross: true, xl: 'x₁', yl: 'x₂', x: 130, y: 130, w: 520, h: 440 }), c = g.cut('', { 1: {}, 2: { o: 0 } }), ring = rings(s, g, CIRC); dots(s, g, CIRC, undefined, 16); const R = g.X(1) - g.X(0), Ry = g.Y(0) - g.Y(1); s.g(`<ellipse class="s n" style="stroke-width:6" cx="${g.X(0)}" cy="${g.Y(0)}" rx="${R}" ry="${Ry}"/>`, { 2: {} });
      const num = s.g('<text class="xl tb"></text>', { 1: { x: 760, y: 320 }, 2: { o: 0 } }).firstElementChild; s.t('mistakes', 760, 370, 'lg', 1, 2); s.t('a circle', 760, 340, 'lg', 2);
      const cur = [20], draw = () => { const t = cur[0] * Math.PI / 180, w = [Math.cos(t), Math.sin(t), .12], bad = CIRC.map((p) => (w[0] * p[0] + w[1] * p[1] + w[2] >= 0 ? 1 : 0) !== p[2]); c.set(...w); ring((i) => s.step === 1 && bad[i]); num.textContent = bad.filter(Boolean).length; }; s.on((n, instant) => glide(s, cur, [n === 1 ? 380 : 20], n === 1 ? 5000 : 300, draw, instant));
    },
  });

  S.push({
    id: 'a-new-column', title: 'New feature: how far from the centre?', steps: 4,
    say: ['Here are some of the points in a table.', 'Add a new column: x₁² + x₂². It grows when a point goes away from the centre.', 'Now look only at the new column. The orange points are small, and the blue points are large.', 'One cut at 1 separates them. So the boundary is x₁² + x₂² = 1, and this is a circle.'],
    notes: 'Compute one row with the students. Minus 0.6 squared is 0.36, plus 0.4 squared, which is 0.16, gives 0.52. All the points inside the circle have a value below one, and all the points outside have a value above one. On the new axis the problem is easy: one cut is enough. The model did not change. It is still linear, but in the new feature.',
    draw(s) {
      const R = [2, 0, 4, 6, 7, 11].map((i) => CIRC[i]), X = [190, 330, 510], Y = (i) => 235 + i * 57; ['x₁', 'x₂'].forEach((t, j) => s.t(t, X[j], 165, 'm bold')); s.t('x₁² + x₂²', X[2], 165, 'm bold tc', 1); s.g('<path class="s n sl" d="M70,187H600"/>');
      R.forEach(([a, b, l], i) => { s.g(cell(l), { 0: { x: 95, y: Y(i) - 10 } }); s.t(mini(a), X[0], Y(i), 'm bold'); s.t(mini(b), X[1], Y(i), 'm bold'); s.t((a * a + b * b).toFixed(2), X[2], Y(i), 'm bold tc', 1); });
      const V = (v) => 700 + v * 240; s.g(`<path class="s n sl" d="M${V(0)},370H${V(2.05)}"/>${[0, 1, 2].map((v) => `<text class="sm m dim" x="${V(v)}" y="425">${v}</text>`).join('')}<text class="sm m dim" x="${V(1)}" y="462">x₁² + x₂²</text>`, { 2: {} }); CIRC.forEach(([a, b, l], i) => s.g(cell(l), { 2: { x: V(a * a + b * b), y: 370 } }, { d: i * 60 }));
      s.g('<path class="s n" style="stroke-width:6" d="M0,-80V30"/><text class="lg m" y="-98">cut</text>', { 3: { x: V(1), y: 370 } });
    },
  });

  S.push({
    id: 'lift-the-points', title: 'A higher space: lift the points', steps: 7, film: { id: '3liCbRZPrZA', title: 'SVM with polynomial kernel visualization, by udiprod' },
    say: ['The points lie on the floor. No line on the floor can separate them.', 'Give every point a height: x₁² + x₂². The outside points go up more.', 'Now a flat plane at height 1 separates the two classes.', 'Where the plane cuts the bowl, we get a circle. Bring it back to the floor.', 'So a flat boundary in the higher space is a curved boundary in our space.', 'Turn the picture yourself.', ''],
    notes: 'This is the central idea of all kernels. In two dimensions we cannot separate the data with a line, so we go to three dimensions, where a plane can do it. The third axis is the new feature. Points far from the centre rise more, and the shape is a bowl. The plane is still a linear model. When we look from above, its cut with the bowl is a circle. The next click plays a short animation of the same idea, made by the channel udiprod.',
    draw(s) {
      const floor = s.g('<path class="s n sl"/>').firstElementChild, bowl = s.g('<path class="s n sl" style="stroke-width:2"/>', { 1: {} }).firstElementChild, stems = s.g('<path class="s n sl dash"/>', { 1: {} }).firstElementChild, plane = s.g('<path class="s c" style="fill-opacity:.6"/>', { 2: {} }).firstElementChild, loop = s.g('<path class="s n" style="stroke-width:6"/>', { 3: {} }).firstElementChild, down = s.g('<path class="s n" style="stroke-width:6"/>', { 3: {} }).firstElementChild;
      const E = CIRC.map((p) => s.g(cell(p[2], 13))), ctl = s.html(`<p class="ctl" style="left:880px;top:470px">${range('turn', 'Turn', -90, 90, 25, 1, 240)}</p>`), input = ctl.querySelector('input'); free(input); s.t('height', 880, 230, 'lg', 1); s.t('x₁² + x₂²', 880, 285, 'lg tc', 1); s.t('plane: height = 1', 880, 370, 'bold tc', 2);
      const cur = [0, 25], path = (v, P, close = '') => 'M' + P.map((p) => v(p).slice(0, 2).map((q) => q.toFixed(1)).join()).join('L') + close, ring = (r, z) => Array.from({ length: 49 }, (_, i) => [r * Math.cos(i * Math.PI / 24), r * Math.sin(i * Math.PI / 24), z]);
      const draw = () => { const [h, t] = cur, v = SVM.view(t, 24, 138, 440, 488), q = 1.5; floor.setAttribute('d', path(v, [[-q, -q, 0], [q, -q, 0], [q, q, 0], [-q, q, 0]], 'Z') + path(v, [[-q, 0, 0], [q, 0, 0]]) + path(v, [[0, -q, 0], [0, q, 0]])); bowl.setAttribute('d', [.35, .7, 1, 1.25, 1.4].map((r) => path(v, ring(r, r * r * h))).join('') + Array.from({ length: 12 }, (_, i) => path(v, Array.from({ length: 9 }, (_, j) => { const r = 1.4 * j / 8; return [r * Math.cos(i * Math.PI / 6), r * Math.sin(i * Math.PI / 6), r * r * h]; }))).join('')); stems.setAttribute('d', CIRC.map(([x, y]) => path(v, [[x, y, 0], [x, y, (x * x + y * y) * h]])).join('')); plane.setAttribute('d', path(v, [[-q, -q, 1], [q, -q, 1], [q, q, 1], [-q, q, 1]], 'Z')); loop.setAttribute('d', path(v, ring(1, 1))); down.setAttribute('d', path(v, ring(1, 0))); CIRC.forEach(([x, y], i) => { const p = v([x, y, (x * x + y * y) * h]); E[i].style.transition = 'none'; E[i].style.transform = `translate(${p[0]}px,${p[1]}px)`; }); };
      input.addEventListener('input', () => { cur[1] = +input.value; draw(); }); s.on((n, instant) => { ctl.style.visibility = n === 5 ? '' : 'hidden'; input.value = 25; glide(s, cur, [n ? 1 : 0, 25], 1800, draw, instant); });
    },
  });

  S.push({
    id: 'every-term', title: 'Polynomial kernel: try every term', steps: 4,
    say: ['With real data we cannot look at a picture and guess the formula. We may have 30 features!', 'So take all the terms of degree 2: the squares, and also the product x₁x₂.', 'Training gives a weight to every term. For our circle, the two squares get a weight of 1, and the others get 0.', 'Degree 3 adds more terms, and the boundary can bend more. The degree is a hyperparameter.'],
    notes: 'In our example we saw a circle and chose the right formula by hand. This is a luxury. Normally we give the model all the terms up to some degree, and the training decides which ones are useful. A term with a weight of zero has no effect. A higher degree gives a stronger model, and a stronger model can overfit. This is the polynomial regression story again, but now for classes.',
    draw(s) {
      const T = [['x₁', 0, 0], ['x₂', 0, 0], ['x₁²', 1, 1], ['x₂²', 1, 1], ['x₁x₂', 1, 0]], X = (i) => 330 + i * 185; s.t('degree 1', 60, 230, 'bold'); s.t('degree 2', 60, 330, 'bold', 1); s.t('weights', 60, 420, 'bold tc', 2); s.t('degree 3', 60, 530, 'bold', 3);
      T.forEach(([t, at], i) => { const x = i < 2 ? X(i) : X(i - 2), y = i < 2 ? 230 : 330; s.t(t, x, y, `lg m ${at ? 'tc' : ''}`, at); if (i > 1) s.t(T[i][2], x, 425, 'lg m', 2); }); s.t('0', X(3), 425, 'm lg dim', 2); s.t('0', X(4), 425, 'm lg dim', 2); s.t('x₁', X(3), 330, 'm lg dim', 2); s.t('x₂', X(4), 330, 'm lg dim', 2);
      ['x₁³', 'x₂³', 'x₁²x₂', 'x₁x₂²'].forEach((t, i) => s.t(t, X(i), 530, 'lg m tb', 3));
    },
  });

  S.push({
    id: 'the-kernel-trick', title: 'Kernel trick: skip the new columns', steps: 5,
    say: ['Many features and a high degree give millions of new columns. That is too slow.', 'But the SVM needs only one thing from the columns: multiply two points with each other, and add.', 'Try it with p = (1, 2) and q = (3, 1). First, the long way, with the new columns.', 'Now the short way: multiply the original points, then square. The same answer!', 'This shortcut is the kernel trick. We get the result of the higher space without going there.'],
    notes: 'On my old slides I called the new columns themselves the kernel trick. The real trick is one step further. When the SVM is trained in its second form, it never needs the columns alone. It needs only the product between pairs of points. For the squares, this product is simply the normal product, squared. The root of two in front of the middle column makes the two ways exactly equal. Check it: nine plus twelve plus four is twenty-five, and three plus two is five, squared is twenty-five. If this slide is too much for the group, keep only the last sentence.',
    draw(s) {
      lines(s, [
        ['p = (1, 2)     q = (3, 1)', 2],
        [`new columns:  x₁²,  √2 x₁x₂,  x₂²`, 2, 3],
        [`1 · 9  +  2.83 · 4.24  +  4 · 1  =  ${col('a', '25')}`, 2, 3, 'the long way'],
        [`(1 · 3 + 2 · 1)²  =  5²  =  ${col('a', '25')}`, 3, 99, 'the short way'],
        [`${col('c', 'K(p, q) = (p · q)²')}`, 4, 99, 'the kernel'],
      ]);
      s.g('<text class="lg">100 features, degree 5:</text><text class="xl tb" y="95">over 96 million columns</text>', { 0: { x: 60, y: 260 }, 2: { o: 0 } });
    },
  });

  const circ = (seed, n) => { const r = Deck.random(seed), o = []; while (o.length < n) { const x = -2 + 4 * r(), y = -2 + 4 * r(); o.push([x, y, Math.hypot(x, y) + .12 * Deck.normal(r) < 1.15 ? 0 : 1]); } return o; }, RING = circ(4, 60), acc = (m, P) => P.filter((p) => (m.f(p[0], p[1]) >= 0 ? 1 : 0) === p[2]).length / P.length;
  S.push({
    id: 'choose-the-degree', title: 'Polynomial kernel: choose the degree', steps: 4,
    say: ['Degree 1 is the linear SVM. It cannot do this job.', 'With degree 2 the boundary becomes a closed curve around the orange class.', 'Degree 8 bends more, to please every single point. This is the way to overfitting.', 'Choose the degree. The SVM is trained again each time.'],
    notes: 'This is a real SVM with a polynomial kernel and C equal to one. The sixty points are invented, with a little noise at the edge of the circle. Degree two already gets almost everything right. A higher degree gets the last points as well, but it does this by bending around the noise. In scikit-learn write kernel equals poly and degree equals two. One more detail: there is a parameter called coef0, which is zero by default. Set it to one to include the lower degrees too, as in this picture.',
    draw(s) {
      const B = { xs: [-2.1, 2.1], ys: [-2.1, 2.1] }, g = Plot.axes(s, { ...B, x: 110, y: 130, w: 640, h: 440 }), f = SVM.field(s, g, B), ring = rings(s, g, RING, 22), memo = {}; dots(s, g, RING, undefined, 11);
      const d = s.g('<text class="xl"></text>', { 0: { x: 830, y: 270 } }).firstElementChild, a = s.g('<text class="lg ta"></text>', { 0: { x: 830, y: 340 } }).firstElementChild, ctl = s.html(`<p class="ctl" style="left:830px;top:420px">${range('d', 'Degree', 1, 8, 1, 1, 250)}</p>`), input = ctl.querySelector('input'); free(input);
      const go = (n) => { const m = memo[n] ??= SVM.classify(RING, { C: 1, kernel: K.poly(n) }); f.set(m.f); ring((i) => (m.f(RING[i][0], RING[i][1]) >= 0 ? 1 : 0) !== RING[i][2]); d.textContent = `degree ${n}`; a.textContent = `${Math.round(acc(m, RING) * 100)}% correct`; }; input.addEventListener('input', () => go(+input.value)); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; const v = [1, 2, 8, 3][n]; input.value = v; go(v); });
    },
  });

  /* ---- RBF ---- */
  const SEVEN = [[0, 0, 0], [-1, 0, 0], [0, -1, 0], [0, 1, 1], [1, 0, 1], [-1, 1, 1], [1, -1, 1]], sim = (p, q, g = 1) => Math.exp(-g * ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2)), hill = (p, k = SEVEN.map((q) => (q[2] ? 1 : -1))) => SEVEN.reduce((t, q, i) => t + k[i] * sim(p, q), 0);
  S.push({
    part: 'RBF kernel', icon: '<path class="s n sl" d="M-46,28H46"/><path class="s n sa" style="stroke-width:6" d="M-46,24C-16,24 -16,-34 0,-34S16,24 46,24"/>', lead: 'Polynomials need the right degree. There is a more flexible kernel.',
    id: 'pinch-the-blanket', title: 'RBF kernel: pinch the blanket', steps: 5,
    say: ['Think of the plane as a blanket, with the points on it.', 'Take the blanket at one point and pull it up. The points near it also rise a little.', 'Pull up at every blue point, and push down at every orange point.', 'Now the blue points are on hills and the orange points are in valleys. A flat plane can separate them.', 'Turn the picture. This idea works for almost any shape of data.'],
    notes: 'The polynomial kernel looks for one formula that lifts the right points. The RBF kernel says: I give you a tool, and you decide for every point, up or down. RBF means radial basis function. The seven points are from the example that we will compute in a moment. The surface is really computed, with one bump for every point. Students find this the hardest part of the lecture, so stay here until the picture is clear.',
    draw(s) {
      const N = 24, q = 2, mesh = s.g('<path class="s n sl" style="stroke-width:1.6"/>').firstElementChild, plane = s.g('<path class="s c" style="fill-opacity:.35"/>', { 3: {} }).firstElementChild, stems = s.g('<path class="s n dash"/>').firstElementChild, E = SEVEN.map((p) => s.g(cell(p[2], 14))), ctl = s.html(`<p class="ctl" style="left:930px;top:510px">${range('turn', 'Turn', -80, 100, 20, 1, 200)}</p>`), input = ctl.querySelector('input'); free(input);
      const cur = [0, 0, 20], draw = () => { const [one, all, t] = cur, k = SEVEN.map((p, i) => (i === 3 ? Math.max(one, all) : all * (p[2] ? 1 : -1))), h = (x, y) => hill([x, y], k), v = SVM.view(t, 32, 148, 490, 355), pt = (x, y, z) => v([x, y, z]).slice(0, 2).map((a) => a.toFixed(1)).join(); let d = ''; for (let i = 0; i <= N; i++) { const a = -q + 2 * q * i / N; let u = 'M', w = 'M'; for (let j = 0; j <= N; j++) { const b = -q + 2 * q * j / N; u += (j ? 'L' : '') + pt(a, b, h(a, b)); w += (j ? 'L' : '') + pt(b, a, h(b, a)); } d += u + w; } mesh.setAttribute('d', d); plane.setAttribute('d', `M${pt(-q, -q, 0)}L${pt(q, -q, 0)}L${pt(q, q, 0)}L${pt(-q, q, 0)}Z`); let st = ''; SEVEN.forEach(([x, y], i) => { const z = h(x, y), p = v([x, y, z]); st += `M${pt(x, y, 0)}L${pt(x, y, z)}`; E[i].style.transition = 'none'; E[i].style.transform = `translate(${p[0]}px,${p[1]}px)`; }); stems.setAttribute('d', st); };
      input.addEventListener('input', () => { cur[2] = +input.value; draw(); }); s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; input.value = 20; glide(s, cur, [n ? 1 : 0, n > 1 ? 1 : 0, 20], 1800, draw, instant); });
    },
  });

  S.push({
    id: 'one-bump', title: 'RBF: the formula of one bump', steps: 4,
    say: ['One bump, with its centre at 0.', 'To put it above a point p, use the distance between x and p.', 'With two features, add the squares of both distances.', 'The top is always 1. Far away it is almost 0. Move the centre.'],
    notes: 'The shape is like the bell curve from statistics, the Gaussian. It is one at the centre, because e to the power of zero is one. It falls in all directions, and this is why it is called radial. With more features we only add more squares inside the bracket. On my old slide the two-feature formula sometimes uses y for the result and also for a feature. Here the features are x one and x two.',
    draw(s) {
      const g = Plot.axes(s, { xs: [-4, 4], ys: [0, 1.25], xt: [-3, -2, -1, 0, 1, 2, 3], yt: [1], xl: 'x', yl: '', x: 110, y: 235, w: 700, h: 310 }), c = g.curve('sa', { 0: {} }, 'stroke-width:7'), dot = s.g('<circle class="solid-c" r="14"/><text class="lg m tc" y="-24">p</text>', { 1: {} }); const up = (t) => `<tspan dy="-.5em" style="font-size:.7em">${t}</tspan>`;
      s.g(`<text class="lg">e${up('−x²')}</text>`, { 0: { x: 60, y: 190 }, 1: { o: 0 } }); s.g(`<text class="lg">e${up('−(x − p)²')}</text>`, { 1: { x: 60, y: 190 }, 2: { o: 0 } }); s.g(`<text class="lg">e${up('−[(x₁ − p₁)² + (x₂ − p₂)²]')}</text>`, { 2: { x: 60, y: 190 } });
      const ctl = s.html(`<p class="ctl" style="left:870px;top:380px">${range('p', 'Centre p', -3, 3, 1.5, .1, 200)}</p>`), input = ctl.querySelector('input'); free(input); const cur = [0], draw = () => { c.set((x) => Math.exp(-((x - cur[0]) ** 2))); dot.style.transition = 'opacity .5s'; dot.style.transform = `translate(${g.X(cur[0])}px,${g.Y(0)}px)`; }; input.addEventListener('input', () => { cur[0] = +input.value; draw(); }); s.on((n, instant) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; input.value = 1.5; glide(s, cur, [n ? 1.5 : 0], 1200, draw, instant); });
    },
  });

  S.push({
    id: 'similarity', title: 'Similarity: near is high, far is low', steps: 4,
    say: ['The bump has another meaning. Its height tells how similar a point is to the centre.', 'Near the centre: a small distance, and a high similarity.', 'Far from the centre: a large distance, and a low similarity.', 'So the RBF turns a distance into a similarity, a number between 0 and 1. Move the point.'],
    notes: 'This is the meaning that we will use. The distance goes in, and the similarity comes out. If a new point is very similar to many orange points, then it is probably orange. We measure this for every point in the data. The similarity with itself is always one, because the distance is zero.',
    draw(s) {
      const g = Plot.axes(s, { xs: [-3.2, 3.2], ys: [0, 1.2], xl: '', yl: '', x: 110, y: 140, w: 720, h: 380 }), c = g.curve('sa', { 0: {} }, 'stroke-width:6'); c.set((x) => Math.exp(-x * x)); s.g(cell(1, 16), { 0: { x: g.X(0), y: g.Y(0) } }); const bar = s.g('<path class="s n sc" style="stroke-width:7"/>').firstElementChild, gap = s.g('<path class="s n sb" style="stroke-width:7"/>').firstElementChild, me = s.g('<circle class="solid-c" r="15"/>');
      s.t('distance', 890, 212, 'bold tb'); s.t('similarity', 890, 350, 'bold tc'); const d = s.g('<text class="xl tb"></text>', { 0: { x: 890, y: 300 } }).firstElementChild, v = s.g('<text class="xl tc"></text>', { 0: { x: 890, y: 438 } }).firstElementChild, ctl = s.html(`<p class="ctl" style="left:890px;top:490px">${range('x', 'Point', -3, 3, 1, .1, 200)}</p>`), input = ctl.querySelector('input'); free(input);
      const cur = [1], draw = () => { const [x] = cur, h = Math.exp(-x * x); bar.setAttribute('d', `M${g.X(x)},${g.Y(0)}V${g.Y(h)}`); gap.setAttribute('d', `M${g.X(0)},${g.Y(0) + 32}H${g.X(x)}`); me.style.transition = 'none'; me.style.transform = `translate(${g.X(x)}px,${g.Y(0)}px)`; d.textContent = Math.abs(x).toFixed(1); v.textContent = h.toFixed(2); }; input.addEventListener('input', () => { cur[0] = +input.value; draw(); }); s.on((n, instant) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; const x = [1, .4, 2, 1][n]; input.value = x; glide(s, cur, [x], 1200, draw, instant); });
    },
  });

  const LINE = [[-1.5, 1], [0, 0], [1.5, 1]], bump = (x, p) => Math.exp(-((x - p) ** 2));
  S.push({
    id: 'add-the-bumps', title: 'RBF with one feature: add the bumps', steps: 7,
    say: ['One feature and three points. A model with one feature is one cut. No single cut can separate them.', 'Draw a bump above every point. Each bump is a new feature: the similarity to that point.', 'Every new feature gets a weight. Use 1 for the blue points and −1 for the orange point, so its bump turns down.', 'Add the three curves. This is the score.', 'The blue points are above 0, and the orange point is below 0. A flat line separates them.', 'Bring it back to the axis: two cuts, and the middle part is orange.', 'Training can find other weights that also work. Try some.'],
    notes: 'I use one feature so that we can see everything. It is the same idea as the blanket. Three points, so three new features. The training finds a weight for each one. One, minus one and one is only one possible solution. Two, minus five and one also works, with cuts in slightly different places. The important sentence is this: the model is linear in the new features, and curved in the old one. My old deck showed this in a video from a Udacity course. Here it is drawn live, so you can change the weights.',
    draw(s) {
      const g = Plot.axes(s, { xs: [-4, 4], ys: [-1.5, 1.6], cross: true, xl: '', yl: '', x: 90, y: 135, w: 760, h: 440, keys: { 0: { o: .5 } } }), y0 = g.Y(0), zone = s.g('<path class="s n sa" style="stroke-width:16;opacity:.45"/><path class="s n sb" style="stroke-width:16;opacity:.45"/>', { 5: {} }).children, B = LINE.map(([, l]) => g.curve(l ? 'sa' : 'sb', { 1: {}, 3: { o: .3 } }, 'stroke-width:4')), sumc = g.curve('', { 3: {} }, 'stroke-width:7'), stem = s.g('<path class="s n dash"/>', { 4: {} }).firstElementChild;
      const E = LINE.map(([, l]) => s.g(cell(l, 16))), ctl = s.html(`<div class="ctl" style="left:900px;top:220px;flex-direction:column;gap:30px">${['Left', 'Middle', 'Right'].map((t) => range(t, t, -5, 5, 1, .5, 190)).join('')}</div>`), inp = [...ctl.querySelectorAll('input')], wt = LINE.map((_, i) => s.g('<text class="lg"></text>', { 2: { x: 900, y: 250 + i * 70 }, 6: { x: 900 + i * 105, y: 470 } }).firstElementChild), W1 = [1, -1, 1];
      const cur = [0, 0, 0, 0, 0], draw = () => { const w = cur.slice(0, 3), f = (x) => LINE.reduce((t, [p], i) => t + w[i] * bump(x, p), 0); B.forEach((c, i) => c.set((x) => w[i] * bump(x, LINE[i][0]))); sumc.set(f); let st = '', a = '', b = '', x0 = -4, side = f(-4) >= 0; for (let x = -4; x <= 4.001; x += .02) { const q = f(x) >= 0; if (q !== side || x > 3.98) { const seg = `M${g.X(x0)},${y0}H${g.X(x)}`; if (side) a += seg; else b += seg; x0 = x; side = q; } } zone[0].setAttribute('d', a); zone[1].setAttribute('d', b); LINE.forEach(([p], i) => { const y = g.Y(Math.max(-1.45, Math.min(1.55, f(p) * cur[3]))); E[i].style.transition = 'none'; E[i].style.transform = `translate(${g.X(p)}px,${y}px)`; st += `M${g.X(p)},${y0}V${y}`; }); stem.setAttribute('d', st); wt.forEach((e, i) => { e.textContent = s.step > 5 ? mini(w[i]) : `weight ${mini(w[i], 0)}`; e.style.fill = w[i] < 0 ? 'var(--b)' : 'var(--a)'; }); };
      inp.forEach((e, i) => { free(e); e.addEventListener('input', () => { cur[i] = +e.value; draw(); }); }); s.on((n, instant) => { ctl.style.visibility = n === 6 ? '' : 'hidden'; const w = n < 2 ? [1, 1, 1] : W1; inp.forEach((e, i) => { e.value = w[i]; }); glide(s, cur, [...w, n === 4 ? 1 : n > 5 ? 0 : n === 5 ? 0 : 0, 0], 1300, draw, instant); });
    },
  });

  const small = (s, x, y, k, keys) => { const g = Plot.axes(s, { xs: [-1.7, 1.7], ys: [-1.7, 1.7], cross: true, xl: '', yl: '', x, y, w: k, h: k, keys }); return g; };
  S.push({
    id: 'similarity-table', title: 'RBF features: similarity to every point', steps: 4,
    say: ['Seven points with two features. No line can separate them.', 'Measure the similarity between point 1 and every point. This is our first new column.', 'Do the same for all the points. Seven points give seven new columns.', 'Neighbours at distance 1 get 0.37. Point 6 and point 7 are far from each other, so their similarity is almost 0.'],
    notes: 'Every column is one bump, and every row is one point. The first column is one for the first point, because it is compared with itself. Check one number: the points one and four are at distance one, and e to the power of minus one is 0.37. In my old table several numbers had changed places, for example 0.135 and 0.368 in the first column. Here the table is computed. Notice the cost: with N points we need a table of N times N. So this kernel is slow for large data. This is also why the SVM likes one-vs-one for many classes, because each small model has fewer points.',
    draw(s) {
      const g = small(s, 60, 170, 370); SEVEN.forEach((p, i) => s.g(`${cell(p[2], 19)}<text class="m bold" style="font-size:24px" y="8">${i + 1}</text>`, { 0: { x: g.X(p[0]), y: g.Y(p[1]) } })); const X = (j) => 590 + j * 91, Y = (i) => 215 + i * 53;
      SEVEN.forEach((p, i) => { s.g(`${cell(p[2], 17)}<text class="m bold" style="font-size:24px" y="8">${i + 1}</text>`, { 1: { x: 510, y: Y(i) - 9 } }); SEVEN.forEach((q, j) => { const v = sim(p, q); s.g(`<text class="m bold" style="fill-opacity:${(.45 + .55 * v).toFixed(2)}">${i === j ? '1' : v.toFixed(2)}</text>`, { [j ? 2 : 1]: { x: X(j), y: Y(i) } }, { d: j * 90 }); }); });
      SEVEN.forEach((q, j) => s.g(`${cell(q[2], 17)}<text class="m bold" style="font-size:24px" y="8">${j + 1}</text>`, { [j ? 2 : 1]: { x: X(j), y: 152 } }, { d: j * 90 })); s.g(`<circle class="s n sc" style="stroke-width:5" r="33"/>`, { 3: { x: X(6), y: Y(5) - 9 } }); s.g(`<circle class="s n sc" style="stroke-width:5" r="33"/>`, { 3: { x: X(5), y: Y(6) - 9 } });
    },
  });

  S.push({
    id: 'weights-and-boundary', title: 'RBF model: one weight for every bump', steps: 4,
    say: ['Seven new features need seven weights. One solution: 1 for the blue points and −1 for the orange points.', 'For each point, multiply the similarities by the weights and add. This is its score.', 'Every blue point has a positive score, and every orange point has a negative one.', 'Where the score is 0, we get the boundary. Drag the new point.'],
    notes: 'Why does this solution work? A blue point is close to other blue points, so the plus ones win. An orange point is close to other orange points, so the minus ones win. The original features x one and x two are not needed any more. The real training may find other weights, and it also has a bias, which is zero here. For a new point we do the same: measure its similarity to the points we know, multiply by the weights, add, and look at the sign.',
    draw(s) {
      const g = small(s, 90, 130, 440), B = { xs: [-1.7, 1.7], ys: [-1.7, 1.7] }, f = SVM.field(s, g, B, { 3: {} }, { nx: 50, ny: 50 }); f.set((x, y) => hill([x, y])); SEVEN.forEach((p) => { s.g(cell(p[2], 19), { 0: { x: g.X(p[0]), y: g.Y(p[1]) } }); s.t(p[2] ? '1' : '−1', g.X(p[0]) + 28, g.Y(p[1]) - 16, `bold ${p[2] ? 'ta' : 'tb'}`, 0, 1); s.t(mini(hill(p), 2), g.X(p[0]) + 24, g.Y(p[1]) - 18, `bold ${p[2] ? 'ta' : 'tb'}`, 1, 3); });
      s.g('<text class="bold">score = Σ weight · similarity</text>', { 1: { x: 640, y: 230 } }); s.t('blue: 0.87 and more', 640, 310, 'lg ta', 2); s.t('orange: −0.73 and less', 640, 365, 'lg tb', 2);
      const me = s.g('<circle r="44" fill="transparent"/><path class="s c" style="stroke-width:5" d="M0,-22L22,0L0,22L-22,0Z"/>', { 3: {} }), v = s.g('<text class="lg"></text>', { 3: { x: 640, y: 480 } }).firstElementChild, P = [1.2, .9], draw = () => { const h = hill(P); me.style.transition = 'opacity .5s'; me.style.transform = `translate(${g.X(P[0])}px,${g.Y(P[1])}px)`; v.textContent = `new point: ${mini(h, 2)}, ${h >= 0 ? 'blue' : 'orange'}`; v.style.fill = `var(--${h >= 0 ? 'a' : 'b'})`; }; me.classList.add('grab');
      s.drag(me, (x, y) => { P[0] = Math.max(-1.6, Math.min(1.6, (x - g.X(0)) / (g.X(1) - g.X(0)))); P[1] = Math.max(-1.6, Math.min(1.6, (g.Y(0) - y) / (g.Y(0) - g.Y(1)))); draw(); }); s.on(() => { P[0] = 1.2; P[1] = .9; draw(); });
    },
  });

  const two = (seed, n) => { const r = Deck.random(seed), o = []; while (o.length < n) { const x = -3 + 6 * r(), y = -2.6 + 5.2 * r(), d = Math.min(Math.hypot(x + 1.25, y), Math.hypot(x - 1.25, y)); o.push([x, y, d + .28 * Deck.normal(r) < 1.15 ? 1 : 0]); } return o; }, TR = two(5, 90), VA = two(55, 400), RF = { xs: [-3.1, 3.1], ys: [-2.7, 2.7] }, memo = {}, rbf = (g) => (memo[g] ??= (() => { const m = SVM.classify(TR, { C: 1, kernel: K.rbf(g) }); m.tr = acc(m, TR); m.va = acc(m, VA); return m; })()); window.RBF05 = rbf;
  S.push({
    id: 'who-decides', title: 'Support vectors: who decides here?', steps: 3,
    say: ['Ninety points, and an SVM with the RBF kernel.', 'Only the points near the boundary, and the points on the wrong side, keep a weight. The others get 0.', 'For a new point we need only its similarity to these support vectors. Nothing else.'],
    notes: 'It is the same definition as before. A point that is safe on its own side has a weight of zero, so it does not enter the computation. The points near the boundary and the misclassified points have a weight. So a prediction is a sum over the support vectors: similarity times weight, plus the bias. If the result is above zero, it is the positive class. It is a score and not a probability. The weights are found in a different way from gradient descent, with the so-called dual problem, and you do not need the details.',
    draw(s) {
      const g = Plot.axes(s, { ...RF, x: 110, y: 130, w: 720, h: 440 }), m = SVM.classify(TR, { C: 10, kernel: K.rbf(.3) }), f = SVM.field(s, g, RF); f.set(m.f); TR.forEach(([x, y, l], i) => { const sv = m.support.includes(i); s.g(cell(l, 11), { 0: { x: g.X(x), y: g.Y(y) }, 1: { o: sv ? 1 : .18 } }); if (sv) s.g('<circle class="s n sc" style="stroke-width:4" r="18"/>', { 1: { x: g.X(x), y: g.Y(y) } }); }); s.t(m.support.length, 890, 260, 'xl tc', 1); s.t('of 90 points', 890, 312, 'bold', 1); s.t('are support', 890, 350, 'bold tc', 1); s.t('vectors', 890, 388, 'bold tc', 1); s.g('<text>score = Σ weight</text><text y="38">· similarity + b</text>', { 2: { x: 890, y: 470 } });
    },
  });

  S.push({
    id: 'gamma-width', title: 'Gamma: how wide is each bump?', steps: 4,
    say: ['We can multiply the distance by a number, γ (“gamma”). This is a new hyperparameter.', 'A small γ gives a wide bump. One point has influence far away.', 'A large γ gives a narrow bump. A point has influence only on itself.', 'Move γ. It works in the opposite direction of the variance in a bell curve.'],
    notes: 'In the Gaussian we divide by the variance, and here we multiply by gamma. So a large gamma means a small width. Now think about the sum of the bumps. If every bump is very wide, all of them mix, and blue and orange cannot be separated. If every bump is as thin as a needle, each point stands alone, and we can separate anything, even noise. What do we call these two situations? Underfitting and overfitting.',
    draw(s) {
      const g = Plot.axes(s, { xs: [-3.2, 3.2], ys: [0, 1.2], xl: '', yl: '', x: 110, y: 230, w: 700, h: 330 }), c = g.curve('sa', { 0: {} }, 'stroke-width:7'); s.g(cell(1, 15), { 0: { x: g.X(0), y: g.Y(0) } }); s.g('<text class="lg">e<tspan dy="-.5em" style="font-size:.7em">−<tspan style="fill:var(--c)">γ</tspan> (x − p)²</tspan></text>', { 0: { x: 60, y: 190 } }); const v = s.g('<text class="xl tc"></text>', { 0: { x: 870, y: 330 } }).firstElementChild, ctl = s.html(`<p class="ctl" style="left:870px;top:400px">${range('g', 'γ', -1, 1.3, 0, .1, 270)}</p>`), input = ctl.querySelector('input'); free(input);
      const cur = [0], draw = () => { const G = 10 ** cur[0]; c.set((x) => Math.exp(-G * x * x)); v.textContent = `γ = ${+G.toPrecision(2)}`; }; input.addEventListener('input', () => { cur[0] = +input.value; draw(); }); s.on((n, instant) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; const t = [0, -.7, 1, 0][n]; input.value = t; glide(s, cur, [t], 1200, draw, instant); });
    },
  });

  S.push({
    id: 'choose-gamma', title: 'Gamma: from too simple to too complex', steps: 4,
    say: ['γ = 0.1: the bumps are too wide. The model mixes the two classes and misses the shape.', 'γ = 1: a good shape, and a good result on new data.', 'γ = 30: almost every point has its own island. The training result is excellent, but new data gets worse.', 'Choose γ yourself, and watch both numbers.'],
    notes: 'This is a real SVM with the RBF kernel, trained in the page on ninety points. The second number comes from four hundred new points from the same source. With a small gamma both numbers are lower. With a large gamma the training number goes to one hundred percent, and the validation number falls. This is overfitting, and only the validation data can show it. In practice we search for C and gamma together, and we will do this in the last lecture.',
    draw(s) {
      const g = Plot.axes(s, { ...RF, x: 110, y: 130, w: 700, h: 440 }), f = SVM.field(s, g, RF); dots(s, g, TR, undefined, 10); const t = s.g('<text class="xl tc"></text>', { 0: { x: 870, y: 215 } }).firstElementChild; s.t('training', 870, 285, 'bold ta'); s.t('new data', 870, 385, 'bold tb'); const a = s.g('<text class="xl ta" style="font-size:60px"></text>', { 0: { x: 870, y: 342 } }).firstElementChild, b = s.g('<text class="xl tb" style="font-size:60px"></text>', { 0: { x: 870, y: 442 } }).firstElementChild, ctl = s.html(`<p class="ctl" style="left:870px;top:490px">${range('g', 'γ', -2, 2, 0, .25, 270)}</p>`), input = ctl.querySelector('input'); free(input);
      const go = (v) => { const G = +(10 ** v).toPrecision(2), m = rbf(G); f.set(m.f); t.textContent = `γ = ${G}`; a.textContent = `${Math.round(m.tr * 100)}%`; b.textContent = `${Math.round(m.va * 100)}%`; }; input.addEventListener('input', () => go(+input.value)); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; const v = [-1, 0, Math.log10(30), 0][n]; input.value = v; go(v); });
    },
  });
})();
