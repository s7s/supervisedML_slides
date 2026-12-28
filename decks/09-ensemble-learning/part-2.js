/* Bagging, pasting, random forest and extra-trees. */
(() => {
  const S = window.SCENES, { cell, at, word, MODEL } = EN, { choice, range, free } = Plot;

  S.push({
    part: 'Bagging', icon: `${at(-26, 0, MODEL.tree, .55)}${at(26, 0, MODEL.tree, .55)}${at(0, -14, MODEL.tree, .55)}`, lead: 'Different models are one way. Now the same model, with different data.',
    id: 'different-samples', title: 'Bagging: the same model, different samples', steps: 4,
    say: ['One dataset. If we train the same model three times, we get the same model.', 'So each model gets its own random sample of the data.', 'The three trees see different points, so they are different.', 'For a new point, the trees vote. For numbers, we take the average.'],
    notes: 'In voting, the models were different and the data was the same. In bagging it is the opposite. All the models have the same type and the same hyperparameters, but each one is trained on a different sample. The model is usually a decision tree, because a tree changes a lot when the data changes. The models do not wait for each other, so the computer can train them at the same time.',
    draw(s) {
      const r = Deck.random(4), P = Array.from({ length: 12 }, (_, i) => [(i % 6 - 2.5) * 46, (i < 6 ? -23 : 23), [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0][i]]), X = [250, 640, 1030]; P.forEach(([x, y, l], i) => s.g(cell(l, 15), { 0: { x: 640 + x, y: 175 + y } }, { d: i * 25 }));
      X.forEach((x, k) => { s.pen(`M${640 + (x - 640) * .35},235L${x},285`, 1, 'sl'); const pick = Array.from({ length: 12 }, () => Math.floor(r() * 12)); pick.forEach((j, i) => s.g(cell(P[j][2], 11), { 1: { x: x + (i % 6 - 2.5) * 32, y: 312 + (i < 6 ? 0 : 32) } }, { d: k * 90 + i * 25 })); s.g(MODEL.tree, { 2: { x, y: 420, k: 1.2 } }, { d: k * 90 }); s.g(cell([1, 1, 0][k], 20), { 3: { x, y: 512 } }, { d: k * 120 }); if (k !== 1) s.pen(`M${x + (640 - x) * .1},517L${640 + (x - 640) * .16},572`, 3, 'sl'); }); s.g(cell(1, 30), { 3: { x: 640, y: 584 } }, { d: 500 });
    },
  });

  S.push({
    id: 'bagging-or-pasting', title: 'Bagging or pasting: put the ball back?', steps: 4,
    say: ['Six balls are our training points. We take a sample from the bag.', 'Bagging: put each ball back before the next one. A ball can come again.', 'Pasting: do not put it back. Inside one sample, every ball is different.', 'Draw new samples. Two models can still share a ball, in both ways.'],
    notes: 'Bagging is a short name for bootstrap aggregating. Bootstrap means sampling with replacement. In the BaggingClassifier of scikit-learn it is the parameter bootstrap: true for bagging, and false for pasting. The parameter max_samples is the size of each sample, as a number or as a share of the data. I correct one thing from the recording: I said that in pasting a point can be in only one sample. That is not right. The rule is inside one sample only, and every model draws again from the full data. In pasting the sample must be smaller than the data, or all the samples would be the same.',
    draw(s) {
      const ball = (n, r = 25) => `<circle class="s c" r="${r}"/><text class="m bold" y="11">${n}</text>`; [1, 2, 3, 4, 5, 6].forEach((n, i) => s.g(ball(n), { 0: { x: 465 + i * 70, y: 170 } })); const rows = [0, 1, 2].map((k) => { s.t(`model ${k + 1}`, 60, 305 + k * 90, 'lg', 1); return s.g('', { 1: { x: 330, y: 290 + k * 90 } }); }); s.t('training data', 60, 185, 'lg'); const name = word(s, 860, 305, 'lg tc', { 1: {} }), note = [0, 1].map((i) => word(s, 860, 360 + i * 40, 'bold', { 1: {} }));
      const ctl = s.html('<p class="ctl" style="left:850px;top:450px;gap:24px"><button type="button">Bagging</button><button type="button">Pasting</button><button type="button" data-again>Draw again</button></p>'), [a, b, again] = ctl.querySelectorAll('button'); let mode = 0, seed = 3;
      const go = () => { const r = Deck.random(seed); rows.forEach((e) => { const bag = [1, 2, 3, 4, 5, 6], got = mode ? Array.from({ length: 4 }, () => bag.splice(Math.floor(r() * bag.length), 1)[0]) : Array.from({ length: 6 }, () => 1 + Math.floor(r() * 6)); e.innerHTML = got.map((n, i) => at(i * 70, 0, got.filter((v) => v === n).length > 1 ? `${ball(n)}<circle class="s n sb" style="stroke-width:6" r="29"/>` : ball(n))).join(''); }); name.textContent = mode ? 'pasting' : 'bagging'; [['orange ring:', 'the same ball again'], ['no ball twice', 'in one sample']][mode].forEach((t, i) => { note[i].textContent = t; }); a.setAttribute('aria-pressed', !mode); b.setAttribute('aria-pressed', !!mode); };
      a.addEventListener('click', () => { mode = 0; go(); }); b.addEventListener('click', () => { mode = 1; go(); }); again.addEventListener('click', () => { seed++; go(); }); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; mode = n === 2 ? 1 : 0; seed = 3; go(); });
    },
  });

  /* The spam emails of the last lecture, then two new ones that do not follow the pattern. */
  const MAIL = [[1, 3, 0], [2, 6, 0], [3, 2, 0], [4, 7, 0], [7, 1, 0], [9, 2, 0], [1, 9, 1], [3, 10, 1], [6, 5, 1], [7, 8, 1], [8, 4, 1], [9, 6, 1]], ODD = [[2, 2, 1], [8, 5, 0]], ALL = [...MAIL, ...ODD], MB = { xs: [0, 10.5], ys: [0, 10.8] }, row = (d) => d.map((p) => [p[0], p[1]]), lab = (d) => d.map((p) => p[2]);
  S.push({
    id: 'two-strange-emails', title: 'Random forest: why is one tree not enough?', steps: 4,
    say: ['The spam emails from the last lecture, and the regions of the tree.', 'Two new emails arrive. They do not follow the pattern.', 'One tree makes a small island for each of them. This is overfitting.', '300 trees, each with six random emails. The strange emails lose the vote.'],
    notes: 'In the decision trees lecture many of you said that a tree overfits, and you were right. Here is the proof. With only two outliers, the tree adds two islands. In a forest, each tree sees a random sample, here six of the fourteen emails. An outlier is one point, so it is missing from most of the samples. A region with many points is in almost all the samples, so it always has a majority. If every tree gets a sample as large as the full data, which is the default, an outlier is in about 63% of the samples, and small islands can stay.',
    draw(s) {
      const g = Plot.axes(s, { x: 110, y: 130, w: 640, h: 430, ...MB, xt: [2, 4, 6, 8, 10], yt: [2, 4, 6, 8, 10], xl: 'lottery', yl: 'sale' }), f = Ens.paint(s, g, MB, undefined, 105, 72); MAIL.forEach(([x, y, l]) => s.g(cell(l, 13), { 0: { x: g.X(x), y: g.Y(y) } })); ODD.forEach(([x, y, l]) => { s.g(cell(l, 13), { 1: { x: g.X(x), y: g.Y(y) } }); s.g('<circle class="s n sc" style="stroke-width:6" r="27"/>', { 1: { x: g.X(x), y: g.Y(y) } }); });
      const N = word(s, 810, 260, 'xl tc'), M = word(s, 810, 315, 'lg'); s.t('2 new emails', 810, 410, 'lg tc', 1); let V = null; const clean = Ens.tree(row(MAIL), lab(MAIL)), one = Ens.tree(row(ALL), lab(ALL));
      s.on((n) => { if (n === 3) { V = V || (() => { const F = Ens.forest(row(ALL), lab(ALL), { trees: 300, size: 6, m: 1, seed: 2 }); return f.cells.map((c) => F.filter((t) => Ens.ask(t, c) > .5).length > 150); })(); f.set((i) => V[i]); } else f.set((i) => Ens.ask(n === 2 ? one : clean, f.cells[i]) > .5); N.textContent = n === 3 ? '300' : '1'; M.textContent = n === 3 ? 'trees vote' : 'tree'; });
    },
  });

  /* The three groups of six emails from the notebook, with one question for each. */
  const BOOK = [[7, 8, 1], [3, 2, 0], [8, 4, 1], [2, 6, 0], [6, 5, 1], [9, 6, 1], [8, 5, 0], [7, 1, 0], [1, 9, 1], [4, 7, 0], [1, 3, 0], [3, 10, 1], [2, 2, 1], [9, 3, 0], [5, 3, 0], [10, 1, 0], [5, 9, 1], [10, 8, 1]], STUMP = [0, 1, 2].map((k) => { const d = BOOK.slice(k * 6, k * 6 + 6); return Ens.tree(row(d), lab(d), { depth: 1 }); });
  S.push({
    id: 'three-trees-vote', title: 'Random forest: three small trees vote', steps: 5,
    say: ['Three samples of six emails. Each one has different points.', 'Train one small tree on each sample. Here each tree has one question.', 'Put the three trees on top of each other, and vote in every place.', 'Where two or three trees say spam, the forest says spam.', 'Three straight lines together make a boundary with corners.'],
    notes: 'This is the example from the notebook, where we build a forest by hand. We split the eighteen emails in three groups and train one tree with a depth of one on each group. One tree has a vertical line, and the other two have horizontal lines at different heights. Take any place on the last graph and ask the three trees. If two of them say spam, the answer is spam. In a real forest the samples are random and the trees are deeper, and there are usually one hundred trees or more.',
    draw(s) {
      const B = { ...MB }, small = [0, 1, 2].map((k) => { const x = 90 + k * 390, g = Plot.axes(s, { x, y: 130, w: 320, h: 170, ...B }), p = Ens.paint(s, g, B, { 1: {} }, 50, 40); p.set((i) => Ens.ask(STUMP[k], p.cells[i]) > .5); BOOK.slice(k * 6, k * 6 + 6).forEach(([a, b, l]) => s.g(cell(l, 9), { 0: { x: g.X(a), y: g.Y(b) } })); s.t(`tree ${k + 1}`, x + 160, 340, 'bold m', 1); s.pen(`M${x + 160},355L${640 + (k - 1) * 90},385`, 2, 'sl'); return g; }); void small;
      const g = Plot.axes(s, { x: 440, y: 395, w: 400, h: 205, ...B, keys: { 2: {} } }), p = Ens.paint(s, g, B, { 2: {} }, 84, 60); p.set((i) => STUMP.filter((t) => Ens.ask(t, p.cells[i]) > .5).length > 1); BOOK.forEach(([a, b, l], i) => s.g(cell(l, 9), { 4: { x: g.X(a), y: g.Y(b) } }, { d: i * 20 })); s.t('spam: 2 votes', 890, 450, 'bold ta', 3); s.t('or more', 890, 488, 'bold ta', 3); s.t('the forest', 400, 510, 'lg e', 2);
    },
  });

  S.push({
    id: 'random-columns', title: 'Random forest: random columns too', steps: 4,
    say: ['Our app data has three columns. A normal tree tries all of them at every question.', 'Then the best column is first in almost every tree, and the trees are too similar.', 'In a random forest, each question can use only a few random columns.', 'So the trees become more different, and the vote becomes more useful.'],
    notes: 'This is why the name has the word random. The rows are random, as in bagging, and the columns are random too. In the recording I said that each tree gets its own columns, for example age and location only. That is a similar method, and it is called random subspaces. In the random forest of scikit-learn the choice is made again at every question. For classification the default is the square root of the number of columns.',
    draw(s) {
      const C = ['age', 'gender', 'location'], K = ['a', 'b', 'c'], tag = (i, on, x, y, st) => s.g(`<text class="bold m ${on ? 't' + K[i] : 'dim'}" style="${on ? '' : 'opacity:.35;text-decoration:line-through'}">${C[i]}</text>`, { [st]: { x, y } });
      C.forEach((c, i) => { s.g(`<text class="lg m t${K[i]}">${c}</text>`, { 0: { x: 380 + i * 260, y: 185 } }); [['15', 'F', 'Cairo'], ['25', 'M', 'Giza'], ['32', 'F', 'Aswan'], ['14', 'M', 'Cairo']].forEach((r, j) => s.t(r[i], 380 + i * 260, 270 + j * 75, 'lg m', 0, 1)); }); [[250, [[1, 2], [0, 1], [0, 2]], ['gender?', 'age?', 'location?']], [640, [[0, 2], [1, 2], [0, 1]], ['age?', 'location?', 'gender?']], [1030, [[0, 1], [0, 2], [1, 2]], ['age?', 'age?', 'gender?']]].forEach(([x, sets, q], t) => {
        const P = [[x, 310], [x - 95, 485], [x + 95, 485]]; P.slice(1).forEach(([a, b]) => { s.pen(`M${x + (a - x) * .2},${330}L${a},${b - 44}`, 1, 'sl'); }); P.forEach(([a, b], i) => { s.t(['age?', 'gender?', 'location?'][i], a, b, 'bold m', 1, 2); s.t(q[i], a, b, 'bold m', 3); }); P.forEach(([a, b], i) => { [0, 1, 2].forEach((c) => { s.g(`<circle class="${sets[i].includes(c) ? 'solid-' + (c === 2 ? 'a' : K[c]) : 'none'}" ${c === 2 && sets[i].includes(c) ? 'style="fill:var(--c)"' : ''} r="9"/>${sets[i].includes(c) ? '' : '<circle class="s n sl" style="stroke-width:3" r="8"/>'}`, { 2: { x: a + (c - 1) * 30, y: b + 32 } }, { d: t * 80 }); }); }); s.t(`tree ${t + 1}`, x, 585, 'bold m dim', 1); }); void tag;
    },
  });

  const DATA = (() => { const r = Deck.random(47); return Array.from({ length: 1000 }, () => { const x = r() * 10, y = r() * 10, l = y > 5 + 2.6 * Math.sin(x * .75) ? 1 : 0; return [x, y, r() < .14 ? 1 - l : l]; }); })(), FIT = DATA.slice(0, 200), CHECK = DATA.slice(200), BOX = { xs: [0, 10], ys: [0, 10] };
  /* A demo of a group: the regions, the accuracies and a slider for the number of learners. Used for the forest and for AdaBoost. */
  EN.demo = (s, { fit, check, list, of, wins, steps, label, unit }) => {
    const g = Plot.axes(s, { x: 80, y: 130, w: 640, h: 450, ...BOX }), f = Ens.paint(s, g, BOX, undefined, 100, 70); fit.forEach(([x, y, l]) => s.g(cell(l, 7), { 0: { x: g.X(x), y: g.Y(y) } })); let V = null; const N = word(s, 790, 225, 'xl tc'), U = word(s, 790, 275, 'lg'), T = [['training', '', 365], ['validation', 'ta', 435]].map(([t, c, y]) => { s.t(t, 790, y, `lg ${c}`); return word(s, 1200, y, `lg e ${c}`); });
    const ctl = s.html(`<p class="ctl" style="left:790px;top:490px">${range('k', label, 1, 100, 1, 1, 300)}</p>`), d = ctl.querySelector('input'); free(d);
    const go = () => { V = V || (() => { const L = list(); return [f.cells, row(fit), row(check)].map((R) => Ens.sums(L, R, of)); })(); const k = +d.value; f.set((i) => wins(V[0][i][k - 1], k)); N.textContent = k; U.textContent = unit(k); [fit, check].forEach((D, j) => { T[j].textContent = `${Math.round(D.filter((p, i) => (wins(V[j + 1][i][k - 1], k) ? 1 : 0) === p[2]).length / D.length * 100)}%`; }); }; d.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === steps.length - 1 ? '' : 'hidden'; d.value = steps[n]; go(); });
  };
  S.push({
    id: 'grow-a-forest', title: 'Random forest: more trees, a calmer boundary', steps: 4,
    say: ['One deep tree. It follows its own sample, with all the noise.', 'Ten trees vote. The islands start to disappear.', 'One hundred trees: the validation accuracy is much better than with one tree.', 'Move the number of trees. More trees do not bring the overfitting back.'],
    notes: 'This is the same data as in the overfitting slide of the last lecture, and the forest is really trained in the page. Every tree is deep and overfits, but each one overfits on different points, so the vote is calm. The training accuracy is close to 100%, and here this is normal. Look at the validation accuracy: it goes up and then stays almost the same. So in a forest, a large number of trees costs only time. We will see that boosting is different. You can also use the points that a tree did not see as free validation data. This is called the out-of-bag score.',
    draw(s) { EN.demo(s, { fit: FIT, check: CHECK, list: () => Ens.forest(row(FIT), lab(FIT), { trees: 100, m: 1, seed: 1 }), of: (t, r) => (Ens.ask(t, r) > .5 ? 1 : 0), wins: (v, k) => v * 2 > k, steps: [1, 10, 100, 25], label: 'Trees', unit: (k) => (k > 1 ? 'trees vote' : 'tree') }); },
  });

  S.push({
    id: 'extra-trees', title: 'Extra-trees: take a random cut', steps: 4,
    say: ['A normal tree looks for the best cut between every two points.', 'So the cut follows the training points very closely.', 'Extra-trees take one random cut for each feature, and then the best of these.', 'Draw another random cut. Each tree in the group has different ones.'],
    notes: 'The name means extremely randomized trees. Some of you did not like that a tree puts a question between every two points. The idea of extra-trees is the same complaint. It does not search for the best place. For every feature that it can use, it takes a random place between the smallest and the largest value, and it chooses the best of these random questions. This gives more randomness and less overfitting for each tree, and the training is faster because there is no search. In scikit-learn, extra-trees use all the rows by default, without bootstrap.',
    draw(s) {
      const A = [[12, 1], [14, 1], [15, 1], [25, 0], [32, 0], [35, 0]], X = (v) => 90 + (v - 10) * 41, y = 380, cuts = [13, 14.5, 20, 28.5, 33.5]; s.g(`<path class="s n sl" d="M60,${y}H1200"/><text class="sm e dim" x="1200" y="${y - 16}">age</text>`); A.forEach(([v, l], i) => { s.g(cell(l, 18), { 0: { x: X(v), y } }, { d: i * 50 }); s.t(v, X(v), y + 52, 'sm m'); });
      cuts.forEach((c, i) => s.g('<path class="s n sl dash" style="stroke-width:4" d="M0,-90V28"/>', { 0: { x: X(c), y }, 2: { o: 0 } }, { d: i * 60 })); s.g('<path class="s n sa" style="stroke-width:7" d="M0,-110V34"/><text class="lg m ta" y="-130">the best cut</text>', { 1: { x: X(20), y }, 2: { o: 0 } }); s.g(`<path class="s n sc" style="stroke-width:5" d="M${X(12)},${y - 62}V${y - 40}M${X(12)},${y - 51}H${X(35)}M${X(35)},${y - 62}V${y - 40}"/>`, { 2: {} });
      const cut = s.g('<path class="s n sc" style="stroke-width:8" d="M0,-110V34"/><text class="lg m tc" y="-130"></text>', { 2: {} }), t = cut.lastElementChild, ctl = s.html('<p class="ctl" style="left:60px;top:520px;font-size:32px"><button type="button">Another random cut</button></p>'), cur = [23], place = () => { cut.style.transition = 'opacity .4s'; cut.style.transform = `translate(${X(cur[0])}px,${y}px)`; t.textContent = `age ≤ ${cur[0].toFixed(1)}`; }; let r = Deck.random(8);
      ctl.firstElementChild.addEventListener('click', () => Plot.glide(s, cur, [12.2 + r() * 22.6], 500, place)); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; r = Deck.random(8); cur[0] = 28; place(); });
    },
  });
})();
