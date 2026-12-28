/* The width of the street, the parameter C, support vectors and scaling. */
(() => {
  const S = window.SCENES, { mini, col, fr, lines, cell, dots, rings, street, TRI, BOX, W } = SV, { range, free, glide } = Plot;

  S.push({
    part: 'Width and C', icon: '<path class="s n" style="stroke-width:5" d="M-40,-32H40M-40,32H40"/><path class="s n sc" style="stroke-width:5" d="M0,-20V20m-8,-9l8,9l8,-9M-8,-11l8,-9l8,9"/>', lead: 'The two lines keep the street empty. But who makes it wide?',
    id: 'same-line-other-width', title: 'Street width: the weights decide', steps: 4,
    say: ['The boundary 2x₁ + 3x₂ − 6 = 0, with its two lines.', 'Multiply everything by 2. The boundary stays in its place.', 'But the street is now half as wide! So the size of the weights controls the width.', 'Try other sizes. What happens with very small weights?'],
    notes: 'Why do we need a second error at all, if the hinge loss already keeps the street empty? Because nothing tells the model to make the street wide. Here is the proof. The same boundary can have a wide street or a narrow one. If I multiply all the weights by two, the score grows twice as fast, so we reach plus one and minus one after half the distance. Large weights give a narrow street, and small weights give a wide street.',
    draw(s) {
      const g = Plot.axes(s, { xs: [0, 4.4], ys: [0, 2.9], xl: 'x₁', yl: 'x₂', x: 130, y: 130, w: 660, h: 430 }), st = street(s, g), eq = s.g('<text class="lg"></text>', { 0: { x: 840, y: 230 } }).firstElementChild; s.t('width', 840, 310, 'bold'); const num = s.g('<text class="xl"></text>', { 0: { x: 840, y: 400 } }).firstElementChild;
      const ctl = s.html(`<p class="ctl" style="left:840px;top:450px">${range('k', 'Times', .3, 3, 2, .1, 230)}</p>`), input = ctl.querySelector('input'); free(input); const cur = [1], f = (v) => String(+v.toFixed(1));
      const draw = () => { const [k] = cur; st.set(2 * k, 3 * k, -6 * k); eq.textContent = `${f(2 * k)}x₁ + ${f(3 * k)}x₂ − ${f(6 * k)}`; num.textContent = (2 / (Math.sqrt(13) * k)).toFixed(2); }; input.addEventListener('input', () => { cur[0] = +input.value; draw(); });
      s.on((n, instant) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; const k = n ? 2 : 1; input.value = k; glide(s, cur, [k], 1500, draw, instant); });
    },
  });

  S.push({
    id: 'width-formula', title: 'Street width: the formula', steps: 4,
    say: ['This is the distance between two parallel lines.', 'Our two lines differ only in the last number: c − 1 and c + 1.', 'The difference is always 2.', 'So the width depends only on the weights. Small weights give a wide street.'],
    notes: 'This formula comes from school geometry. The top is the difference between the last numbers of the two lines. For L plus the last number is c minus one, and for L minus it is c plus one. Whatever c is, the difference is two. So there is only one way to change the width, and it is to change a and b.',
    draw(s) {
      lines(s, [
        [`distance = ${fr('|c₂ − c₁|', '√(a² + b²)')}`, 0, 3],
        [`${col('a', 'L+')}:  a x₁ + b x₂ + ${col('c', '(c − 1)')} = 0`, 1, 3], [`${col('b', 'L−')}:  a x₁ + b x₂ + ${col('c', '(c + 1)')} = 0`, 1, 3],
        ['|c₂ − c₁| = 2', 2, 3], [`width = ${fr('2', '√(a² + b²)')}`, 3],
      ]);
    },
  });

  S.push({
    id: 'distance-error', title: 'Distance error: keep the weights small', steps: 5,
    say: ['An error must be large when things are bad. A narrow street is bad, so turn the fraction over.', 'The 2 and the root do not change which model is better. Remove them: a² + b².', 'Try it. The same boundary, with weights 3 and 4, or 30 and 40.', 'Have you seen a² + b² before? It is the L2 term of ridge regression!', 'So its update is also the same: every step makes the weights a little smaller.'],
    notes: 'We want a wide street, so the error must go up when the width goes down. That is why we turn the fraction over. The root and the two only make the derivative harder, so we drop them. The example is three, four, five. The width is 0.4 and the error is 25. Multiply by ten, and the width is 0.04 and the error is 2500. This is exactly the ridge penalty from the polynomial lecture. So a wide margin and small weights are the same wish. The update needs the learning rate. On my old slide it was missing, and a minus two a alone would only change the sign of a.',
    draw(s) {
      lines(s, [
        [`width = ${fr('2', '√(a² + b²)')}     error: ${fr('√(a² + b²)', '2')}`, 0, 1], [`${col('c', 'distance error = a² + b²')}`, 1],
        [`3x₁ + 4x₂ − 5:     <span class="wrap">width ${col('a', '0.4')},   error ${col('a', '25')}</span>`, 2], [`30x₁ + 40x₂ − 50:     <span class="wrap">width ${col('b', '0.04')},   error ${col('b', '2500')}</span>`, 2],
        [`${col('a', 'a′')} = a − η · 2a,     ${col('a', 'b′')} = b − η · 2b`, 4],
      ]);
      s.t('ridge, L2', 900, 262, 'lg tb', 3);
    },
  });

  const DATA = [[.8, 1.2, 0], [1.6, .7, 0], [2.4, 1.3, 0], [1.1, 2.3, 0], [2.1, 2.1, 0], [3.2, .8, 0], [2.6, 3.9, 1], [3.4, 3.2, 1], [4.3, 2.7, 1], [4.6, 4, 1], [5.3, 3.1, 1], [3.7, 4.4, 1], [5.4, 1.9, 1], [3.7, 2.35, 0]], F = { xs: [0, 6.2], ys: [0, 5] }, fits = {}, fit = (C) => (fits[C] ??= SVM.classify(DATA, { C })), full = (m) => [...m.w, m.b];
  S.push({
    id: 'tug-of-war', title: 'Trade-off: two goals pull on the weights', steps: 4,
    say: ['This model is good: no mistakes, and a wide street.', 'This one has a wide street, but it makes mistakes.', 'This one makes no mistakes, but its street is very narrow.', 'One goal pulls the weights to zero. The other pulls them to the fewest mistakes. We must say which one matters more.'],
    notes: 'It is the same story as in regularization. Two terms pull on the same weights. The distance error wants the weights to go to zero. The classification error wants the weights that give the best result on the training data. The result is somewhere between them. So we need a parameter that decides who is stronger, as lambda did in ridge and lasso.',
    draw(s) {
      const bad = [.7, -.1, -1.2]; [[W, 'good', 'a'], [bad, 'mistakes', 'b'], [W.map((v) => v * 5), 'too narrow', 'b']].forEach(([w, t, c], i) => { const g = Plot.axes(s, { ...BOX, x: 60 + i * 400, y: 150, w: 350, h: 330, keys: { [i]: {} } }), P = TRI; street(s, g, { [i]: {} }).set(...w); dots(s, g, P, { [i]: {} }); P.forEach(([x, y, l]) => { if ((w[0] * x + w[1] * y + w[2] >= 0 ? 1 : 0) !== l) s.g('<circle class="s n" style="stroke-width:5" r="26"/>', { [i]: { x: g.X(x), y: g.Y(y) } }); }); s.t(t, 235 + i * 400, 535, `m lg t${c}`, i); });
    },
  });

  S.push({
    id: 'the-parameter-c', title: 'C: how much does a mistake cost?', steps: 5,
    say: ['Multiply the classification error by a number, C.', 'C is small: mistakes are cheap. The street is wide, and some points stand inside it.', 'C is large: mistakes are very expensive. The line turns to save one strange point.', 'So a large C moves us toward overfitting. It does the opposite of λ: C = 1 / λ.', 'Choose C yourself. The model is trained again every time.'],
    notes: 'C is a hyperparameter. Lambda was multiplied by the weights part, but C is multiplied by the performance part, so it works in the opposite direction. If you increase C, you tell the model that the training data is the most important thing, and the danger is overfitting. If you decrease C, you allow the model to ignore some points, and you get a wider street. Look at the orange point near the blue group. With a large C the whole boundary moves for this single point. How do we choose C? With the validation data, as always. This is a real SVM, trained in the page. In books you will see the full error like this: C times the sum of the hinge losses, plus one half of the squared weights.',
    draw(s) {
      const g = Plot.axes(s, { ...F, x: 110, y: 170, w: 640, h: 400 }), st = street(s, g), cur = full(fit(1)), ring = rings(s, g, DATA); dots(s, g, DATA); s.g(`<text class="bold">error = <tspan style="fill:var(--c)">C</tspan> · classification error + distance error</text>`, { 0: { x: 60, y: 148 } });
      const cv = s.g('<text class="xl tc"></text>', { 0: { x: 830, y: 260 } }).firstElementChild, w = s.g('<text class="bold"></text>', { 0: { x: 830, y: 325 } }).firstElementChild, m = s.g('<text class="bold"></text>', { 0: { x: 830, y: 370 } }).firstElementChild; s.t('underfitting', 830, 440, 'bold', 3, 4); s.t('small C', 1040, 440, 'tc bold', 3, 4); s.t('overfitting', 830, 490, 'bold tb', 3, 4); s.t('large C', 1040, 490, 'tc bold', 3, 4);
      const ctl = s.html(`<p class="ctl" style="left:830px;top:420px">${range('c', 'C', -2, 2, 0, .25, 300)}</p>`), input = ctl.querySelector('input'); free(input);
      const go = (v, instant) => { const C = +(10 ** v).toPrecision(2), f = fit(C); cv.textContent = `C = ${C}`; w.textContent = `street width ${(2 / Math.hypot(...f.w)).toFixed(2)}`; const bad = DATA.filter((p) => (f.f(p[0], p[1]) >= 0 ? 1 : 0) !== p[2]).length; m.textContent = `mistakes ${bad}`; glide(s, cur, full(f), 1000, () => { st.set(...cur); ring((i) => (cur[0] * DATA[i][0] + cur[1] * DATA[i][1] + cur[2] >= 0 ? 1 : 0) !== DATA[i][2]); }, instant); };
      input.addEventListener('input', () => go(+input.value, true)); s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; const v = [0, -1.5, 2, 2, 0][n]; input.value = v; go(v, instant); });
    },
  });

  S.push({
    id: 'support-vectors', title: 'Support vectors: the points that decide', steps: 4,
    say: ['A trained SVM. Some points touch the street. They hold it, so we call them support vectors.', 'Remove all the other points and train again. Nothing changes!', 'Move a point that is far from the street. Again, nothing changes.', 'Drag the points. The boundary moves only when a point reaches the street.'],
    notes: 'This is where the name comes from. The points at the edges of the street support it, like poles that hold a tent. All the other points have a hinge loss of zero, so they have no influence on the result. If you delete them, you get the same model. In logistic regression this is not true, because there every point has a voice. With overlapping data, the points inside the street and the misclassified points are also support vectors.',
    draw(s) {
      const g = Plot.axes(s, { ...F, x: 110, y: 130, w: 780, h: 440 }), base = DATA.slice(0, 13), P = base.map((p) => [...p]), st = street(s, g), cur = [0, 0, 0], ring = P.map(() => s.g('<circle class="s n sc" style="stroke-width:6" r="27"/>')), E = P.map((p) => s.g(`<circle r="36" fill="transparent"/>${cell(p[2], 16)}`));
      let sup = []; const draw = () => { st.set(...cur); P.forEach(([x, y], i) => { for (const e of [ring[i], E[i]]) { e.style.transition = 'opacity .5s'; e.style.transform = `translate(${g.X(x)}px,${g.Y(y)}px)`; } ring[i].firstElementChild.style.opacity = sup.includes(i) ? 1 : 0; E[i].firstElementChild.nextElementSibling.style.opacity = s.step === 1 && !sup.includes(i) ? .12 : 1; }); };
      const train = () => { const m = SVM.classify(P, { C: 1000 }); sup = m.support; cnt.textContent = sup.length; return full(m); }; const cnt = s.g('<text class="xl tc"></text>', { 0: { x: 960, y: 270 } }).firstElementChild; s.t('support', 960, 325, 'bold tc'); s.t('vectors', 960, 361, 'bold tc');
      E.forEach((e, i) => s.drag(e, (x, y) => { if (s.step < 3) return; P[i][0] = Math.max(.1, Math.min(6.1, (x - g.X(0)) / (g.X(1) - g.X(0)))); P[i][1] = Math.max(.1, Math.min(4.9, (g.Y(0) - y) / (g.Y(0) - g.Y(1)))); train().forEach((v, k) => { cur[k] = v; }); draw(); }));
      s.on((n, instant) => { E.forEach((e) => e.classList.toggle('grab', n === 3)); base.forEach((p, i) => { P[i][0] = p[0]; P[i][1] = p[1]; }); const to = train(), from = [P[9][0], P[9][1]], end = n > 1 ? [5.6, 4.6] : from, c2 = [...from]; cur.splice(0, 3, ...to); glide(s, c2, end, 1300, () => { [P[9][0], P[9][1]] = c2; draw(); }, instant); });
    },
  });

  const EASY = DATA.slice(0, 13), HARD = [...EASY, [4.4, 3.4, 0]];
  S.push({
    id: 'hard-and-soft', title: 'Hard and soft margin: can we forgive?', steps: 4,
    say: ['Hard margin: no point may enter the street. This works only when the data is perfect.', 'One strange point is enough. Now no line can satisfy everybody, and a hard margin has no solution.', 'Soft margin: points may enter the street, or even cross it, but they pay the hinge loss.', 'Real data is never perfect, so in practice we use the soft margin. C sets the price.'],
    notes: 'The hard margin is the clean theory: everything is separated one hundred percent. In real life there is always noise, so this almost never happens. The soft margin is what every library does. In scikit-learn there is no switch for a hard margin, but with a very large C you come close to it. Then the support vectors are not only the points at the edge. Every point that pays something is a support vector.',
    draw(s) {
      [[EASY, 90, 0], [HARD, 690, 1]].forEach(([P, x, n]) => { const g = Plot.axes(s, { ...F, x, y: 150, w: 500, h: 350, keys: { [n]: {} } }), m = SVM.classify(P, { C: n ? 1 : 1000 }), at = n ? 2 : 0; street(s, g, { [at]: {} }).set(...full(m)); dots(s, g, P, { [n]: {} }); if (n) { s.g('<circle class="s n sb" style="stroke-width:6" r="27"/>', { 1: { x: g.X(4.4), y: g.Y(3.4) } }); s.t('?', 1110, 470, 'xl m tb', 1, 2); } });
      s.t('hard margin', 340, 555, 'm lg'); s.t('soft margin', 940, 555, 'm lg', 2);
    },
  });

  const RAW = [[1, 50, 0], [5, 20, 0], [3, 80, 1], [5, 60, 1]], M = [3.5, 52.5], D = [1.6583, 21.6506], SCALED = RAW.map(([x, y, l]) => [(x - M[0]) / D[0], (y - M[1]) / D[1], l]);
  S.push({
    id: 'feature-scaling', title: 'Feature scaling: SVM measures distances', steps: 3,
    say: ['The first feature goes from 1 to 5, and the second one from 20 to 80.', 'The street sees only the large numbers. It is almost flat, and the first feature has almost no influence.', 'Put both features on the same scale. The same four points now give a different and better boundary.'],
    notes: 'The SVM works with distances, so the units of the features matter. If one feature has large numbers, it decides almost alone. This is why we use the standard scaler before we train: subtract the mean and divide by the standard deviation. Do not expect the same model with and without scaling. Fit the scaler on the training data only, and use the same numbers for new data.',
    draw(s) {
      [[RAW, { xs: [0, 6], ys: [0, 95], xt: [1, 3, 5], yt: [20, 50, 80] }, 130, 1, 'not scaled'], [SCALED, { xs: [-2.1, 1.7], ys: [-2, 1.8], xt: [-1, 0, 1], yt: [-1, 0, 1] }, 730, 2, 'scaled']].forEach(([P, ax, x, n, t]) => { const k = { [n === 1 ? 0 : 2]: {} }, g = Plot.axes(s, { ...ax, x, y: 145, w: 470, h: 350, xl: '', yl: '', keys: k }), m = SVM.classify(P, { C: 100 }); street(s, g, { [n]: {} }).set(...full(m)); dots(s, g, P, k, 16); s.t(t, x + 235, 578, 'm lg', n === 1 ? 0 : 2); });
    },
  });
  SV.F = F; SV.full = full;
})();
