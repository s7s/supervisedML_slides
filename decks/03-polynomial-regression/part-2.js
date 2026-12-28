/* Underfitting and overfitting: seeing them, testing for them, and choosing a model. */
(() => {
  const S = window.SCENES, { TRAIN, VALID, FITS, AX, dots } = PR, { mark, range, free } = Plot;
  const n1 = (v) => v.toFixed(1), E = FITS.map((f) => [Poly.rmse(f, TRAIN), Poly.rmse(f, VALID)]);
  const book = '<path class="s fa" d="M-34,-22Q-16,-32 0,-20Q16,-32 34,-22V22Q16,12 0,24Q-16,12 -34,22Z"/><path class="s n" d="M0,-20V24"/>';

  S.push({
    part: 'Overfitting', icon: '<path class="s n sb" style="stroke-width:5" d="M-46,20C-40,-60 -30,-40 -24,0S-8,40 0,-20S16,-60 22,-6S38,40 46,-30"/><circle class="ink" cx="-38" cy="-16" r="6"/><circle class="ink" cx="-16" cy="16" r="6"/><circle class="ink" cx="8" cy="-32" r="6"/><circle class="ink" cx="30" cy="14" r="6"/>', lead: 'The data is clean. Now the model: it can learn too little, or memorise too much.',
    id: 'nabil-and-nagiba', title: 'Two students: Nabil and Nagiba', steps: 5,
    say: ['Nabil and Nagiba take the same mathematics course. Nabil does not study. Nagiba learns the book by heart, word for word.', 'First, questions copied from the book. Nagiba knows every answer.', 'Now the exam: the same ideas, with new questions. Both of them fail.', 'They fail for different reasons. Nabil learned nothing. This is underfitting.', 'Nagiba learned the book, not the idea. This is overfitting.'],
    notes: 'You may know these two from the film. Nagiba memorises books exactly as they are, and Nabil never opens one. Give both of them an exam with the same ideas but different questions, and both will fail. The reasons are not the same. Nabil fails on everything, inside the book and outside it. Nagiba is perfect inside the book and lost outside it. Models do exactly the same. An underfit model is bad on the training data too. An overfit model is excellent on the training data and bad on anything new. The marks are invented.',
    draw(s) {
      [['Nabil', 330, 'a', [2, 2], 'underfitting', 3], ['Nagiba', 950, 'b', [10, 3], 'overfitting', 4]].forEach(([t, x, c, v, w, at]) => {
        s.g(Pic.person(c), { 0: { x: x - 130, y: 235, k: 2 } }); s.t(t, x - 130, 350, 'm lg');
        if (c === 'a') s.g('<path class="s n sl" style="stroke-width:5" d="M-10,-10h22l-22,24h22"/>', { 0: { x: x - 62, y: 165 } }); else s.g(book, { 0: { x: x - 30, y: 270, k: 1.1 } });
        ['book questions', 'new questions'].forEach((q, i) => { s.t(q, x + 60, 190 + i * 95, 'sm dim', i + 1); s.g(`<text class="lg ${v[i] > 5 ? 'ta' : 'tb'}">${v[i]} / 10</text>`, { [i + 1]: { x: x + 60, y: 232 + i * 95 } }); });
        s.t(w, x, 480, `lg m t${c}`, at);
        s.t(c === 'a' ? 'bad on both' : 'good on the book, bad on the exam', x, 528, 'm', at);
      });
    },
  });

  S.push({
    id: 'which-degree', title: 'Underfitting and overfitting: degree 1, 2 or 10?', steps: 5,
    say: ['Back to our data. Let us try three models.', 'Degree 1 cannot follow the points. It is an underfit model, like Nabil.', 'Degree 2 follows the shape and ignores the noise. The fit is just right.', 'Degree 10 runs after every point, and does wild things between them. It is an overfit model, like Nagiba.', 'But the machine only sees the errors, and the smallest one belongs to degree 10. How can it know?'],
    notes: 'We know that this data came from a parabola, so we know the answer is two. The machine does not. Let us try degrees one, two and ten. The first is too simple. The last has so much freedom that it goes close to every point, including the noise. Now ask the room: which model has the smallest error? It is the third one, and we know it is not the right one. So the training error alone cannot tell us which model is good.',
    draw(s) {
      const g = Plot.axes(s, { ...AX, x: 110, y: 130, w: 760, h: 415 }), c = g.curve('sb', { 1: {} }); dots(s, g, TRAIN, 'train'); c.set(FITS[1]);
      [[1, 'underfitting'], [2, 'just right'], [10, 'overfitting']].forEach(([d, t], i) => { s.t(`degree ${d}`, 930, 190 + i * 130, 'lg', i + 1); s.t(t, 930, 228 + i * 130, i === 1 ? 'ta bold' : 'tb bold', i + 1); s.t(`training error ${n1(E[d][0])}`, 930, 266 + i * 130, '', 4); });
      s.on((n, instant) => Plot.glide(s, c.v, c.sample(FITS[[1, 1, 2, 10, 10][n]]), 1400, c.draw, instant));
    },
  });

  S.push({
    id: 'testing-set', title: 'Testing set: an exam with new points', steps: 4,
    say: ['Keep some points out of the training. The circles are for training. The model never sees the triangles.', 'Measure both errors. Degree 1 is bad on both: underfitting.', 'Degree 2 is good on both.', 'Degree 10 is the best on the circles and bad on the triangles: overfitting.'],
    notes: 'This is the exam with new questions. We divide the data into two sets. We train on one, and we measure the error on both. An underfit model is bad on both sets. A good model has a small error on both. An overfit model has a very small training error and a large testing error. The dotted lines are the errors on the new points. Now we can see in the numbers what we could see in the picture before.',
    draw(s) {
      [1, 2, 10].forEach((d, i) => {
        const g = Plot.axes(s, { ...AX, x: 70 + i * 400, y: 175, w: 340, h: 250, xt: [], yt: [], xl: '', yl: '' }), c = g.curve('', { 0: {} }, 'stroke-width:4'); c.set(FITS[d]);
        s.g(`<svg x="${70 + i * 400}" y="175" width="340" height="250" viewBox="${70 + i * 400} 175 340 250" style="overflow:hidden"><path class="s n sb" style="stroke-width:4;stroke-dasharray:2 7" d="${VALID.map(([x, y]) => `M${g.X(x).toFixed(1)},${g.Y(y).toFixed(1)}V${g.Y(Math.max(-60, Math.min(60, FITS[d](x)))).toFixed(1)}`).join('')}"/></svg>`, { [i + 1]: {} });
        dots(s, g, TRAIN, 'train', undefined, .8); dots(s, g, VALID, 'valid', undefined, .8);
        s.t(`degree ${d}`, 240 + i * 400, 150, 'm bold');
        s.g(`<g transform="translate(-120,-9)">${mark.train}</g><text x="-96">training</text><text class="bold e" x="142">${n1(E[d][0])}</text><g transform="translate(-120,38)">${mark.valid}</g><text x="-96" y="47">new points</text><text class="bold e ${E[d][1] > 4 ? 'tb' : 'ta'}" x="142" y="47">${n1(E[d][1])}</text>`, { [i + 1]: { x: 240 + i * 400, y: 480 } });
        s.t(['underfitting', 'just right', 'overfitting'][i], 240 + i * 400, 580, `m bold ${i === 1 ? 'ta' : 'tb'}`, i + 1);
      });
    },
  });

  const strip = (s, parts, y, h, from = 0) => { let x = 90; return parts.map(([w, c, t], i) => { const e = s.g(`<rect class="s ${c}" width="${w}" height="${h}"/><text class="bold m" x="${w / 2}" y="${h / 2 + 10}">${t}</text>`, { [Array.isArray(from) ? from[i] : from]: { x, y } }); x += w; return e; }); };
  const lock = '<path class="s n" style="stroke-width:5" d="M-15,-6V-20a15,15 0 0 1 30,0V-6"/><rect class="s c" x="-24" y="-6" width="48" height="36" rx="5"/><circle class="ink" cy="11" r="5"/>';

  S.push({
    id: 'validation-set', title: 'Validation set: decide without the exam', steps: 6,
    say: ['The golden rule: never use the testing data for training, or for any decision.', 'We just broke it! We used the new points to choose the degree. So the exam is not new any more.', 'So divide the data into three. The training set teaches the model its weights.', 'The validation set helps us decide: which degree, which learning rate, when to stop.', 'The testing set stays locked. Open it once, at the very end, and report that result.', 'Often 10% to 20% for each of the last two, and less when the data is very large. This is holdout cross validation.'],
    notes: 'A student asked: if we do not train on the validation set, why do we need a testing set as well? Because we take decisions with it. We try many models and keep the one that does best on the validation set, so in a way we fit our choices to it. Imagine that you and I work on the same problem, and I choose my settings by looking at the exam while you do not. Comparing us on that exam would not be fair. So the final number must come from data that played no part, not in training and not in any decision.',
    draw(s) {
      s.t('Never decide with the testing data.', 640, 270, 'lg m', 0, 2); s.g(lock, { 0: { x: 640, y: 390, k: 2.6 }, 2: { x: 1080, y: 200, k: .001, o: 0 } });
      s.g('<path class="s n sb" style="stroke-width:12" d="M-90,70L90,-70"/>', { 1: { x: 640, y: 390 }, 2: { o: 0 } });
      strip(s, [[770, 'a', 'Training'], [165, 'b', 'Validation'], [165, 'c', 'Testing']], 210, 110, [2, 3, 4]);
      s.g(lock, { 4: { x: 1160, y: 172, k: .9 } });
      [['learn the weights', 'and the bias', 475, 2, 'ta'], ['take decisions', '', 910, 3, 'tb'], ['one final result', '', 1130, 4, 'tc']].forEach(([a, b, x, n, c], i) => { s.g(`<path class="s n sl" d="M0,0V${i === 1 ? 32 : i === 2 ? 92 : 32}"/>`, { [n]: { x: i === 1 ? 942 : i === 2 ? 1107 : x, y: 330 } }); s.t(a, i === 1 ? 942 : i === 2 ? 1107 : x, i === 2 ? 456 : 396, `m bold ${c}`, n); if (b) s.t(b, x, 432, `m bold ${c}`, n); });
      s.t('70%', 475, 185, 'm bold', 5); s.t('15%', 942, 185, 'm bold', 5); s.t('15%', 1090, 185, 'm bold', 5);
    },
  });

  const flower = (blur) => `<g ${blur ? 'style="opacity:.75"' : ''}>${[0, 60, 120, 180, 240, 300].map((r) => `<ellipse class="s c" cy="-34" rx="19" ry="28" transform="rotate(${r})" style="${blur ? 'stroke-width:1.5' : ''}"/>`).join('')}<circle class="s b" r="15"/></g>` + (blur ? Array.from({ length: 90 }, (_, i) => { const r = Deck.random(i + 7); return `<rect x="${(r() * 112 - 60).toFixed(0)}" y="${(r() * 112 - 60).toFixed(0)}" width="9" height="9" style="fill:var(--${r() < .5 ? 'dim' : 'ground'});opacity:.6"/>`; }).join('') : '');
  S.push({
    id: 'train-dev-set', title: 'Train-dev set: overfitting or different data?', steps: 5,
    say: ['An app names flowers from an old phone camera. Clean photos from the web are cheap, so we train on them.', 'Training error is 2%, but on phone photos it is 25%. Is it overfitting, or are the photos too different?', 'Take a part of the web photos and do not train on it. This is the train-dev set.', 'If the train-dev error is high too, the model fails on any new photo. It is overfitting.', 'If the train-dev error is low, the model is fine on new web photos. The problem is the data: a mismatch.'],
    notes: 'Collecting thousands of photos with an old phone costs time and money, so we download clean photos and train on those. The validation photos come from the phone, because that is where the app will work. The result is bad, and there are two possible reasons, with two different solutions. The train-dev set separates them. It looks like the training data, but the model never trained on it. For a mismatch, we make the training photos more like the real ones, for example by adding noise. The errors are invented.',
    draw(s) {
      s.g(flower(false), { 0: { x: 260, y: 246, k: 1 } }); s.g(flower(false), { 0: { x: 430, y: 246, k: 1 } }); s.t('web photos', 345, 158, 'm bold'); s.g(flower(true), { 0: { x: 1055, y: 246, k: 1 } }); s.t('phone photos', 1055, 158, 'm bold');
      s.g('<rect class="s a" width="790" height="76"/>', { 0: { x: 90, y: 325 } }); s.g('<text class="m bold">Training</text>', { 0: { x: 485, y: 373 }, 2: { x: 375 } });
      s.g('<rect class="s c" width="220" height="76"/><text class="m bold" x="110" y="48">Train-dev</text>', { 2: { x: 660, y: 325 } }); s.g('<rect class="s b" width="250" height="76"/><text class="m bold" x="125" y="48">Validation</text>', { 0: { x: 930, y: 325 } });
      s.t('error', 90, 455, 'dim', 1); s.g('<text class="lg m">2%</text>', { 1: { x: 485, y: 465 }, 2: { x: 375 } }); s.t('25%', 1055, 465, 'lg m tb', 1); s.t('?', 770, 465, 'lg m', 2, 3); s.t('24%', 770, 465, 'lg m tb', 3, 4); s.t('3%', 770, 465, 'lg m ta', 4);
      s.t('Overfitting: use a simpler model or more data.', 640, 556, 'm bold', 3, 4); s.t('Mismatch: make the training photos look more like the real ones.', 640, 556, 'm bold', 4);
    },
  });

  S.push({
    id: 'model-complexity', title: 'Model complexity: try every degree', steps: 5,
    say: ['Start with the simplest model, degree 0. Both errors are high.', 'Raise the degree. Both errors fall, because the model gets strong enough.', 'Go on. The training error keeps falling, but the validation error rises. The model begins to memorise.', 'The best model is the one with the lowest validation error, not the one with the smallest gap.', 'Move the slider and compare the two pictures.'],
    notes: 'Now the machine can answer the question from the beginning of the lecture. We train a model for every degree and draw both errors. Students often want the point where the two curves are closest. That is not the rule. We choose the lowest validation error, because that data stands for the real world. The training error is usually below the validation error, because training pushes exactly that number down. And sometimes we give up a little accuracy for a smaller and faster model, for example when it must run in real time on a weak computer. That is why models such as YOLO come in several sizes.',
    draw(s) {
      const g = Plot.axes(s, { xs: [-.6, 12.4], ys: [0, 9.4], xt: [0, 2, 4, 6, 8, 10], yt: [2, 4, 6, 8], xl: 'degree', yl: 'Error', x: 110, y: 130, w: 560, h: 412 }), h = Plot.axes(s, { ...AX, xt: [], yt: [], xl: '', x: 740, y: 180, w: 460, h: 330 }), c = h.curve(), V = FITS.map((f) => c.sample(f));
      dots(s, h, TRAIN, 'train', undefined, .85); dots(s, h, VALID, 'valid', undefined, .85);
      const lines = [0, 1].map((k) => s.g(`<path class="s n ${k ? 'sb' : 'sa'}"/>`).firstElementChild), pts = E.map((e, d) => e.map((v, k) => s.g(mark[k ? 'valid' : 'train'], { 0: { x: g.X(d), y: g.Y(v) } })));
      const now = s.g(`<path class="s n sl dash" d="M0,${g.Y(0)}V${g.Y(9)}"/>`), name = s.g('<text class="lg m"></text>', { 0: { x: 970, y: 160 } }).firstElementChild;
      s.g('<text class="bold ta">training</text>', { 2: { x: 330, y: 520 } }); s.g('<text class="bold tb">validation</text>', { 2: { x: 440, y: 442 } });
      s.g(`<circle class="s n" style="stroke-width:5" r="27"/><path class="s n" d="M0,-34V-88m-10,40l10,14l10,-14"/><text class="bold" x="2" y="-102">best model</text>`, { 3: { x: g.X(2), y: g.Y(E[2][1]) } });
      const ctl = s.html(`<p class="ctl" style="left:820px;top:535px">${range('deg', 'Degree', 0, 10, 2, 1, 230)}</p>`), input = ctl.querySelector('input'); free(input);
      const cur = [0, 0], draw = () => {
        const [p, seen] = cur, i = Math.min(9, Math.floor(p)), q = p - i; c.v = V[i].map((v, k) => v + (V[i + 1][k] - v) * q); c.draw();
        lines.forEach((e, k) => { const all = []; for (let d = 0; d <= Math.floor(seen); d++) all.push([d, E[d][k]]); const d = Math.floor(seen), r = seen - d; if (r > 0) all.push([seen, E[d][k] + (E[d + 1][k] - E[d][k]) * r]); e.setAttribute('d', 'M' + all.map(([a, b]) => `${g.X(a).toFixed(1)},${g.Y(b).toFixed(1)}`).join('L')); });
        pts.forEach((p2, d) => p2.forEach((e) => { e.style.opacity = d <= seen + .01 ? 1 : 0; })); now.style.transition = 'none'; now.style.transform = `translate(${g.X(p)}px,0px)`; name.textContent = `degree ${Math.round(p)}`;
      };
      input.addEventListener('input', () => { cur[0] = +input.value; draw(); });
      s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; input.value = 2; Plot.glide(s, cur, [[0, 0], [2, 2], [10, 10], [2, 10], [2, 10]][n], n === 2 ? 3200 : 1400, draw, instant); });
    },
  });

  /* Real training of a degree 10 model, one epoch at a time. Higher powers get smaller features, so the simple shape is learned first. */
  const RUN = (() => {
    const D = 10, P = (x) => { const t = x / 5, p = [1, t]; for (let k = 1; k < D; k++) p.push(((2 * k + 1) * t * p[k] - k * p[k - 1]) / (k + 1)); return p.map((v, i) => v * .8 ** Math.max(0, i - 2) * Math.sqrt(2 * i + 1)); };
    const A = TRAIN.map(([x]) => P(x)), w = Array(D + 1).fill(0), all = [];
    for (let e = 0; e <= 160; e++) { const u = [...w], f = (x) => P(x).reduce((t, v, i) => t + v * u[i], 0); all.push({ f, e: [Poly.rmse(f, TRAIN), Poly.rmse(f, VALID)] }); const r = A.map((a, i) => a.reduce((t, v, j) => t + v * w[j], 0) - TRAIN[i][1]); w.forEach((_, j) => { w[j] -= .1 * A.reduce((t, a, i) => t + a[j] * r[i], 0) / TRAIN.length; }); }
    return all;
  })();
  const STOP = RUN.reduce((b, r, i) => (r.e[1] < RUN[b].e[1] ? i : b), 0);
  S.push({
    id: 'early-stopping', title: 'Early stopping: train, but not for too long', steps: 5,
    say: ['Now one model only, of degree 10. In every epoch it sees all the training data once.', 'At first it learns the general shape. Both errors fall.', 'If we continue, it starts to memorise. The validation error turns up again.', 'So stop at the lowest validation error. This is early stopping.', 'The error can rise and then fall again. So we wait a few epochs before we stop. This number is called patience.'],
    notes: 'The last graph compared different models. This graph follows one model while it trains. The machine sees the same data again and again, and after some time it knows it by heart. We want to stop just before that happens. Someone asked how we know that the error will not go down again later. We do not know, so we use patience. With a patience of twenty, we wait for twenty more epochs. If nothing gets better, we go back to the best model we saved. Patience is a hyperparameter too. The curves come from a real training run on our small dataset.',
    draw(s) {
      const g = Plot.axes(s, { xs: [-6, 168], ys: [0, 11.5], xt: [40, 80, 120, 160], yt: [2, 4, 6, 8], xl: 'epochs', yl: 'Error', x: 110, y: 130, w: 540, h: 430 }), h = Plot.axes(s, { ...AX, xt: [], yt: [], xl: '', x: 740, y: 180, w: 460, h: 330 }), c = h.curve();
      dots(s, h, TRAIN, 'train', undefined, .85); dots(s, h, VALID, 'valid', undefined, .85);
      const lines = [0, 1].map((k) => s.g(`<path class="s n ${k ? 'sb' : 'sa'}" style="stroke-width:5"/>`).firstElementChild), ends = [0, 1].map((k) => s.g(mark[k ? 'valid' : 'train'])), name = s.g('<text class="lg m"></text>', { 0: { x: 970, y: 160 } }).firstElementChild;
      s.g('<text class="bold ta">training</text>', { 2: { x: 400, y: 543 } }); s.g('<text class="bold tb">validation</text>', { 2: { x: 400, y: 415 } });
      s.g(`<path class="s n" style="stroke-width:4" d="M0,${g.Y(0)}V${g.Y(7.2)}"/><text class="bold" x="12" y="${g.Y(7.2) + 8}">stop here</text>`, { 3: { x: g.X(STOP), y: 0 } });
      s.g(`<path class="s n sc" style="stroke-width:5" d="M0,0H${g.X(20) - g.X(0)}m-12,-10l12,10l-12,10"/><text class="bold tc" x="8" y="-16">patience</text>`, { 4: { x: g.X(STOP) + 4, y: g.Y(4.7) } });
      const ctl = s.html(`<p class="ctl" style="left:810px;top:535px">${range('ep', 'Epoch', 0, 160, 0, 1, 250)}</p>`), input = ctl.querySelector('input'); free(input);
      const cur = [0, 0], draw = () => { const at = Math.round(cur[0]), end = Math.round(cur[1]); c.set(RUN[at].f); name.textContent = `epoch ${at}`; lines.forEach((e, k) => { e.setAttribute('d', 'M' + RUN.slice(0, end + 1).map((r, i) => `${g.X(i).toFixed(1)},${g.Y(r.e[k]).toFixed(1)}`).join('L')); ends[k].style.transition = 'none'; ends[k].style.transform = `translate(${g.X(at)}px,${g.Y(RUN[at].e[k])}px)`; }); };
      input.addEventListener('input', () => { cur[0] = +input.value; draw(); });
      s.on((n, instant) => { ctl.style.visibility = n >= 3 ? '' : 'hidden'; const to = [[0, 0], [STOP, STOP], [160, 160], [STOP, 160], [STOP, 160]][n]; input.value = to[0]; Plot.glide(s, cur, to, n === 2 ? 3200 : 1800, draw, instant); });
    },
  });
})();
