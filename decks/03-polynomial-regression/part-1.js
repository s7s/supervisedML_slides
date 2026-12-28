/* Welcome, fitting a curve, and problems with the data. */
(() => {
  const S = (window.SCENES = []), { mark } = Plot;
  /* Invented points from a parabola with some noise. Every curve and error in this deck is really computed from them. */
  const TRAIN = [[-4.34, -9.7], [-3.56, -.4], [-3.12, -1.7], [-2.57, 5], [-1.48, 12.7], [-.9, 12.4], [-.48, 13.6], [.47, 12.4], [.83, 15.3], [1.61, 9.9], [2.37, 9.9], [2.88, 8.7], [3.63, 6.5], [4.34, -6.3]];
  const VALID = [[-4.05, -10.4], [-3.42, -4], [-2.22, 7.5], [-.93, 10], [.18, 13.9], [1.22, 12.6], [2.11, 10.3], [3.32, 0], [4.34, -1.6]];
  const FITS = Array.from({ length: 11 }, (_, d) => Poly.fit(TRAIN, d));
  const AX = { xs: [-5, 5], ys: [-16, 20], xt: [-4, -2, 0, 2, 4], yt: [-10, 0, 10], xl: 'x', yl: 'y' };
  /* Puts a list of points on a graph. */
  const dots = (s, g, pts, kind, keys = { 0: {} }, k = 1, wait = 0) => pts.map(([x, y], i) => { const all = {}; for (const n in keys) all[n] = { x: g.X(x), y: g.Y(y), k, ...keys[n] }; return s.g(mark[kind], all, { d: i * wait }); });
  window.PR = { TRAIN, VALID, FITS, AX, dots };

  S.push({
    part: 'Welcome', intro: true, id: 'welcome', title: 'Polynomial Regression', big: true, steps: 3,
    say: ['Lecture 3', 'A straight line misses these points.', 'A curve follows them. But how much should a model bend? That question comes back in every lecture.'],
    notes: 'Last time we fitted a straight line. Today the data bends. The curve itself takes only ten minutes. The rest of this lecture is about ideas you will meet in every model after this one: overfitting, validation and regularization. For me this may be the most important lecture in the course.',
    draw(s) {
      const g = Plot.axes(s, { ...AX, x: 90, y: 190, w: 1100, h: 390, keys: { 0: { o: 0 } } }), c = g.curve('sb', { 1: {} }); dots(s, g, TRAIN, 'train', undefined, 1.3);
      c.set(FITS[1]); s.on((n, instant) => Plot.glide(s, c.v, c.sample(FITS[n > 1 ? 2 : 1]), 1300, c.draw, instant));
    },
  });

  S.push({
    part: 'Fitting a curve', icon: '<path class="s n" style="stroke-width:5" d="M-46,30Q0,-84 46,30"/><circle class="solid-b" cx="-36" cy="6" r="7"/><circle class="solid-b" cx="-10" cy="-32" r="7"/><circle class="solid-b" cx="24" cy="-6" r="7"/><circle class="solid-b" cx="42" cy="14" r="7"/>', next: 'Today has six topics', lead: 'We start with the shape: how does a line become a curve?',
    id: 'polynomials', title: 'Polynomials: what can each degree draw?', steps: 4,
    say: ['Degree 0 is only a number. It draws a flat line.', 'Degree 1 is the line we know. It can tilt, but it cannot bend.', 'Degree 2 is a parabola. It bends once.', 'Degree 3 can bend twice. A higher degree can bend more times.'],
    notes: 'A polynomial is named by its degree, the highest power of x. Degree zero is a horizontal line. Degree one has a slope, so we can turn it in any direction. Degree two bends once. Degree three can bend twice. So each time we raise the degree, we get a stronger model that can follow more complicated data.',
    draw(s) {
      [['y = 4', (x) => 4, [-5, 5], [0, 8]], ['y = 3x + 2', (x) => 3 * x + 2, [-5, 5], [-14, 18]], ['y = x² − 2x + 5', (x) => x * x - 2 * x + 5, [-3, 5], [0, 21]], ['y = 2x³ + 8x² − 40', (x) => 2 * x ** 3 + 8 * x * x - 40, [-5, 2.7], [-92, 60]]].forEach(([t, f, xs, ys], i) => {
        const x = 70 + (i % 4) * 295, g = Plot.axes(s, { x, y: 210, w: 245, h: 260, xs, ys, keys: { [i]: {} } }), n = 80;
        s.pen('M' + Array.from({ length: n + 1 }, (_, k) => { const v = xs[0] + (xs[1] - xs[0]) * k / n; return `${g.X(v).toFixed(1)},${g.Y(f(v)).toFixed(1)}`; }).join('L'), i, i % 2 ? 'sa' : 'sb').style.strokeWidth = 6;
        s.t(`degree ${i}`, x + 122, 175, 'm bold', i); s.t(t, x + 122, 525, 'm', i);
      });
    },
  });

  S.push({
    id: 'how-many-bends', title: 'Degree: how many bends does the data have?', steps: 4,
    say: ['Which degree do these points need?', 'Count the bends. There is one at the top and one at the bottom.', 'Two bends need at least degree 3: the number of bends, plus one.', 'But with many features we cannot see the data. So how can a machine find the degree? Keep this question.'],
    notes: 'When we can see the data, we choose the degree from its shape. Count how many times it turns and add one. Here there are two turns, so the smallest degree that can follow it is three. A higher degree could also do it. This works on a graph with one feature. In real problems we cannot draw the data, and in a few minutes we will let the machine answer this question.',
    draw(s) {
      const r = Deck.random(5), T = (x) => .28 * x ** 3 - 3.4 * x + 2, P = Array.from({ length: 22 }, (_, i) => { const x = -4.4 + i * .42; return [x, T(x) + Deck.normal(r) * 1.1]; });
      const g = Plot.axes(s, { ...AX, ys: [-13, 17], x: 90, y: 130, w: 1100, h: 440, yt: [], xt: [] }), c = g.curve('sb', { 2: {} }); dots(s, g, P, 'train', undefined, 1.15);
      s.g(`<circle class="s n sc" style="stroke-width:5" r="62"/><text class="lg m tc" y="-78">1</text>`, { 1: { x: g.X(-2), y: g.Y(T(-2)) } }); s.g(`<circle class="s n sc" style="stroke-width:5" r="62"/><text class="lg m tc" y="108">2</text>`, { 1: { x: g.X(2), y: g.Y(T(2)) } }, { d: 350 });
      c.set(Poly.fit(P, 3)); s.t('2 bends + 1 = degree 3', 760, 175, 'lg m tb', 2);
    },
  });

  S.push({
    id: 'add-a-column', title: 'Polynomial regression: add a column for x²', steps: 5,
    say: ['We only know how to fit a line, and a line is a bad model for this data.', 'So add a new column to the table: the square of x.', 'Run the same linear regression, now with two features. We get two weights and a bias.', 'Draw this formula, and the line has become a curve.', 'Need more bends? Add x³, x⁴ and so on. Here x² is enough.'],
    notes: 'I made this data from a parabola and added some noise. If I fit a line, I get nothing useful. Now look at the trick. I do not change the algorithm at all. I only add a column to the data, the square of x. Linear regression takes the two columns and finds a weight for each. The result is a curve. This is polynomial regression: linear regression with extra columns.',
    draw(s) {
      const rows = TRAIN.filter((_, i) => i % 3 === 0).slice(0, 5), n = (v, d = 1) => v.toFixed(d).replace('-', '−'), Y = (i) => 236 + i * 56, f = FITS[2], c0 = f(0), a = (f(1) + f(-1)) / 2 - c0, b = (f(1) - f(-1)) / 2;
      const col = (t, x, vals, c, from, dim) => s.g(`<text class="e bold ${c}" y="170">${t}</text>` + vals.map((v, i) => `<text class="e ${c}" y="${Y(i)}">${v}</text>`).join(''), { [from]: { x }, ...(dim ? { [dim]: { o: .35 } } : {}) });
      col('y', 130, rows.map((r) => n(r[1])), '', 0); col('x', 245, rows.map((r) => n(r[0])), 'ta', 0); col('x²', 365, rows.map((r) => n(r[0] ** 2)), 'tb', 1); col('x³', 485, rows.map((r) => n(r[0] ** 3)), 'dim', 4); col('x⁴', 605, rows.map((r) => n(r[0] ** 4)), 'dim', 4);
      s.g('<path class="s n sl" d="M60,188H380"/>'); s.g('<path class="s n sl" d="M380,188H620"/>', { 4: {} });
      const L = FITS[1], num = (v) => `${v < 0 ? '−' : '+'} ${Math.abs(v).toFixed(1)}`;
      s.t(`y = ${n((L(1) - L(-1)) / 2)}x ${num(L(0))}`, 60, 565, 'lg', 0, 2);
      s.g(`<text class="lg">y = <tspan style="fill:var(--b)">${n(a)}x²</tspan> <tspan style="fill:var(--a)">${num(b)}x</tspan> ${num(c0)}</text>`, { 2: { x: 60, y: 565 } });
      const g = Plot.axes(s, { ...AX, x: 720, y: 130, w: 480, h: 430 }), c = g.curve(); dots(s, g, TRAIN, 'train'); c.set(L);
      s.on((k, instant) => Plot.glide(s, c.v, c.sample(k > 2 ? f : L), 1300, c.draw, instant));
    },
  });

  S.push({
    id: 'still-linear', title: 'Is it still linear? Look from another side', steps: 6,
    say: ['This model bends. Is it still a linear model?', 'The machine sees two columns, x and z. It does not know that z is the square of x.', 'With two features, the points live in three dimensions. Here x² gives them depth.', 'In this space, the machine fits a flat plane. That is ordinary linear regression.', 'From the side, the plane is a straight line and the points follow it. Turn it yourself.', 'From the front, we see x and y only, and the same flat plane shows us a curve.'],
    notes: 'Ask the room first, and let them argue. The answer is yes, it is linear. For the machine there are two features and a label. It fits a flat plane, exactly as in multiple linear regression. We lifted the data into a higher dimension, where a flat model is strong enough. We, not the machine, know that the second column is the square of the first, so we can draw the result in two dimensions, and there it looks like a parabola. Linear means linear in the weights. I showed this with an interactive 3D drawing in the recording, and here you can turn it.',
    draw(s) {
      const f = FITS[2], c0 = f(0), A = (f(1) + f(-1)) / 2 - c0, B = (f(1) - f(-1)) / 2, sheet = (x, z) => (A * 12.5 * (z + 1) + 5 * B * x + c0 - 1) / 16, edge = Math.atan((A * 12.5) / (5 * B));
      const box = s.g('', { 0: { x: 480, y: 335 } }), cur = [0, 0, 0], P = TRAIN.map(([x, y]) => [x / 5, (y - 1) / 16, 2 * (x / 5) ** 2 - 1]), arc = Array.from({ length: 61 }, (_, i) => -1 + i / 30);
      const draw = () => {
        const [a, tilt, on] = cur, c = Math.cos(a), n = Math.sin(a), to = (x, y, z) => { const u = x * c + z * n, w = -x * n + z * c; return `${(u * 262).toFixed(1)},${(-y * 182 - w * tilt * 55).toFixed(1)}`; }, seg = (p, q) => `M${to(...p)}L${to(...q)}`;
        const mesh = [-.5, 0, .5].map((v) => seg([v, sheet(v, -1), -1], [v, sheet(v, 1), 1]) + seg([-1, sheet(-1, v), v], [1, sheet(1, v), v])).join('');
        const [zx, zy] = to(-1, -1.1, 1).split(','), [xx, xy] = to(1.06, -1.1, -1).split(',');
        box.innerHTML = `<path class="s n sl" d="${seg([-1, -1.1, -1], [1, -1.1, -1])}${seg([-1, -1.1, -1], [-1, 1, -1])}${seg([-1, -1.1, -1], [-1, -1.1, 1])}"/><text class="bold ta" x="${xx}" y="${+xy + 34}">x</text><text class="bold tb e" style="opacity:${Math.min(1, tilt * 2)}" x="${+zx - 10}" y="${+zy + 6}">z = x²</text>`
          + `<g style="opacity:${on}"><path class="s fa" style="stroke:var(--a);opacity:.8" d="M${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => to(x, sheet(x, z), z)).join('L')}Z"/><path class="s n sa" style="stroke-width:1.5" d="${mesh}"/></g>`
          + `<path class="s n" style="stroke-width:5" d="M${arc.map((x) => to(x, (f(5 * x) - 1) / 16, 2 * x * x - 1)).join('L')}"/>` + P.map((p) => `<circle class="solid-b" r="10" cx="${to(...p).split(',')[0]}" cy="${to(...p).split(',')[1]}"/>`).join('');
      };
      s.t('y = a·x² + b·x + c', 860, 220, 'lg', 0, 1); s.g('<text class="lg">y = a·<tspan style="fill:var(--b)">z</tspan> + b·<tspan style="fill:var(--a)">x</tspan> + c</text>', { 1: { x: 860, y: 220 } });
      s.t('two features,', 860, 280, '', 1); s.t('one weight for each', 860, 316, '', 1); s.t('flat: a linear model', 860, 400, 'bold ta', 3);
      const ctl = s.html(`<p class="ctl" style="left:860px;top:440px">${Plot.range('turn', 'Turn', 0, 100, 0, 1, 230)}</p>`), input = ctl.querySelector('input'); Plot.free(input);
      input.addEventListener('input', () => { cur[0] = edge * input.value / 100; draw(); });
      s.on((n, instant) => { const to = [[0, 0, 0], [0, 0, 0], [edge * .4, 1, 0], [edge * .4, 1, 1], [edge, 0, 1], [0, 0, 1]][n]; ctl.style.visibility = n >= 4 ? '' : 'hidden'; input.value = 100 * to[0] / edge; Plot.glide(s, cur, to, 1900, draw, instant); });
    },
  });

  S.push({
    id: 'several-features', title: 'Several features: squares and products', steps: 4,
    say: ['What if we already have two features, such as rooms and size?', 'Degree 2 adds the square of each one, and their product. Two columns become five.', 'The product lets features work together: one more room can matter more in a big house.', 'The number of columns grows fast. So a high degree gives the model a lot of freedom.'],
    notes: 'I asked this question on the slide: what happens with more than one feature? We add every combination up to the chosen degree. For degree two these are the squares and the product. In scikit-learn, PolynomialFeatures does this for us. Look at how fast the number of columns grows. With many columns the model becomes very strong, and that brings us to the problems of the next topics. The bias column is not counted here.',
    draw(s) {
      const chip = (t, c, at, from, d = 0) => s.g(`<text class="lg m ${c}">${t}</text>`, { [from]: at }, { d });
      chip('rooms', 'ta', { x: 250, y: 200 }, 0); chip('size', 'tc', { x: 250, y: 290 }, 0);
      s.g('<path class="s n" d="M0,0H90m-14,-11l14,11l-14,11"/><text class="m sm dim" x="42" y="-20">degree 2</text>', { 1: { x: 390, y: 232 } });
      [['rooms', 'ta', 620, 200], ['size', 'tc', 620, 290], ['rooms²', 'ta', 830, 200], ['size²', 'tc', 830, 290], ['rooms × size', 'tb', 1060, 245]].forEach(([t, c, x, y], i) => chip(t, c, { x, y }, 1, i * 90));
      s.g('<path class="s n sb" style="stroke-width:6" d="M-130,0H130"/>', { 2: { x: 1060, y: 270 }, 3: { o: 0 } });
      s.g('<path class="s n sl" d="M250,428H1080"/>', { 3: {} });
      [['features', '2', '10', '100'], ['degree 2', '5', '65', '5,150'], ['degree 3', '9', '285', '176,850']].forEach((r, i) => r.forEach((v, j) => s.t(v, [420, 620, 810, 1060][j], 405 + i * 72, (j ? 'e lg' : 'e') + (i ? (j ? ' tb' : ' bold') : ' dim'), 3)));
    },
  });

  /* ---- Problems with the data ---- */
  S.push({
    part: 'Data problems', icon: '<path class="s fa" d="M-34,-24V24A34,12 0 0 0 34,24V-24"/><ellipse class="s fa" cx="0" cy="-24" rx="34" ry="12"/><path class="s n sb" style="stroke-width:6" d="M-10,2L10,22M10,2L-10,22"/>', lead: 'We can fit curves. Now: what can go wrong? First, the data itself.',
    id: 'data-or-model', title: 'Data or model: which one matters more?', steps: 4,
    say: ['Four different models learn the same language task. With 1 million words, they reach about 85%.', 'Give them more words, and all four get better.', 'At 1,000 million words, even the last one beats every model we had at the start.', 'Memory-based was the best with little data, and it is the last one now. More data changed the ranking.'],
    notes: 'In 2001 two researchers at Microsoft studied a task where the computer chooses the right word, such as then or than. They trained four models and gave them more and more text. Every model improved, and the amount of data mattered more than the choice of model. This tells you how important the data is. The points here are read from the graph in their paper, so they are approximate. It is one task from 2001, not a law for every problem.',
    draw(s) {
      const W = [.3, .5, 1, 5, 10, 50, 100, 250, 500, 1000], L = [['Winnow', 'sa', [.752, .822, .835, .895, .912, .953, .954, .955, .971, .973]], ['Perceptron', 'sc', [.791, .822, .842, .885, .91, .946, .945, .961, .963, .967]], ['Naive Bayes', '', [.814, .815, .849, .909, .918, .939, .945, .955, .96, .965]], ['Memory-based', 'sb', [.831, .842, .86, .876, .885, .903, .917, .929, .936, .942]]];
      const X = (v) => 170 + (Math.log10(v) + .6) / 3.6 * 760, Y = (v) => 555 - (v - .74) / .25 * 410;
      s.g(`<path class="s n sl" d="M150,135V555H950"/>${[80, 90].map((v) => `<text class="sm e dim" x="138" y="${Y(v / 100) + 8}">${v}%</text>`).join('')}${[[1, '1'], [10, '10'], [100, '100'], [1000, '1,000']].map(([v, t]) => `<text class="sm m dim" x="${X(v)}" y="586">${t}</text>`).join('')}<text class="sm e dim" x="940" y="538">million words</text><text class="sm dim" x="166" y="150">correct</text>`);
      L.forEach(([t, c, v], i) => {
        const d = (a, b) => 'M' + W.slice(a, b).map((w, k) => `${X(w).toFixed(1)},${Y(v[a + k]).toFixed(1)}`).join('L'), m = c === 'sa' ? 'solid-a' : c === 'sb' ? 'solid-b' : c === 'sc' ? 'solid-c' : 'ink';
        s.pen(d(0, 3), 0, c); const more = s.pen(d(2, 10), 1, c); more.style.transitionDuration = '1.8s, .3s';
        s.g(`<circle class="${m}" r="9"/>`, { 0: { x: X(1), y: Y(v[2]) }, 1: { x: X(1000), y: Y(v[9]) } });
        s.g(`<text class="bold" style="fill:var(--${c ? c[1] : 'ink'})">${t}</text>`, { 1: { x: 960, y: [172, 212, 252, 302][i] } }, { d: 900 });
      });
      s.g(`<path class="s n sb dash" style="stroke-width:4" d="M${X(1)},${Y(.862)}H930"/>`, { 2: {} , 3: { o: 0 } });
      s.g('<circle class="s n sb" style="stroke-width:5" r="24"/>', { 3: { x: X(1), y: Y(.86) } }); s.g('<circle class="s n sb" style="stroke-width:5" r="24"/>', { 3: { x: X(1000), y: Y(.942) } }, { d: 400 });
    },
  });

  S.push({
    id: 'a-wrong-forecast', title: 'Representative data: a famous wrong forecast', steps: 5,
    say: ['In 1936, a magazine asked millions of Americans about the election. Landon will win, it said, with 57%.', 'The result: Roosevelt won with 62%.', 'What happened? Look at all the voters. Circles vote for Roosevelt and triangles for Landon.', 'The magazine asked its readers, and people from telephone, car and club lists. Many were richer, and in 1936 that mattered. Also, only some of them answered.', 'So the training data must look like the place where the model will work.'],
    notes: 'The magazine was the Literary Digest. It sent about ten million ballots and got back more than two million answers. That is a huge sample, and it was still wrong, because it was not a picture of the whole country. The people on the lists were different, and the people who took the time to answer were different too. The same thing happens when we train in a simulation and then put the model in the real world. The drawing is a simplified crowd. In the recording I called it the party\'s own newspaper, but it was an independent magazine. The percentages count only the two main candidates.',
    draw(s) {
      const r = Deck.random(21), mix = (n, k) => { const a = Array.from({ length: n }, (_, i) => i < k); for (let i = n - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, left = mix(104, 29), right = mix(56, 32);
      for (let i = 0; i < 160; i++) { const c = i % 20, w = Math.floor(i / 20), rich = c >= 13, lan = rich ? right[w * 7 + c - 13] : left[w * 13 + c]; s.g(lan ? '<path class="s b" style="stroke-width:2.5" d="M0,-12L12,9H-12Z"/>' : '<circle class="s a" style="stroke-width:2.5" r="10"/>', { 2: { x: 110 + c * 36 + (rich ? 26 : 0), y: 190 + w * 46 } }, { d: c * 25 }); }
      s.g('<rect class="s n" style="stroke-width:5;stroke-dasharray:4 11" x="572" y="156" width="272" height="390" rx="30"/><text class="bold m" x="708" y="586">who was asked</text>', { 3: {} });
      const bar = (y, t, v, c, from) => { const one = (k, h, dy) => `<rect class="s ${c}" width="${v * k}" height="${h}"/><text class="bold" x="${v * k + 14}" y="${h / 2 + 9}">${v}%</text><text x="0" y="${dy}">${t}</text>`; s.g(one(5.4, 44, -12), { [from]: { x: 330, y }, 2: { x: 900, o: 0 } }); s.g(one(3.4, 28, -9), { [from]: { x: 330, y, o: 0 }, 2: { x: 900, y: y < 380 ? 212 + (y - 220) * .8 : 402 + (y - 460) * .8, o: 1 } }); };
      s.t('forecast', 330, 165, 'bold', 0, 2); s.t('result', 330, 408, 'bold', 1, 2);
      bar(220, 'Landon', 57, 'b', 0); bar(308, 'Roosevelt', 43, 'a', 0); bar(460, 'Landon', 38, 'b', 1); bar(548, 'Roosevelt', 62, 'a', 1);
      s.t('forecast', 900, 165, 'bold', 2); s.t('result', 900, 355, 'bold', 2);
    },
  });

  const HOMES = [[1, 155], [2, 197], [3, 244], [5, 356], [6, 407], [7, 448]];
  S.push({
    id: 'messy-data', title: 'Poor-quality data: clean it first', steps: 4,
    say: ['Real data has mistakes. Can you find the two problems in this table?', 'A missing value: remove the row, or fill the gap with a sensible value.', 'A strange value, an outlier. One bad house pulls the whole line down.', 'After cleaning, the line is right again. But ask first: is it a mistake, or a rare and real house?'],
    notes: 'You will spend a lot of your time with the data, not with the model. Look for outliers, look for missing values, and check that every feature has a form the model can use. Better data often gives you more than a better model. My slide said to discard outliers. Be careful with that. If the value is a mistake, fix it or remove it. If it is real, removing it hides something true. We will do all this with real data in the last lecture.',
    draw(s) {
      const T = [[1, 155], [2, 197], [3, 244], ['?', 330], [5, 356], [6, 407], [7, 45]], Y = (i) => 232 + i * 50;
      s.t('Rooms', 190, 172, 'm dim'); s.t('Price ($1000)', 380, 172, 'm dim'); s.g('<path class="s n sl" d="M110,190H490"/>');
      T.forEach(([r, p], i) => { const k = i === 3 ? { 0: {}, 3: { o: .25 } } : { 0: {} }; const put = (t, x, c, q = k) => s.g(`<text class="m bold ${c}">${t}</text>`, Object.fromEntries(Object.entries(q).map(([n, v]) => [n, { x, y: Y(i), ...v }]))); put(r, 190, r === '?' ? 'tb' : ''); if (i === 6) { put(45, 380, '', { 0: {}, 3: { o: 0 } }); put(448, 380, 'ta', { 3: {} }); } else put(p, 380, ''); });
      s.g('<ellipse class="s n sb" style="stroke-width:5" rx="38" ry="26"/>', { 1: { x: 190, y: Y(3) - 9 }, 3: { o: 0 } }); s.g('<ellipse class="s n sb" style="stroke-width:5" rx="50" ry="26"/>', { 2: { x: 380, y: Y(6) - 9 }, 3: { o: 0 } });
      const g = Plot.axes(s, { xs: [0, 9], ys: [0, 500], xt: [1, 2, 3, 4, 5, 6, 7], yt: [100, 200, 300, 400], xl: '', yl: 'Price', x: 640, y: 135, w: 560, h: 420 }), bad = [...HOMES.slice(0, 5), [7, 45]], line = g.line(), old = g.line('dash sl', { 2: {}, 3: { o: 0 } }); old.set(...Plot.fit(HOMES)); s.t('Rooms', 1200, 585, 'sm e dim');
      HOMES.forEach(([r, p], i) => s.g(Pic.house(i === 5 ? 'b' : ''), i === 5 ? { 0: { x: g.X(7), y: g.Y(45), k: .55 }, 3: { y: g.Y(448) } } : { 0: { x: g.X(r), y: g.Y(p), k: .55 } }));
      const cur = [...Plot.fit(bad)]; s.on((n, instant) => Plot.glide(s, cur, Plot.fit(n > 2 ? HOMES : bad), 1200, () => line.set(...cur), instant));
    },
  });

  S.push({
    id: 'useful-features', title: 'Relevant features: select, extract, collect', steps: 4,
    say: ['We want to predict a salary. Which of these features can help?', 'Feature selection: drop what has nothing to do with the question, such as the name.', 'Feature extraction: make a better feature from the ones we have.', 'And sometimes nothing we have is useful. Then we must go and collect new features.'],
    notes: 'The model can only learn from what we give it. The name of a person tells us nothing about the salary, so we remove it. Feature extraction means that we build something more useful from what we have. With images, for example, we can find the edges and give those to the model. Here the start date alone is hard to use, but the years of experience are clear. The third case is the expensive one, because we must go back and gather data again.',
    draw(s) {
      s.g(Pic.person('a'), { 0: { x: 980, y: 290, k: 2.6 } }); s.t('Salary?', 980, 450, 'lg m');
      const put = (t, y, c, keys) => s.g(`<text class="lg ${c}">${t}</text>`, keys);
      put('Name', 0, '', { 0: { x: 110, y: 200 }, 1: { o: .25 } }); s.g('<path class="s n sb" style="stroke-width:6" d="M-8,0H140"/>', { 1: { x: 110, y: 187 } });
      put('Favourite colour', 0, '', { 0: { x: 110, y: 280 }, 1: { o: .25 } }); s.g('<path class="s n sb" style="stroke-width:6" d="M-8,0H345"/>', { 1: { x: 110, y: 267 } }, { d: 250 });
      put('Job title', 0, '', { 0: { x: 110, y: 360 } });
      put('Start date', 0, '', { 0: { x: 110, y: 440 }, 2: { o: .35 } }); s.g('<path class="s n sa" style="stroke-width:5" d="M0,0H76m-14,-11l14,11l-14,11"/>', { 2: { x: 345, y: 426 } }); put('Years of work', 0, 'ta', { 2: { x: 450, y: 440 } });
      put('+ City', 0, 'tc', { 3: { x: 110, y: 530 } }); s.g('<text class="lg tc">+ Company size</text>', { 3: { x: 300, y: 530 } }, { d: 250 });
    },
  });
})();
