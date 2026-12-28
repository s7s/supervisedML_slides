/* Features with more answers, features with numbers, regions, and when to stop. */
(() => {
  const S = window.SCENES, { cell, grid, app, PEOPLE } = DT, { range, free, glide } = Plot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const BIRD = '<path class="s c" d="M-34,4Q-22,-30 10,-24Q18,-40 34,-32L48,-24L35,-19Q38,18 2,24Q-22,26 -34,4Z"/><circle class="ink" cx="28" cy="-25" r="3.500"/><path class="s n sc" d="M-14,0Q2,14 16,-4M-2,24V38M10,22V36"/>';

  S.push({
    part: 'Features', icon: '<path class="s n sl" style="stroke-width:5" d="M-40,14H40"/><circle class="solid-a" cx="-28" cy="14" r="9"/><circle class="solid-a" cx="-10" cy="14" r="9"/><rect class="solid-b" x="18" y="6" width="17" height="17"/><path class="s n" style="stroke-width:6" d="M5,-24V34"/>', lead: 'Until now every feature had two values. Real features have more.',
    id: 'one-hot', title: 'One-hot encoding: more than two answers', steps: 4,
    say: ['A feature with three values: dog, cat or bird.', 'This question has three answers. Our questions can have only yes or no.', 'So make one new feature for each animal. 1 means yes, and 0 means no.', 'Now we have three questions with yes or no, and the tree can choose between them.'],
    notes: 'Imagine that we predict the weight of an animal, and one feature is its type. We cannot ask which animal it is, because the answer must be yes or no. So we change the feature into three features. This is called one-hot encoding, because only one number in each row is one. Some libraries can split a category directly, but scikit-learn needs numbers, so we do this step before the tree.',
    draw(s) {
      const A = ['dog', 'cat', 'bird', 'dog', 'bird'], K = ['dog', 'cat', 'bird'], X = (j) => 620 + j * 210, Y = (i) => 265 + i * 68, art = { dog: `<g transform="scale(.55)">${Pic.dog}</g>`, cat: `<g transform="scale(.55)">${Pic.cat}</g>`, bird: `<g transform="scale(.6)">${BIRD}</g>` };
      s.t('Animal', 110, 185, 'lg dim'); A.forEach((a, i) => { s.g(art[a], { 0: { x: 140, y: Y(i) - 12 } }, { d: i * 60 }); s.t(a, 195, Y(i), 'lg'); }); s.t('Which animal?', X(1), 250, 'lg m', 1, 2); K.forEach((k, j) => { s.pen(`M${X(1) + (j - 1) * 45},275L${X(j)},375`, 1, 'sl', 2); s.t(k, X(j), 420, 'lg m tb', 1, 2); s.g(`<text class="lg m">${k}</text>`, { 2: { x: X(j), y: 185 }, 3: { o: 0 } }); s.g(`<text class="lg m tc">${k}?</text>`, { 3: { x: X(j), y: 185 } }); A.forEach((a, i) => s.t(a === k ? 1 : 0, X(j), Y(i), `lg m ${a === k ? 'ta' : 'dim'}`, 2)); });
    },
  });

  const AGE = PEOPLE.map((p) => [p[1]]), APP = PEOPLE.map((p) => p[2]), CUTS = Tree.tries(AGE, APP, 0, 'gini');
  S.push({
    id: 'where-to-cut', title: 'Continuous feature: where do we cut?', steps: 5,
    say: ['Now the age is a number again. Put the six people in order.', 'Between every two neighbours there is one possible question. That makes five questions.', 'Calculate the gain of each question.', 'The best one is “age ≤ 20”. It has a gain of 0.389.', 'Drag the cut. The gain changes only when it passes a person.'],
    notes: 'With a number I do not have only one question. I sort the data and put one question between every two points, normally in the middle. So the age gives five questions here, and the gender gives one more. All of them are in the same pool, and the gain decides. I do not cut on a point, I cut between the points. Because the cuts follow the training data so closely, a tree overfits easily. In the ensemble lecture we meet extra trees, which choose the cut more randomly.',
    draw(s) {
      const X = (v) => 90 + (v - 10) * 41, y = 330; s.g(`<path class="s n sl" d="M60,${y}H1200"/><text class="sm e dim" x="1200" y="${y - 16}">age</text>`); PEOPLE.forEach(([, a, l], i) => { s.g(app(l, .72), { 0: { x: X(a), y } }, { d: i * 60 }); s.t(a, X(a), y + 52, 'sm m'); });
      CUTS.forEach(({ t, gain }, i) => { s.g('<path class="s n sc dash" style="stroke-width:4" d="M0,-92V26"/>', { 1: { x: X(t), y }, 3: { o: i === 2 ? 1 : .25 }, 4: { o: 0 } }, { d: i * 80 }); s.t(+t.toFixed(1), X(t), y - 106, 'bold m tc', 1, 4); s.g(`<path class="s n ${i === 2 ? 'sa' : 'sl'}" style="stroke-width:34;stroke-linecap:butt" d="M0,0V${-gain * 300}"/><text class="sm m bold" y="${-gain * 300 - 10}">${gain.toFixed(2)}</text>`, { 2: { x: X(t), y: 575 }, 4: { o: 0 } }, { d: i * 80 }); }); s.t('gain', 60, 440, 'bold dim', 2, 4);
      const cut = s.g(`<rect x="-30" y="-110" width="60" height="160" fill="transparent"/><path class="s n sc" style="stroke-width:7" d="M0,-92V30"/>`, { 4: {} }), T = s.g('<text class="lg m tc"></text>', { 4: {} }).firstElementChild, G = s.g('<text class="xl ta"></text>', { 4: { x: 60, y: 540 } }).firstElementChild, cur = [20], place = () => { const t = cur[0], l = APP.filter((_, i) => AGE[i][0] <= t), r = APP.filter((_, i) => AGE[i][0] > t); [[cut, 0, y], [T.parentNode, 0, y - 110]].forEach(([e, d, b]) => { e.style.transition = 'opacity .4s'; e.style.transform = `translate(${X(t) + d}px,${b}px)`; }); T.textContent = `age ≤ ${t.toFixed(1)}`; G.textContent = `gain ${Tree.gain(APP, l, r).toFixed(3)}`; };
      s.drag(cut, (x) => { if (s.step < 4) return; cur[0] = clamp((x - 90) / 41 + 10, 11, 36); place(); }); s.on((n) => { cut.classList.toggle('grab', n === 4); cur[0] = 20; place(); });
    },
  });

  /* The twelve emails of the original example: how often "sale" and "lottery" appear, and the label (1 = spam). */
  const MAIL = [[1, 3, 0], [2, 6, 0], [3, 2, 0], [4, 7, 0], [7, 1, 0], [9, 2, 0], [1, 9, 1], [3, 10, 1], [6, 5, 1], [7, 8, 1], [8, 4, 1], [9, 6, 1]];
  S.push({
    id: 'spam-tree', title: 'Spam example: every question is a line', tight: true, steps: 5,
    say: ['Twelve emails. We count the words “sale” and “lottery”. Blue circles are spam.', 'The best first question is “lottery ≤ 3.5”. Everything below the line is ham.', 'Above the line, ask “sale ≤ 5”. Everything on the right is spam.', 'One more question for the last four emails: “lottery ≤ 8”.', 'Each question is one straight line, but together the boundary is not straight.'],
    notes: 'Both features are numbers, so we try every cut on both of them. Look at what a question means in the picture. A question about the lottery is a horizontal line, and a question about the sale is a vertical line. Each line splits only its own region and not the whole space. So with two or three simple questions we get a nonlinear model. In my old slides the table and the graph did not match: the names of the two columns were exchanged, and one email was written differently. Here I use the graph.',
    draw(s) {
      const g = Plot.axes(s, { x: 110, y: 130, w: 530, h: 420, xs: [0, 10.5], ys: [0, 10.8], xt: [2, 4, 6, 8, 10], yt: [2, 4, 6, 8, 10], xl: '', yl: '' }); s.t('sale', 370, 614, 'bold m'); s.g('<text class="m bold" transform="rotate(-90)">lottery</text>', { 0: { x: 52, y: 340 } }); const R = (x0, x1, y0, y1, c, at) => { const e = s.g(`<rect class="f${c}" style="opacity:.6" x="${g.X(x0)}" y="${g.Y(y1)}" width="${g.X(x1) - g.X(x0)}" height="${g.Y(y0) - g.Y(y1)}"/>`, { [at]: {} }); e.parentNode.prepend(e); };
      R(0, 10.5, 0, 3.5, 'b', 1); R(5, 10.5, 3.5, 10.8, 'a', 2); R(0, 5, 3.5, 8, 'b', 3); R(0, 5, 8, 10.8, 'a', 3); s.pen(`M${g.X(0)},${g.Y(3.5)}H${g.X(10.5)}`, 1).style.strokeWidth = 6; s.pen(`M${g.X(5)},${g.Y(3.5)}V${g.Y(10.8)}`, 2).style.strokeWidth = 6; s.pen(`M${g.X(5)},${g.Y(8)}H${g.X(0)}`, 3).style.strokeWidth = 6; MAIL.forEach(([x, y, l], i) => s.g(cell(l, 14), { 0: { x: g.X(x), y: g.Y(y) } }, { d: i * 40 }));
      Tree.draw(s, { a: { x: 930, y: 180, t: 'lottery ≤ 3.5?', kids: ['b', 'c'], at: 1 }, b: { x: 780, y: 315, t: 'ham', c: 'tb', at: 1 }, c: { x: 1060, y: 315, t: 'sale ≤ 5?', kids: ['d', 'e'], at: 2 }, d: { x: 930, y: 450, t: 'lottery ≤ 8?', kids: ['f', 'g'], at: 3 }, e: { x: 1190, y: 450, t: 'spam', c: 'ta', at: 2 }, f: { x: 800, y: 575, t: 'ham', c: 'tb', at: 3 }, g: { x: 1050, y: 575, t: 'spam', c: 'ta', at: 3 } });
    },
  });

  S.push({
    id: 'when-to-stop', title: 'Stopping: when do we stop asking?', steps: 4,
    say: ['A tree can ask until every leaf is clean. Then it learns the data by heart.', 'Stop when the best gain is too small.', 'Stop when a group would become too small.', 'Stop when the tree has enough levels. All three limits are hyperparameters.'],
    notes: 'We split and split, but when do we stop? The first rule is about the gain. If my limit is seven and the best split gives only five, I do not split. The second rule is about the size. If a leaf must have at least three points, and a split makes a group of two, I do not split. The third rule is the number of levels. You choose these numbers with the validation data, the same as every hyperparameter. The names under the pictures are the names in scikit-learn.',
    draw(s) {
      const X = [230, 640, 1050], T = ['smallest gain', 'smallest leaf', 'deepest level'], P = ['min_impurity_decrease', 'min_samples_leaf', 'max_depth']; T.forEach((t, i) => { s.t(t, X[i], 480, 'lg m', i + 1); s.t(P[i], X[i], 530, 'sm m dim', i + 1); }); const deep = []; for (let l = 0; l < 5; l++) for (let i = 0; i < 2 ** l; i++) deep.push([640 + (i + .5 - 2 ** l / 2) * 960 / 2 ** l, 170 + l * 95, l]); s.g(deep.slice(1).map(([x, y], i) => `<path class="s n sl" style="stroke-width:4" d="M${deep[i >> 1][0]},${deep[i >> 1][1]}L${x},${y}"/>`).join('') + deep.map(([x, y, l], i) => `<g transform="translate(${x},${y})">${l < 4 ? '<circle class="ink" r="9"/>' : cell(i % 2, 14)}</g>`).join(''), { 0: {}, 1: { o: 0 } }); const e = (x, y, x2, y2, at, c = 'sl', style = '') => s.g(`<path class="s n ${c}" style="stroke-width:5;${style}" d="M${x},${y}L${x2},${y2}"/>`, { [at]: {} }), dot = (l, x, y, at, r = 13) => s.g(cell(l, r), { [at]: { x, y } }), no = (x, y, at) => s.g('<path class="s n sb" style="stroke-width:8" d="M-20,-20L20,20M20,-20L-20,20"/>', { [at]: { x, y } });
      grid(6, 230, 190, 3, 34).forEach((p, i) => dot(i % 2, p.x, p.y, 1)); e(205, 235, 150, 300, 1, 'sl', 'stroke-dasharray:3 12'); e(255, 235, 310, 300, 1, 'sl', 'stroke-dasharray:3 12'); s.t('gain 0.01', 230, 380, 'bold m tb', 1); no(230, 300, 1);
      grid(6, 640, 190, 3, 34).forEach((p, i) => dot(i === 4 ? 1 : 0, p.x, p.y, 2)); e(615, 235, 560, 300, 2, 'sl', 'stroke-dasharray:3 12'); e(665, 235, 720, 300, 2, 'sl', 'stroke-dasharray:3 12'); dot(1, 730, 330, 2); s.t('only 1 point', 640, 395, 'bold m tb', 2); no(640, 300, 2);
      const L = [[[1050, 165]], [[960, 235], [1140, 235]], [[915, 305], [1005, 305], [1095, 305], [1185, 305]]]; L.slice(1).forEach((r, i) => r.forEach(([x, y], j) => e(L[i][j >> 1][0], L[i][j >> 1][1], x, y, 3))); L.flat().forEach(([x, y]) => s.g('<circle class="solid-a" r="13"/>', { 3: { x, y } })); e(890, 350, 1210, 350, 3, 'sb', 'stroke-width:7'); s.t('no deeper', 1050, 395, 'bold m tb', 3);
    },
  });

  const DATA = (() => { const r = Deck.random(47); return Array.from({ length: 1000 }, () => { const x = r() * 10, y = r() * 10, l = y > 5 + 2.6 * Math.sin(x * .75) ? 1 : 0; return [x, y, r() < .14 ? 1 - l : l]; }); })(), FIT = DATA.slice(0, 200), CHECK = DATA.slice(200), rows = (d) => d.map((p) => [p[0], p[1]]), right = (t, d) => d.filter((p) => Tree.predict(t, p) === p[2]).length / d.length;
  S.push({
    id: 'deep-trees-overfit', title: 'Stopping: a deep tree learns the noise', steps: 4,
    say: ['One question: too simple. This is underfitting.', 'Three levels: the shape of the data appears.', 'No limit: 100% on the training data, but the validation accuracy goes down.', 'Choose the depth and the smallest leaf yourself.'],
    notes: 'This tree is really trained in the page, with 200 training points. Another 800 points are only for validation. Fourteen percent of the labels are wrong, like noise in real data. Without a limit the tree makes a small region for each wrong point. It is perfect on the training data, and worse on new data. This is the biggest weakness of a single tree. A small change in the data can also change the whole tree. In the ensemble lecture we use many trees together to reduce this problem.',
    draw(s) {
      const g = Plot.axes(s, { x: 80, y: 130, w: 640, h: 450, xs: [0, 10], ys: [0, 10] }), box = s.g(''), P = FIT.map(([x, y, l]) => s.g(cell(l, 7), { 0: { x: g.X(x), y: g.Y(y) } })); void P; box.parentNode.prepend(box); const T = [['training', '', 235], ['validation', 'ta', 345]].map(([t, c, y]) => { s.t(t, 790, y, `lg ${c}`); return s.g(`<text class="lg e ${c}"></text>`, { 0: { x: 1200, y } }).firstElementChild; }), L = s.g('<text class="bold dim"></text>', { 0: { x: 790, y: 415 } }).firstElementChild;
      const ctl = s.html(`<p class="ctl" style="left:790px;top:460px;flex-direction:column;align-items:flex-start;gap:14px">${range('d', 'Depth', 1, 14, 3, 1, 250)}${range('l', 'Smallest leaf', 1, 40, 1, 1, 190)}</p>`), [d, l] = ctl.querySelectorAll('input'); [d, l].forEach(free);
      const go = () => { const t = Tree.grow(rows(FIT), FIT.map((p) => p[2]), { depth: +d.value, leaf: +l.value }), n = Tree.leaves(t); box.innerHTML = Tree.boxes(t, [[0, 10], [0, 10]]).map(({ b: [[a, c], [e, f]], value }) => `<rect class="${value ? 'fa' : 'fb'}" x="${g.X(a)}" y="${g.Y(f)}" width="${g.X(c) - g.X(a)}" height="${g.Y(e) - g.Y(f)}"/>`).join(''); [FIT, CHECK].forEach((q, i) => { T[i].textContent = `${Math.round(right(t, q) * 100)}%`; }); L.textContent = `${n} leaves`; }; [d, l].forEach((e) => e.addEventListener('input', go));
      s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; d.value = [1, 3, 14, 3][n]; l.value = 1; go(); });
    },
  });

  S.push({
    id: 'no-scaling', title: 'Feature scaling: a tree does not need it', steps: 3,
    say: ['Salaries in dollars, and the best question of a tree.', 'Divide the salaries by 100,000. All the points move closer.', 'The order is the same, so the cut separates the same people. The tree does not change.'],
    notes: 'This is a good question that students ask me. In linear models with regularization and in SVM we scaled the features first. A tree does not need this. It looks at one feature at a time, and it only asks if a value is smaller or larger than the cut. If I make the axis smaller, the cut moves together with the points. There is no distance and no weight in a tree, so the unit is not important.',
    draw(s) {
      const V = [[18, 0], [24, 0], [31, 0], [38, 0], [46, 0], [58, 1], [65, 1], [77, 1], [86, 1], [95, 1]], y = 360, axis = s.g('<path class="s n sl"/>').firstElementChild, E = V.map(([, l]) => s.g(cell(l, 19))), cut = s.g('<path class="s n sc" style="stroke-width:7" d="M0,-110V40"/>'), name = s.g('<text class="lg m tc"></text>').firstElementChild, tick = [0, 50, 100].map(() => s.g('<text class="bold m dim"></text>').firstElementChild), cur = [10.8];
      const place = () => { const k = cur[0], X = (v) => 80 + v * k, move = (e, x, b) => { e.style.transition = 'none'; e.style.transform = `translate(${x}px,${b}px)`; }; axis.setAttribute('d', `M80,${y}H${X(100)}`); E.forEach((e, i) => move(e, X(V[i][0]), y)); move(cut, X(52), y); move(name.parentNode, X(52), y - 135); tick.forEach((e, i) => { move(e.parentNode, X(i * 50), y + 75); e.textContent = s.step ? i * .5 : ['0', '50,000', '100,000'][i]; }); name.textContent = `salary ≤ ${s.step ? '0.52' : '52,000'}?`; };
      s.on((n, instant) => glide(s, cur, [n ? 5.4 : 10.8], 1600, place, instant)); s.t('5 squares', 760, 340, 'lg tb', 2); s.t('5 circles', 760, 405, 'lg ta', 2);
    },
  });
})();
