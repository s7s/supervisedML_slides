/* Welcome, the idea of KNN, and how to choose K. */
(() => {
  const S = (window.SCENES = []), { choice, range, free } = Plot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const col = (c, t) => `<span style="color:var(--${c})">${t}</span>`;
  /* Class 1 is a blue circle, class 0 is an orange square. The new point is a purple diamond. */
  const cell = (l, r = 14) => (l ? `<circle class="s a" r="${r}"/>` : `<rect class="s b" x="${-r + 1}" y="${-r + 1}" width="${2 * r - 2}" height="${2 * r - 2}"/>`);
  const NEW = '<path class="s c" style="stroke-width:5" d="M0,-24L22,0L0,24L-22,0Z"/>';
  const put = (e, x, y, o = 1) => { e.style.transition = 'opacity .5s'; e.style.transform = `translate(${x}px,${y}px)`; e.style.opacity = o; };
  /* Lines from the new point to its neighbours. show(q, ids, part) draws them up to a part between 0 and 1. */
  const web = (s, g, X) => { const e = s.g('<path class="s n sc" style="stroke-width:5"/>'), p = e.firstElementChild; return { e, show(q, ids, part = 1) { p.setAttribute('d', ids.map((i) => `M${g.X(q[0]).toFixed(1)},${g.Y(q[1]).toFixed(1)}l${((g.X(X[i][0]) - g.X(q[0])) * part).toFixed(1)},${((g.Y(X[i][1]) - g.Y(q[1])) * part).toFixed(1)}`).join('')); } }; };
  const lines = (s, rows, style = '') => { const box = s.html(`<div class="fill both math" style="${style}">${rows.map((t) => `<p><span>${t}</span></p>`).join('')}</div>`); s.on((n) => rows.forEach((_, i) => { box.children[i].style.opacity = n > i ? 1 : 0; })); };
  window.KN = { col, cell, NEW, put, web, lines, clamp };

  /* Two clean classes, with a minimum space between the points. */
  const CLOUD = (() => { const r = Deck.random(3), P = []; while (P.length < 54) { const x = .4 + r() * 9.2, y = .4 + r() * 5.3; if (P.every((p) => Math.hypot(p[0] - x, p[1] - y) > .62)) P.push([x, y, y > 3 + .8 * Math.sin(x * .9) ? 1 : 0]); } return P; })();
  const CX = CLOUD.map((p) => [p[0], p[1]]), CY = CLOUD.map((p) => p[2]), PLACE = { x: 80, y: 130, w: 720, h: 440, xs: [0, 10], ys: [0, 6.11] }, Q = [3.4, 3.4];
  const cloud = (s, g, r) => CLOUD.forEach(([x, y, l], i) => s.g(cell(l, r), { 0: { x: g.X(x), y: g.Y(y) } }, { d: i * 8 }));
  KN.CLOUD = CLOUD;
  /* The same points for a wide graph. The units are the same in both directions, so near on the picture is near for the model. */
  const WIDE = { x: 80, y: 130, w: 1000, h: 440, xs: [0, 10], ys: [0, 4.4] }, WX = CX.map(([x, y]) => [x, y * .72]); Object.assign(KN, { WIDE, WX });

  S.push({
    part: 'Welcome', intro: true, id: 'welcome', title: 'K-Nearest Neighbors', big: true, steps: 3,
    say: ['Lecture 8', 'A new point arrives. What is it?', 'Look at the nearest points and copy their answer. That is the whole model.'],
    notes: 'The name is long, but this is the simplest model of the course. We write it KNN. It is a naive model: there is no line, no weights and no tree. It works for classification and for regression. Today is a short lecture. We see how it works, how to choose K, and what is good and bad about it.',
    draw(s) {
      const near = [[565, 330, 1], [710, 320, 1], [600, 460, 1], [735, 425, 0], [650, 280, 1]], rest = [[240, 300, 0], [330, 430, 0], [210, 520, 0], [380, 560, 0], [420, 320, 1], [470, 520, 0], [860, 250, 1], [960, 360, 1], [890, 500, 0], [1050, 480, 0], [1090, 270, 1], [800, 570, 0], [1000, 580, 0], [500, 230, 1]];
      s.g('<circle class="s n sc dash" style="stroke-width:5" r="132"/>', { 2: { x: 650, y: 385 } }); near.forEach(([x, y]) => s.pen(`M650,385L${x},${y}`, 2, 'sc')); [...rest, ...near].forEach(([x, y, l], i) => s.g(cell(l, 19), { 0: { x, y } }, { d: i * 35 }));
      s.g(NEW, { 1: { x: 650, y: 385 }, 2: { o: 0 } }); s.g(cell(1, 26), { 2: { x: 650, y: 385 } });
    },
  });

  /* ---- The idea ---- */
  const PERSON = (c, k = 1) => `<g transform="scale(${k})"><circle class="s ${c}" cy="-34" r="20"/><path class="s ${c}" d="M-34,34Q-34,-8 0,-8Q34,-8 34,34Z"/></g>`;
  const PHOTO = '<circle class="s a" r="27"/><path class="s n sa" d="M-14,-8H-6L-3,-13H3L6,-8H14V11H-14Z"/><circle class="s n sa" r="5"/>', SHIRT = '<rect class="s b" x="-25" y="-25" width="50" height="50"/><path class="s n sb" d="M-6,-15L-14,-10L-10,-2L-7,-4V14H7V-4L10,-2L14,-10L6,-15Q0,-9 -6,-15Z"/>';
  S.push({
    part: 'Idea', icon: '<circle class="s n sc" style="stroke-width:4" r="38"/><path class="s c" d="M0,-12L11,0L0,12L-11,0Z"/><circle class="solid-a" cx="-20" cy="-18" r="8"/><circle class="solid-a" cx="22" cy="-12" r="8"/><rect class="solid-b" x="-2" y="16" width="15" height="15"/>', next: 'Today has six topics', lead: 'First: how can a model answer without learning anything?',
    id: 'ask-the-neighbours', title: 'KNN: ask the people who are like you', steps: 4,
    say: ['A new person opens the store. Which app do we recommend?', 'We find the five people who are most like this person.', 'Four of them use Snapchat, and one uses Shein.', 'So we recommend Snapchat. We followed the majority of the neighbours.'],
    notes: 'Think about how you choose a restaurant in a new city. You ask people who are like you. KNN does exactly this. Here “near” does not mean near on the street. It means that the features are similar, for example the age and the interests. We used the same three apps in the decision trees lecture, but there we asked questions. Here we ask nobody a question. We only compare people.',
    draw(s) {
      const P = [[250, 260, 1], [470, 200, 1], [820, 200, 1], [1030, 270, 0], [900, 440, 1]].map((p) => p), M = [640, 400];
      P.forEach(([x, y]) => { const dx = x - M[0], dy = y - M[1], l = Math.hypot(dx, dy), a = 80 / l, b = 1 - 72 / l; s.pen(`M${M[0] + dx * a},${M[1] + dy * a}L${M[0] + dx * b},${M[1] + dy * b}`, 1, 'sc'); });
      s.g(PERSON('c', 1.5), { 0: { x: M[0], y: M[1] } }); s.t('?', M[0], M[1] + 125, 'lg m tc', 0, 3); s.g(PHOTO, { 3: { x: M[0], y: M[1] + 110, k: 1.4 } });
      P.forEach(([x, y, l], i) => { s.g(PERSON('', 1), { 1: { x, y } }, { d: i * 90 }); s.g(l ? PHOTO : SHIRT, { 2: { x: x + (x < 640 ? -78 : 78), y } }, { d: i * 90 }); });
      s.t('4', 180, 530, 'xl ta', 2); s.t('1', 380, 530, 'xl tb', 2); s.g(PHOTO, { 2: { x: 282, y: 500 } }); s.g(SHIRT, { 2: { x: 470, y: 500 } });
    },
  });

  S.push({
    id: 'three-steps', title: 'KNN classifier: only three steps', steps: 5,
    say: ['Two features and two classes. This is the training data.', 'A new point. We know its features, but not its class.', 'Choose K, the number of neighbours. Here K is 5.', 'Find the five nearest points.', 'Take the vote: four circles and one square. The new point is a circle.'],
    notes: 'These are the three steps of the algorithm, and there is nothing more. First I choose the parameter K. Then I find the K nearest points to the new point. Then I take a vote between them, and the majority wins. Look at the nearest point of all: it is a square. With K equal to one the answer would be a square. With five neighbours the answer is a circle. So K changes the result, and we come back to this.',
    draw(s) {
      const g = Plot.axes(s, { ...PLACE, xl: 'feature 1', yl: 'feature 2' }); cloud(s, g); const ids = Knn.near(CX, Q, 5), w = web(s, g, CX), x = g.X(Q[0]), y = g.Y(Q[1]); ids.forEach((i) => s.g('<circle class="s n sc" style="stroke-width:5" r="22"/>', { 3: { x: g.X(CX[i][0]), y: g.Y(CX[i][1]) } })); s.g(NEW, { 1: { x, y }, 4: { o: 0 } }); s.g(cell(1, 24), { 4: { x, y } });
      const part = [0]; s.on((n, instant) => { w.e.style.transition = 'opacity .4s'; w.e.style.opacity = n > 2 ? 1 : 0; if (n === 3 && !instant) { part[0] = 0; Plot.glide(s, part, [1], 900, () => w.show(Q, ids, part[0]), instant); } else s.tween(1, () => w.show(Q, ids), true); });
      ['1. Choose K', '2. Find the nearest', '3. Take the vote'].forEach((t, i) => { s.t(t, 850, 220 + i * 130, 'lg', i + 2); }); s.t('K = 5', 893, 268, 'bold tc', 2); s.g(`${ids.map((_, i) => `<g transform="translate(${i * 48},0)">${cell(i < 4 ? 1 : 0, 16)}</g>`).join('')}`, { 4: { x: 908, y: 522 } });
    },
  });

  S.push({
    id: 'move-the-point', title: 'KNN classifier: move the new point', steps: 2, thumb: 0,
    say: ['Drag the diamond. The neighbours change, and the vote changes with them.', 'Choose another K and look at the same place again.'],
    notes: 'Let a student move the point. Deep inside one class all the neighbours agree. Near the border the vote is close, for example three against two. This is also the reason why scikit-learn can give you a probability from KNN: it is only the share of the votes. Leave the point near the border and change K.',
    draw(s) {
      const g = Plot.axes(s, { ...PLACE, xl: 'feature 1', yl: 'feature 2' }), w = web(s, g, CX); cloud(s, g); const e = s.g(`<circle r="46" fill="transparent"/>${NEW}`), res = s.g(''), A = s.g('<text class="lg ta"></text>', { 0: { x: 925, y: 225 } }).firstElementChild, B = s.g('<text class="lg tb"></text>', { 0: { x: 925, y: 300 } }).firstElementChild; s.g(cell(1, 20), { 0: { x: 875, y: 210 } }); s.g(cell(0, 20), { 0: { x: 875, y: 285 } });
      let k = 5; const q = [...Q], go = () => { const ids = Knn.near(CX, q, k), one = ids.filter((i) => CY[i]).length; w.show(q, ids); put(e, g.X(q[0]), g.Y(q[1])); A.textContent = `${one} of ${k}`; B.textContent = `${k - one} of ${k}`; put(res, 985, 420); res.innerHTML = `<g transform="translate(-85,-14)">${cell(one * 2 > k ? 1 : 0, 30)}</g><text class="lg" x="-30">${one * 2 > k ? 'a circle' : 'a square'}</text>`; };
      s.drag(e, (x, y) => { q[0] = clamp((x - PLACE.x) / 72, .2, 9.8); q[1] = clamp((PLACE.y + PLACE.h - y) / 72, .2, 5.9); go(); });
      const ctl = s.html('<p class="ctl" style="left:860px;top:490px;gap:36px"><button type="button">K = 1</button><button type="button">K = 5</button><button type="button">K = 15</button></p>'), mark = choice(ctl, (i) => { k = [1, 5, 15][i]; go(); }); s.on((n) => { ctl.style.visibility = n ? '' : 'hidden'; if (!n) k = 5; mark([1, 5, 15].indexOf(k)); go(); });
    },
  });

  S.push({
    id: 'measure-the-distance', title: 'KNN distance: what does “nearest” mean?', steps: 4,
    say: ['Two points with two features. How far are they from each other?', 'Subtract the features: 3 in one direction and 4 in the other.', 'Square them, add them, and take the root. The distance is 5.', 'With more features we add more squares. The idea stays the same.'],
    notes: 'You know this from school. It is the Pythagorean theorem. In the recording I said that we subtract the features and take the dot product. This is the same calculation: the difference, multiplied by itself, is the sum of the squares. This is the Euclidean distance, and it is the default in scikit-learn. The model needs this number between the new point and every point in the training data.',
    draw(s) {
      const g = Plot.axes(s, { x: 90, y: 130, w: 495, h: 440, xs: [0, 6.75], ys: [0, 6], xt: [1, 2, 3, 4, 5, 6], yt: [1, 2, 3, 4, 5] }), a = [g.X(2), g.Y(1)], b = [g.X(5), g.Y(5)];
      s.pen(`M${a}H${b[0]}`, 1, 'sb'); s.pen(`M${b[0]},${a[1]}V${b[1]}`, 1, 'sb'); s.t('3', (a[0] + b[0]) / 2, a[1] + 42, 'lg m tb', 1); s.t('4', b[0] + 20, (a[1] + b[1]) / 2 + 14, 'lg tb', 1); s.pen(`M${a}L${b}`, 2, 'sc').style.strokeWidth = 7; s.t('5', (a[0] + b[0]) / 2 - 42, (a[1] + b[1]) / 2 - 6, 'lg m tc', 2); s.g(NEW, { 0: { x: a[0], y: a[1] } }); s.g(cell(1, 18), { 0: { x: b[0], y: b[1] } });
      lines(s, [`5 − 2 = ${col('b', 3)}, &nbsp;5 − 1 = ${col('b', 4)}`, `√(3² + 4²) = ${col('c', 5)}`, `√(3² + 4² + ${col('a', '6²')} + ${col('a', '…')})`], 'left:680px;top:190px;width:560px');
    },
  });

  S.push({
    id: 'nothing-to-learn', title: 'KNN training: there is nothing to learn', steps: 4,
    say: ['What does a model keep after the training?', 'Linear regression keeps a few numbers: the weights and the bias.', 'A decision tree keeps its questions.', 'KNN keeps all the training data. Its training is only saving the points.'],
    notes: 'This is the special thing about KNN. In linear regression, after training I can delete the data, because everything I need is in the weights. In KNN I need the whole dataset every time I make a prediction. This is why people call it a lazy model. It does nothing in the training and leaves all the work for the prediction. We will see what this costs.',
    draw(s) {
      const X = [230, 640, 1050]; s.g(CLOUD.map(([x, y, l]) => `<g transform="translate(${(x - 5) * 60},${(3 - y) * 60})">${cell(l, 13)}</g>`).join(''), { 0: { x: 640, y: 330 }, 1: { o: 0 } }); ['linear regression', 'decision tree', 'KNN'].forEach((t, i) => s.t(t, X[i], 510, 'lg m', i + 1));
      s.g('<path class="s n sl" d="M-130,-110V100H130"/><path class="s n sa" style="stroke-width:7" d="M-115,70L115,-80"/>', { 1: { x: X[0], y: 270 } }); s.t('y = 2x + 1', X[0], 435, 'lg m ta', 1);
      s.g(`<path class="s n sl" style="stroke-width:5" d="M-12,-66L-72,-2M12,-66L72,-2M62,24L22,82M84,24L118,82"/><text class="lg m tc" y="-70">?</text><text class="lg m tc" x="74" y="22">?</text>${[[-80, 22, 1], [14, 104, 0], [124, 104, 1]].map(([x, y, l]) => `<g transform="translate(${x},${y})">${cell(l, 17)}</g>`).join('')}`, { 2: { x: X[1], y: 260 } }); s.t('two questions', X[1], 435, 'bold m tc', 2);
      s.g(CLOUD.map(([x, y, l]) => `<g transform="translate(${(x - 5) * 29},${(3 - y) * 38})">${cell(l, 8)}</g>`).join(''), { 3: { x: X[2], y: 265 } }); s.t('every point', X[2], 435, 'bold m tb', 3);
    },
  });

  /* ---- Choosing K ---- */
  const DATA = (() => { const r = Deck.random(6); return Array.from({ length: 560 }, () => { const x = r() * 10, y = r() * 10, l = y > 5 + 2.4 * Math.sin(x * .8) ? 1 : 0; return [x, y, r() < .12 ? 1 - l : l]; }); })(), FIT = DATA.slice(0, 160), CHECK = DATA.slice(160), FX = FIT.map((p) => [p[0], p[1]]), FY = FIT.map((p) => p[2]);
  const KS = [1, 3, 5, 9, 15, 25, 41, 61, 101, 159], BOX = { xs: [0, 10], ys: [0, 10] };
  /* The votes of the nearest 1, 2, 3... points, so every K is quick. */
  const table = (D) => D.map((p) => { let t = 0; return [p[2], Knn.near(FX, [p[0], p[1]]).map((i) => (t += FY[i]))]; }); let TAB = null; const score = (i, k) => { TAB = TAB || [table(FIT), table(CHECK)]; const T = TAB[i]; return T.filter(([l, v]) => (v[k - 1] * 2 > k ? 1 : 0) === l).length / T.length; };

  S.push({
    part: 'Choosing K', icon: '<path class="s n sc" style="stroke-width:11" d="M-17,-28V28M20,-28L-14,5M-4,-5L21,28"/>', next: 'Next: how to choose K', lead: 'The algorithm has one number that we choose ourselves.',
    id: 'the-boundary', title: 'KNN boundary: it is not a straight line', steps: 3,
    say: ['Take one place on the graph and ask its five neighbours.', 'Now ask at every place, and colour it with the answer.', 'The border follows the data. Nobody told the model to make a curve.'],
    notes: 'In my slide I wrote non-linear performance. The meaning is that the boundary is not a line. The model gives a different prediction in each place, because each place has different neighbours. In SVM we needed a kernel to get a curve, and in logistic regression we needed new features. Here we get it for free.',
    draw(s) {
      const g = Plot.axes(s, { ...WIDE, xl: 'feature 1', yl: 'feature 2' }), f = Knn.field(s, g, WX, CY, WIDE, { 1: {} }, 120); f.set(5); WX.forEach(([x, y], i) => s.g(cell(CY[i], 13), { 0: { x: g.X(x), y: g.Y(y) } }, { d: i * 8 })); const w = web(s, g, WX), q = [6.95, 2.05], v = Knn.classify(WX, CY, q, 5); w.show(q, Knn.near(WX, q, 5)); s.on((n) => { w.e.style.transition = 'opacity .5s'; w.e.style.opacity = n ? 0 : 1; }); s.g(cell(v, 24), { 0: { x: g.X(q[0]), y: g.Y(q[1]) }, 1: { o: 0 } });
      s.t(v ? 'circle' : 'square', 1100, 330, `lg ${v ? 'ta' : 'tb'}`, 0, 1);
    },
  });

  S.push({
    id: 'choose-k', title: 'Choosing K: small or large?', steps: 4,
    say: ['K = 1: every wrong point gets its own island. This is overfitting.', 'K = 15: the islands disappear, and the validation accuracy goes up.', 'K = 159: almost all points vote every time. This is underfitting.', 'Move K and look for the best validation accuracy.'],
    notes: 'The original lecture uses K equal to five without asking why. K is a hyperparameter, so we choose it with the validation data, the same as lambda or the depth of a tree. The direction can confuse students. In a tree, a larger depth means a more complex model. In KNN, a larger K means a simpler model. With K equal to one the training accuracy is always 100%, because the nearest point of a training point is itself. This data is simulated, with 160 training points and 400 validation points, and twelve percent of the labels are wrong.',
    draw(s) {
      const g = Plot.axes(s, { x: 80, y: 130, w: 640, h: 450, ...BOX }), f = Knn.field(s, g, FX, FY, BOX); FIT.forEach(([x, y, l]) => s.g(cell(l, 7), { 0: { x: g.X(x), y: g.Y(y) } })); const K = s.g('<text class="xl tc"></text>', { 0: { x: 790, y: 235 } }).firstElementChild, T = [['training', '', 335], ['validation', 'ta', 410]].map(([t, c, y]) => { s.t(t, 790, y, `lg ${c}`); return s.g(`<text class="lg e ${c}"></text>`, { 0: { x: 1200, y } }).firstElementChild; });
      const ctl = s.html(`<p class="ctl" style="left:790px;top:480px">${range('k', 'K', 0, KS.length - 1, 4, 1, 330)}</p>`), d = ctl.querySelector('input'); free(d); const go = () => { const k = KS[d.value]; f.set(k); K.textContent = `K = ${k}`; [0, 1].forEach((i) => { T[i].textContent = `${Math.round(score(i, k) * 100)}%`; }); d.setAttribute('aria-valuetext', k); }; d.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; d.value = [0, 4, 9, 2][n]; go(); });
    },
  });

  S.push({
    id: 'k-and-accuracy', title: 'Choosing K: let the validation data decide', steps: 3,
    say: ['Try many values of K. The training accuracy is always best at K = 1.', 'The validation accuracy starts low, goes up, and then goes down.', 'Take the K at the top. Here it is 15.'],
    notes: 'This is the same picture that we saw with the complexity of polynomials, but the axis goes the other way. On the left the model is complex, and on the right it is simple. Never choose K with the training accuracy, because it always says one. The best value depends on your data. Five is only the default in scikit-learn, not a rule. The steps on the axis are not equal, because the large values are far from each other.',
    draw(s) {
      const L = (k) => Math.log(k), g = Plot.axes(s, { x: 110, y: 130, w: 960, h: 420, xs: [-.15, L(170)], ys: [50, 104], yt: [60, 80, 100] }); KS.forEach((k) => s.t(k, g.X(L(k)), 584, 'sm m dim')); s.t('K', 1100, 584, 'bold dim'); const P = [0, 1].map((i) => KS.map((k) => [g.X(L(k)), g.Y(score(i, k) * 100)])), road = (p) => 'M' + p.map((q) => q.map((v) => v.toFixed(1)).join()).join('L');
      s.pen(road(P[0]), 0, 'sl').style.strokeWidth = 6; s.pen(road(P[1]), 1, 'sa').style.strokeWidth = 6; P[0].forEach(([x, y]) => s.g('<circle class="ink" r="8"/>', { 0: { x, y } })); P[1].forEach(([x, y]) => s.g('<circle class="solid-a" r="10"/>', { 1: { x, y } })); s.t('training accuracy, %', P[0][1][0] + 22, P[0][1][1] - 22, 'bold', 0); s.t('validation accuracy, %', P[1][0][0] + 25, P[1][0][1] + 62, 'bold ta', 1);
      const [x, y] = P[1][4]; s.g('<circle class="s n sc" style="stroke-width:6" r="24"/>', { 2: { x, y } }); s.pen(`M${x},${y + 24}V550`, 2, 'sc dash'); s.t('best K', x + 18, 520, 'lg tc', 2);
    },
  });

  /* The eight points of the course notebook. */
  const BOOK = [[1, 0, 0], [0, 2, 0], [1, 1, 0], [1, 2, 0], [1, 3, 1], [2, 2, 1], [3, 2, 1], [2, 3, 1]], BX = BOOK.map((p) => [p[0], p[1]]);
  S.push({
    id: 'avoid-a-tie', title: 'Choosing K: what if there is a tie?', steps: 4,
    say: ['The eight points of our notebook, and one new point.', 'K = 2: one circle and one square. Nobody wins.', 'K = 3: three points have the same distance, but only one place is left.', 'K = 5: three circles and two squares. Now the answer is clear.'],
    notes: 'With two classes, choose an odd K. Then the vote itself cannot end in a tie. But look at K equal to three. The two nearest points are one circle and one square. For the third place there are three points at exactly the same distance, 1.12. One is a square and two are circles. So the answer depends on which one the library takes first, and the scikit-learn documentation warns about this. This is rare with real numbers, but it happens in our notebook exercise, so tell the students not to worry if two people get different results.',
    draw(s) {
      const U = 122, g = Plot.axes(s, { x: 90, y: 140, w: U * 4, h: U * 3.5, xs: [-.4, 3.6], ys: [-.3, 3.2], xt: [0, 1, 2, 3], yt: [0, 1, 2, 3] }), q = [1.5, 2], x = g.X(1.5), y = g.Y(2), w = web(s, g, BX), T = s.g('<text class="xl tc"></text>', { 1: { x: 740, y: 240 } }).firstElementChild; [[.5, 1], [1.118, 2]].forEach(([r, at]) => s.g(`<circle class="s n sc dash" style="stroke-width:4" r="${r * U}"/>`, at === 1 ? { 1: { x, y }, 2: { o: .35 } } : { 2: { x, y } })); BOOK.forEach(([a, b, l], i) => s.g(cell(l, 18), { 0: { x: g.X(a), y: g.Y(b) } }, { d: i * 50 })); s.g(NEW, { 0: { x, y } });
      s.on((n) => { w.show(q, n < 1 ? [] : n < 2 ? [3, 5] : [3, 5, 2, 4, 7]); T.textContent = `K = ${[2, 2, 3, 5][n]}`; }); const row = (v, at, to) => s.g(v.map((l, i) => `<g transform="translate(${i * 62},0)">${l === null ? '<text class="lg m tc" y="15">?</text>' : cell(l, 21)}</g>`).join(''), { [at]: { x: 765, y: 335 }, [to]: { o: 0 } }); row([1, 0], 1, 2); row([1, 0, null], 2, 3); row([1, 1, 1, 0, 0], 3, 99); s.t('a tie', 740, 440, 'lg tb', 1, 2); s.t('it depends on the order', 740, 440, 'lg tb', 2, 3); s.t('a circle', 740, 440, 'lg ta', 3);
    },
  });
})();
