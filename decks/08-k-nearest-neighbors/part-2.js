/* Regression, distances, the cost, and the review. */
(() => {
  const S = window.SCENES, { col, cell, NEW, put, web } = KN, { range, free } = Plot;

  /* ---- Regression ---- */
  const HOUSE = '<path class="s" d="M-20,-2V20H20V-2M-27,2L0,-23L27,2"/>';
  const HOMES = [[2.9, 3.5, 200], [3.6, 2.35, 220], [4.7, 3.7, 240], [3.6, 4.1, 210], [4.7, 2.6, 230], [1, 1, 120], [1.6, 2.2, 150], [1.2, 4.9, 130], [2.3, .9, 160], [5.6, 5.2, 260], [6.6, 3.9, 300], [7.4, 5.1, 330], [8.5, 4.2, 370], [7.2, 2.2, 290], [8.8, 2.6, 360], [6, 1, 240], [9.2, 5.4, 400], [2.7, 5.5, 180]], HX = HOMES.map((h) => [h[0], h[1]]), HQ = [3.9, 3.2];
  S.push({
    part: 'Regression', icon: '<path class="s n sl" style="stroke-width:4" d="M-38,-36V36H40"/><path class="s n sb" style="stroke-width:7" d="M-32,14H-14V-8H8V-22H34"/><circle class="solid-a" cx="-24" cy="4" r="6"/><circle class="solid-a" cx="-4" cy="-18" r="6"/><circle class="solid-a" cx="20" cy="-12" r="6"/>', lead: 'The label can be a number. Then we cannot take a vote.',
    id: 'take-the-average', title: 'KNN regression: take the average', tight: true, steps: 5,
    say: ['Houses with two features. We know the price of each one.', 'Look at the axes: both are features. The price is not on an axis.', 'A new house. Choose K = 5 and find the five nearest houses.', 'Here are their five prices, in thousands.', 'Now take the average, not the vote. Our prediction is 220 thousand.'],
    notes: 'The first two steps are the same as before. Only the third step changes: we take the average and not the majority. This is the only place in the course where we draw regression without an axis for the label. I want to see which points are near, and near is about the features only. So I draw the features only, and I write the price next to the point. Add the five prices and divide by five. It is 1,100 divided by five.',
    draw(s) {
      const g = Plot.axes(s, { x: 80, y: 130, w: 720, h: 440, xs: [0, 10], ys: [0, 6.11] }), ids = Knn.near(HX, HQ, 5), w = web(s, g, HX); w.show(HQ, ids); s.on((n) => { w.e.style.transition = 'opacity .5s'; w.e.style.opacity = n > 1 ? 1 : 0; });
      [['size', 800, 602, 'e'], ['number of rooms', 96, 148, '']].forEach(([t, x, y, c]) => { [[0, 1], [2, 99]].forEach(([a, b]) => s.t(t, x, y, `sm dim ${c}`, a, b)); s.t(t, x, y, `bold tc ${c}`, 1, 2); });
      HOMES.forEach(([x, y, p], i) => { const on = ids.includes(i), X = g.X(x), Y = g.Y(y); s.g(HOUSE, { 0: { x: X, y: Y }, 3: { o: on ? 1 : .3 } }, { d: i * 25 }); if (on) s.t(p, X + (x < HQ[0] ? -36 : 36), Y + 12, `bold ta ${x < HQ[0] ? 'e' : ''}`, 3); }); s.g(NEW, { 2: { x: g.X(HQ[0]), y: g.Y(HQ[1]) } });
      ids.map((i) => HOMES[i][2]).sort().forEach((p, i) => s.t(i ? '+ ' + p : p, i ? 850 : 881, 190 + i * 52, 'lg', 3)); s.pen('M850,420H985', 4, ''); s.t('1100 / 5', 850, 475, 'lg', 4); s.t('= 220', 850, 535, 'lg tc', 4);
    },
  });

  const WAVE = (() => { const r = Deck.random(5); return Array.from({ length: 70 }, () => { const x = r() * 8; return [x, 5 + 2.6 * Math.sin(x * 1.05) + .75 * Deck.normal(r)]; }).sort((a, b) => a[0] - b[0]); })(), WX = WAVE.map((p) => [p[0]]), WY = WAVE.map((p) => p[1]);
  S.push({
    id: 'k-changes-the-curve', title: 'KNN regression: K changes the curve', steps: 4,
    say: ['One feature now, so the label can have its axis again. This is K = 7.', 'K = 1: the curve jumps through every point. This is overfitting.', 'K = 70: we take the average of all points, so it is a flat line.', 'Choose K. Look also at the right side, where there is no data.'],
    notes: 'This is the same data as in the stair slide of the decision trees lecture. A tree makes flat steps, and KNN also makes flat steps, but they are smaller, because the neighbours change one by one. With K equal to the number of points, the prediction is the same everywhere. On the right side there are no points, so the last neighbours give the same answer forever. KNN cannot continue a trend outside the training data. The data here is simulated.',
    draw(s) {
      const g = Plot.axes(s, { x: 90, y: 130, w: 780, h: 440, xs: [0, 11], ys: [0, 10.5], xt: [2, 4, 6, 8, 10], yt: [5, 10] }); s.g(`<path class="s n sl dash" d="M${g.X(8)},570V150"/>`); s.t('no data', g.X(9.5), 200, 'sm m dim'); WAVE.forEach(([x, y]) => s.g('<circle class="s a" r="8"/>', { 0: { x: g.X(x), y: g.Y(y) } })); const line = s.g('<path class="s n sb" style="stroke-width:6;stroke-linejoin:miter"/>').firstElementChild, T = s.g('<text class="xl tb"></text>', { 0: { x: 920, y: 300 } }).firstElementChild;
      const ctl = s.html(`<p class="ctl" style="left:920px;top:400px">${range('k', 'K', 1, 70, 7, 1, 250)}</p>`), d = ctl.querySelector('input'); free(d); const go = () => { const k = +d.value; let out = '', was = null; for (let i = 0; i <= 780; i++) { const v = g.Y(Knn.mean(Knn.near(WX, [i / 780 * 11], k), WY)).toFixed(1); if (v !== was) out += was === null ? `M90,${v}` : `H${90 + i}V${v}`; was = v; } line.setAttribute('d', out + 'H870'); T.textContent = `K = ${k}`; }; d.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; d.value = [7, 1, 70, 7][n]; go(); });
    },
  });

  /* ---- Distance ---- */
  const MAN = (c) => `<circle class="s ${c}" cy="-22" r="13"/><path class="s ${c}" d="M-22,22Q-22,-5 0,-5Q22,-5 22,22Z"/>`;
  S.push({
    part: 'Distance', icon: '<path class="s n sc" style="stroke-width:6" d="M-28,20L28,-20"/><circle class="solid-a" cx="-28" cy="20" r="11"/><circle class="solid-a" cx="28" cy="-20" r="11"/>', lead: 'Everything depends on the distance, so we must be careful with it.',
    id: 'scale-the-features', title: 'Feature scaling: KNN needs it', steps: 5,
    say: ['A new person is 30 years old. Who is more similar, A or B?', 'We say B, because A is 30 years older. But the distance says A.', 'The salary has large numbers, so the age has almost no effect.', 'Scale both features to be between 0 and 1.', 'Now the two features count the same, and B is nearer.'],
    notes: 'This was not in my old slides, but it is the most common mistake with KNN. In the last lecture we said that a tree does not need scaling, because it looks at one feature at a time. KNN is the opposite, because the distance adds all the features together. The square of 500 dollars is much larger than the square of 30 years. For the scaling here I use ages from 20 to 70 and salaries from 20,000 to 100,000. In scikit-learn use a scaler before the model, and fit it on the training data only.',
    draw(s) {
      const X = [560, 800, 1040], Y = [210, 320, 400, 500]; [['new', 'c'], ['A', ''], ['B', '']].forEach(([t, c], i) => { s.g(MAN(c), { 0: { x: X[i], y: Y[0] - 15 } }); s.t(t, X[i] + 34, Y[0], `lg ${c && 'tc'}`); }); s.t('age', 80, Y[1], 'lg'); s.t('salary', 80, Y[2], 'lg'); s.t('distance to new', 80, Y[3], 'lg tc', 1);
      [[30, 60, 31], ['50,000', '50,500', '52,000']].forEach((r, j) => r.forEach((v, i) => s.t(v, X[i], Y[j + 1], 'lg m', 0, 3))); [['0.20', '0.80', '0.22'], ['0.375', '0.381', '0.400']].forEach((r, j) => r.forEach((v, i) => s.t(v, X[i], Y[j + 1], 'lg m ta', 3))); [['501', 'bold tc'], ['2,000', '']].forEach(([v, c], i) => s.t(v, X[i + 1], Y[3], `lg m ${c}`, 1, 3)); [['0.60', ''], ['0.03', 'tc']].forEach(([v, c], i) => s.t(v, X[i + 1], Y[3], `lg m ${c}`, 4)); s.t('for A: &#160;30² + 500² = 900 + 250,000', 80, 575, 'bold dim', 2, 3); s.g('<path class="s n sc" style="stroke-width:6" d="M-60,0H60"/>', { 1: { x: X[1], y: Y[3] + 22 }, 3: { o: 0, x: X[1] }, 4: { o: 1, x: X[2] } });
    },
  });

  const DS = [1, 2, 5, 10, 50, 100, 500], FAR = (() => { const r = Deck.random(3); return DS.map((d) => { const P = Array.from({ length: 300 }, () => { let t = 0; for (let j = 0; j < d; j++) t += (r() - r()) ** 2; return Math.sqrt(t); }), m = Math.max(...P); return P.map((v) => v / m); }); })();
  S.push({
    id: 'too-many-features', title: 'Many features: everybody is far away', steps: 4,
    say: ['300 points, placed by their distance to a new point. With 2 features, some are very near.', 'With 10 features, nobody is really near any more.', 'With 500 features, the nearest is almost as far as the farthest.', 'Change the number of features yourself.'],
    notes: 'This is called the curse of dimensionality. All the features here are random, and the distances are really calculated. When two points must be close in 500 features at the same time, it almost never happens. So the word nearest loses its meaning. Real data is often better than this, because its features are connected. But the message is the same: do not give KNN many features that say nothing. Choose the useful ones first.',
    draw(s) {
      const x0 = 90, w = 1080, y = 400, r = Deck.random(9), J = FAR[0].map(() => (r() - .5) * 170); s.g(`<path class="s n sl" d="M${x0},${y + 110}H${x0 + w}"/>`); s.t('the new point', x0 - 20, y + 152, 'bold tc'); s.t('the farthest point', x0 + w, y + 152, 'bold e dim'); const E = J.map(() => s.g('<circle class="s a" r="8"/>')), line = s.g('<path class="s n sb" style="stroke-width:6" d="M0,-100V110"/>'), lab = s.g('<text class="bold tb">the nearest</text>'), T = s.g('<text class="lg"></text>', { 0: { x: 60, y: 180 } }).firstElementChild, R = s.g('<text class="lg tb e"></text>', { 0: { x: 1200, y: 180 } }).firstElementChild; s.g(NEW, { 0: { x: x0, y } });
      const cur = FAR[1].map((v) => v), ctl = s.html(`<p class="ctl" style="left:60px;top:200px">${range('d', 'Features', 0, DS.length - 1, 1, 1, 330)}</p>`), d = ctl.querySelector('input'); free(d); const place = () => { E.forEach((e, i) => { e.style.transition = 'none'; e.style.transform = `translate(${x0 + cur[i] * w}px,${y + J[i]}px)`; }); const m = Math.min(...cur); [[line, 0, y], [lab, m > .8 ? -150 : 12, y - 110]].forEach(([e, a, b]) => { e.style.transition = 'none'; e.style.transform = `translate(${x0 + m * w + a}px,${b}px)`; }); };
      const go = (instant) => { const i = +d.value, m = Math.min(...FAR[i]); T.textContent = `${DS[i]} feature${i ? 's' : ''}`; R.textContent = `nearest: ${Math.round(m * 100)}% of the farthest`; d.setAttribute('aria-valuetext', DS[i]); Plot.glide(s, cur, FAR[i], 1100, place, instant); }; d.addEventListener('input', () => go(false)); s.on((n, instant) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; d.value = [1, 3, 6, 1][n]; go(instant); });
    },
  });

  /* ---- Good and bad ---- */
  const DOTS = KN.CLOUD, DX = DOTS.map((p) => [p[0], p[1]]), DQ = [5.2, 2.7], ORDER = DOTS.map((_, i) => i).sort((a, b) => DX[a][0] - DX[b][0]);
  S.push({
    part: 'Good and bad', icon: '<path class="s n sa" style="stroke-width:9" d="M-32,-6H-8M-20,-18V6"/><path class="s n sb" style="stroke-width:9" d="M10,8H34"/>', next: 'Next: what is good and bad about KNN', lead: 'We know how it works. When should we use it?',
    id: 'look-at-every-point', title: 'KNN cost: it looks at every point', tight: true, steps: 3,
    say: ['One new point. How does the model find the nearest five?', 'It calculates the distance to every training point. Here there are 54.', 'Only then it can choose five. The next new point starts again from zero.'],
    notes: 'The model does not see the picture like us. It must go over all the samples, subtract the features, and calculate the distance, to know who is near. With 54 points this is nothing. With one million points and one hundred features, it is a lot of work for only one prediction. Libraries have faster ways to search, such as a k-d tree, but with many features these do not help much.',
    draw(s) {
      const g = Plot.axes(s, { x: 80, y: 130, w: 720, h: 440, xs: [0, 10], ys: [0, 6.11], xl: 'feature 1', yl: 'feature 2' }), all = web(s, g, DX), five = web(s, g, DX), ids = Knn.near(DX, DQ, 5), T = s.g('<text class="xl tc"></text>', { 0: { x: 860, y: 320 } }).firstElementChild, q = [0]; all.e.firstElementChild.style.strokeWidth = 2; DOTS.forEach(([x, y, l]) => s.g(cell(l), { 0: { x: g.X(x), y: g.Y(y) } })); s.g(NEW, { 0: { x: g.X(DQ[0]), y: g.Y(DQ[1]) } }); s.t('distances', 862, 375, 'lg'); s.t('5 neighbours', 862, 455, 'lg tc', 2); five.show(DQ, ids);
      const draw = () => { const n = Math.round(q[0]); all.show(DQ, ORDER.slice(0, n)); T.textContent = n; }; s.on((n, instant) => { all.e.style.transition = five.e.style.transition = 'opacity .5s'; all.e.style.opacity = n > 1 ? .25 : 1; five.e.style.opacity = n > 1 ? 1 : 0; Plot.glide(s, q, [n ? 54 : 0], n ? 2600 : 400, draw, instant); });
    },
  });

  S.push({
    id: 'work-comes-later', title: 'KNN cost: the work comes later', steps: 4,
    say: ['Most models work hard once, in the training. Then a prediction is quick.', 'KNN has no training time, but every prediction is slow.', 'More points or more features mean more work for each prediction.', 'Choose the size of your data and look at the number of subtractions.'],
    notes: 'In my old slide I wrote no training time as an advantage and high complexity as a problem. They are two sides of the same thing. The work does not disappear, it moves from the training to the prediction. Usually we want the opposite. Training happens once, on our computer, and predictions happen every day, for many users. The bars show the idea only, and they are not measured. The number at the bottom is exact for the simple search: one subtraction for each feature of each point.',
    draw(s) {
      const bar = (y, w, c, at, x = 420) => s.g(`<rect class="${c}" width="${w}" height="44" rx="6"/>`, { [at]: { x, y } }); s.t('training', 420, 165, 'bold tb'); s.t('one prediction', 960, 165, 'bold ta'); s.t('other models', 60, 224, 'lg'); s.t('KNN', 60, 314, 'lg', 1); bar(190, 480, 'solid-b', 0); bar(190, 14, 'solid-a', 0, 960); s.t('0', 420, 314, 'lg tb', 1); bar(280, 250, 'solid-a', 1, 960);
      const Ns = [100, 1000, 10000, 100000, 1000000], Ds = [2, 10, 50, 100, 500], f = (v) => v.toLocaleString('en-US'), T = s.g('<text class="lg"></text>', { 2: { x: 60, y: 420 } }).firstElementChild, R = s.g('<text class="xl tc"></text>', { 2: { x: 60, y: 520 } }).firstElementChild, ctl = s.html(`<p class="ctl" style="left:60px;top:555px;gap:50px">${range('n', 'Points', 0, 4, 1, 1, 280)}${range('d', 'Features', 0, 4, 1, 1, 280)}</p>`), I = [...ctl.querySelectorAll('input')]; I.forEach(free);
      const go = () => { const [n, d] = [Ns[I[0].value], Ds[I[1].value]]; T.textContent = `${f(n)} points × ${d} features`; R.textContent = `${f(n * d)} subtractions`; I[0].setAttribute('aria-valuetext', n); I[1].setAttribute('aria-valuetext', d); }; I.forEach((e) => e.addEventListener('input', go)); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; I[0].value = I[1].value = 1; go(); });
    },
  });

  const NOISY = DOTS.map((p) => [...p]), WRONG = NOISY.reduce((b, p, i) => (Math.hypot(p[0] - 5, p[1] - 5) < Math.hypot(NOISY[b][0] - 5, NOISY[b][1] - 5) ? i : b), 0); NOISY[WRONG][2] = 0; const NY = NOISY.map((p) => p[2]);
  S.push({
    id: 'one-wrong-label', title: 'KNN and noise: one wrong label', steps: 4,
    say: ['One label is wrong: a square in the middle of the circles.', 'A new point falls near it. With K = 1, it copies the mistake.', 'The model sees only its neighbours. It does not see the rest of the data.', 'With K = 5, the four other neighbours correct the mistake.'],
    notes: 'KNN is sensitive to noise. If the point falls in a place with noise, the model does not look at the rest of the data. It sees only the points around it, so the result is bad. A larger K helps, because one wrong neighbour cannot win the vote alone. But if K is very large, small groups disappear. So again, we choose K with the validation data.',
    draw(s) {
      const DX = KN.WX, B = KN.WIDE, g = Plot.axes(s, { ...B, xl: 'feature 1', yl: 'feature 2' }), f = Knn.field(s, g, DX, NY, B, { 0: { o: 0 }, 2: { o: 1 } }, 120), w = web(s, g, DX), c = DX[WRONG], q = [c[0] - .35, c[1] - .35]; NOISY.forEach(([, , l], i) => s.g(cell(l, 14), { 0: { x: g.X(DX[i][0]), y: g.Y(DX[i][1]) } }, { d: i * 8 })); s.g('<circle class="s n sb" style="stroke-width:6" r="30"/>', { 0: { x: g.X(c[0]), y: g.Y(c[1]) }, 1: { o: 0 } });
      const N = [0, 1].map((l) => s.g(cell(l, 22))), D = s.g(NEW), T = s.g('<text class="lg tc"></text>', { 1: { x: 1100, y: 240 } }).firstElementChild; s.on((n) => { const k = n > 2 ? 5 : 1, v = Knn.classify(DX, NY, q, k); f.set(k); T.textContent = `K = ${k}`; w.show(q, Knn.near(DX, q, k)); w.e.style.transition = 'opacity .4s'; w.e.style.opacity = n ? 1 : 0; N.forEach((e, l) => put(e, g.X(q[0]), g.Y(q[1]), n && l === v ? 1 : 0)); put(D, g.X(q[0]), g.Y(q[1]), 0); });
    },
  });

  S.push({
    id: 'good-and-bad', title: 'KNN: when do I use it?', steps: 6,
    say: ['Good: there is no training. A new point is only one more row.', 'Good: it is easy to understand and easy to write.', 'Good: the boundary can have any shape.', 'Bad: a prediction is slow with many points or many features.', 'Bad: noise hurts it, mostly when K is small.', 'Bad: the features must have a similar scale.'],
    notes: 'KNN is a good first model for a small dataset with a few useful features. It is also a good comparison: if a complex model is not better than KNN, something is wrong. For large data, use another model. You can write it yourself in ten lines, and I recommend that you try it.',
    draw(s) {
      const A = ['no training', 'easy to write', 'any shape'], B = ['slow predictions', 'sensitive to noise', 'needs scaling']; [[A, 'sa', 60, 0, 'M-16,2L-4,14L18,-14'], [B, 'sb', 680, 3, 'M-14,-14L14,14M14,-14L-14,14']].forEach(([L, c, x, at, d]) => L.forEach((t, i) => { s.g(`<path class="s n ${c}" style="stroke-width:9" d="${d}"/>`, { [at + i]: { x: x + 22, y: 235 + i * 125 } }); s.g(`<text style="font-size:54px;font-weight:700;letter-spacing:-.02em" y="18">${t}</text>`, { [at + i]: { x: x + 70, y: 235 + i * 125 } }); }));
    },
  });

  /* ---- Review ---- */
  S.push({
    part: 'Review', lead: 'That was the last new idea. Let us practise, then see what stays with us.', icon: '<path class="s n sa" style="stroke-width:10" d="M-26,0L-8,20L28,-22"/>',
    id: 'practice-notebook', title: 'Practice: use KNN in the notebook', steps: 1,
    notes: 'The notebook has the eight points that we used in the slide about the tie. Predict the point 1.5 and 2 with K equal to three, and then with five. With five the class is one. With three there is a tie for the third place, so the result depends on the order inside the library. Ask the students to calculate the distances by hand and find out why. The notebook has the title Sentiment analysis, but there is no text in it, only points.',
    draw(s) {
      s.say.remove(); const code = (t) => `<span style="font-family:Consolas,monospace;font-weight:700;color:var(--a)">${t}</span>`;
      s.html(`<ul class="fill" style="position:absolute;left:60px;right:60px;top:135px"><li style="margin-bottom:34px"><a href="https://colab.research.google.com/github/s7s/machine_learning_1/blob/master/KNN/KNN.ipynb" target="_blank" rel="noopener" style="font-size:44px;font-weight:700;letter-spacing:-.02em">Open the notebook in Colab</a></li>${['<b>1. Draw</b> the eight points.', `<b>2. Train</b> with K = 3: ${code('KNeighborsClassifier')}`, `<b>3. Predict</b> the point (1.5, 2): ${code('predict')}`, '<b>4. Try K = 5.</b> Is the answer the same?', '<b>5. By hand:</b> which points are the nearest three?'].map((t) => `<li style="margin-bottom:22px;font-size:33px">${t}</li>`).join('')}</ul>`);
    },
  });

  const QUIZ = [
    ['What does KNN do in the training?', ['It finds the weights', 'It saves the data'], 1, 'There are no weights. All the work happens in the prediction.'],
    ['K = 1. What is the training accuracy?', ['100%', 'It depends on the noise'], 0, 'The nearest point of a training point is itself. So this number tells us nothing.'],
    ['The model is overfitting. How do you change K?', ['Make it larger', 'Make it smaller'], 0, 'More neighbours make the boundary simpler.'],
    ['The five nearest houses have five prices. What do we predict?', ['The most common price', 'The average price'], 1, 'The label is a number, so we take the average.'],
    ['Which model needs feature scaling?', ['A decision tree', 'KNN'], 1, 'KNN adds the features in one distance. A tree looks at one feature at a time.'],
    ['Millions of predictions every day, and a lot of data. Is simple KNN a good choice?', ['Yes', 'No'], 1, 'Every prediction compares the new point with all the data.'],
  ];
  S.push({
    id: 'check-yourself', title: 'Quiz: check yourself', steps: QUIZ.length,
    notes: 'Let the room answer before you click a choice. The clicker moves to the next question. For the second question, ask also why we never choose K with the training accuracy.',
    draw(s) {
      const box = s.html('<div class="fill" style="position:absolute;left:60px;top:150px;width:1120px"><p class="q" style="font-size:54px;line-height:1.15;font-weight:700;letter-spacing:-.025em;min-height:190px;text-wrap:balance"></p><p class="ctl" style="position:static;gap:60px;font-size:40px"><button type="button"></button><button type="button"></button></p><p class="f" aria-live="polite" style="margin-top:44px;font-size:32px;min-height:90px;max-width:1000px"></p></div>');
      const [q, f, bs] = [box.querySelector('.q'), box.querySelector('.f'), [...box.querySelectorAll('button')]], num = s.html('<p class="count" style="position:absolute;right:60px;top:48px;color:var(--dim)"></p>');
      s.say.remove();
      bs.forEach((b, i) => b.addEventListener('click', () => { const [, , right, why] = QUIZ[s.step], ok = right === i; bs.forEach((c, j) => c.setAttribute('aria-pressed', j === i)); f.innerHTML = `<b style="color:var(${ok ? '--a' : '--b'})">${ok ? 'Yes.' : 'Not quite.'}</b> `; f.append(why); }));
      s.on((n) => { q.textContent = QUIZ[n][0]; f.textContent = ''; num.textContent = `${n + 1} of ${QUIZ.length}`; bs.forEach((b, i) => { b.textContent = QUIZ[n][1][i]; b.setAttribute('aria-pressed', 'false'); }); });
    },
  });

  S.push({
    id: 'summary', title: 'Summary: what to take with you', steps: 6,
    say: ['KNN copies the answer of the nearest points. It keeps all the data.', 'For classes we take the vote, and for numbers we take the average.', 'A small K overfits and a large K underfits. The validation data decides.', 'Nearest means the smallest distance, so scale the features first.', 'With many features, everybody is far away.', 'No training time, but every prediction is slow.'],
    notes: 'Let us collect what we have. KNN is simple and it can make any boundary, but it is slow in the prediction and sensitive to noise and to the scale of the features. In the next lecture we do not look for one better model. We take many models and let them work together. This is ensemble learning. Please tell me what was too fast and what was clear.',
    draw(s) {
      const X = (i) => 230 + (i % 3) * 410, Y = (i) => (i < 3 ? 215 : 440), d = (x, y, l, r = 11) => `<g transform="translate(${x},${y})">${cell(l, r)}</g>`, dia = '<path class="s c" d="M0,-15L14,0L0,15L-14,0Z"/>';
      const art = [
        `<circle class="s n sc" style="stroke-width:5" r="58"/>${dia}${d(-30, -24, 1)}${d(32, -18, 1)}${d(-20, 32, 1)}${d(28, 28, 0)}${d(-88, 20, 0)}${d(86, -30, 0)}`,
        `${d(-90, -22, 1)}${d(-60, -22, 1)}${d(-30, -22, 0)}<path class="s n sl" style="stroke-width:5" d="M-6,-22H34M22,-32L34,-22L22,-12"/>${d(62, -22, 1, 16)}<text class="lg m tc" y="48">1100 / 5</text>`,
        '<path class="s n sl" style="stroke-width:4" d="M-90,-58V58H96"/><path class="s n sa" style="stroke-width:7" d="M-80,24C-50,-60 -10,-60 90,40"/><circle class="s n sc" style="stroke-width:5" cx="-24" cy="-34" r="15"/>',
        `<path class="s n sb" style="stroke-width:5" d="M-50,40H50V-40"/><path class="s n sc" style="stroke-width:7" d="M-50,40L50,-40"/>${d(-50, 40, 1, 13)}${d(50, -40, 1, 13)}`,
        `<g transform="translate(-80,0)">${dia}</g>${[[60, -40], [78, -8], [52, 14], [84, 36], [66, 52], [98, -30], [104, 10]].map(([x, y]) => d(x, y, 1, 8)).join('')}<path class="s n sl dash" style="stroke-width:4" d="M-56,0H38"/>`,
        '<rect class="solid-a" x="-20" y="-38" width="120" height="26" rx="5"/><rect class="solid-b" x="-100" y="14" width="150" height="26" rx="5"/><rect class="solid-a" x="60" y="14" width="10" height="26" rx="3"/><text class="lg tb" x="-100" y="-10">0</text>',
      ];
      ['Neighbours', 'Vote or average', 'Choosing K', 'Distance', 'Many features', 'Cost'].forEach((t, i) => s.g(`${art[i]}<text class="m bold" y="108">${t}</text>`, { [i]: { x: X(i), y: Y(i) } }));
    },
  });
})();
