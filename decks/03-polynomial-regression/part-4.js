/* Trusting the score, then the review. */
(() => {
  const S = window.SCENES, { TRAIN, FITS, AX, dots } = PR, { range, free, choice, mark } = Plot, sum = (a) => a.reduce((t, v) => t + v, 0);

  S.push({
    part: 'Trust the score', icon: [0, 1, 2, 3].map((i) => `<path class="s ${i === 1 ? 'b' : 'a'}" style="stroke-width:2.5" d="M${-46 + i * 23},-24h23V-4h-23Z"/><path class="s ${i === 2 ? 'b' : 'a'}" style="stroke-width:2.5" d="M${-46 + i * 23},4h23V24h-23Z"/>`).join(''), lead: 'We decide with the validation score. But how far can we trust that score?',
    id: 'k-fold', title: 'K-fold cross validation: when data is small', steps: 6,
    say: ['We have little data. If we keep a part for validation, we lose it for training.', 'So cut the training data into 4 equal parts, called folds.', 'Train on three parts and validate on the fourth. This gives one score.', 'Do it again, with another part for validation each time. Now every point was used for validation once.', 'The average of the four scores is the score of these settings.', 'Then throw the four models away. Train a fifth one, with the same settings, on all the data.'],
    notes: 'K-fold has one job: it tells us how good a set of hyperparameters is. The four models do not depend on each other, so we can train them at the same time. In the end we have a model that learned from all the data, and a score from data that was not used in training. Students often ask which of the four models we take. None of them. When we compare two settings, we do the whole process for each one and keep the settings with the better average. scikit-learn does this for us in grid search, and we will use it in the last lecture. The testing set is still outside all of this. The scores are invented.',
    draw(s) {
      const W = 175, X = (i) => 250 + i * W, Y = (r) => 200 + r * 70, score = [2.4, 2.9, 2.6, 2.1];
      s.g(`<rect class="s a" width="${4 * W}" height="60"/>`, { 0: { x: X(0), y: Y(0) + 80, k: 1 }, 1: { o: 0 } }); s.t('all our training data', X(2), Y(0) + 119, 'm bold', 0, 1);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const val = i === 3 - r, at = r ? 3 : 2; s.g(`<rect class="s ${val ? 'b' : 'a'}" width="${W - 10}" height="52"/><text class="m ${val ? 'bold' : ''}" x="${W / 2 - 5}" y="36">${val ? 'validate' : 'train'}</text>`, { [at]: { x: X(i) + 5, y: Y(r) }, 5: { o: .35 } }, { d: r ? (r - 1) * 350 : 0 }); if (!r) s.g(`<rect class="s a" width="${W - 10}" height="52"/><text class="m bold" x="${W / 2 - 5}" y="36">${i + 1}</text>`, { 1: { x: X(i) + 5, y: Y(0) }, 2: { o: 0 } }); }
      for (let r = 0; r < 4; r++) { const at = r ? 3 : 2; s.g(`<text class="bold">model ${r + 1}</text>`, { [at]: { x: 90, y: Y(r) + 36 }, 5: { o: .35 } }, { d: r ? (r - 1) * 350 : 0 }); s.g(`<text class="lg m tb" style="font-size:36px">${score[r].toFixed(1)}</text>`, { [at]: { x: 1040, y: Y(r) + 38 } }, { d: 300 + (r ? (r - 1) * 350 : 0) }); }
      s.t('error', 1040, 176, 'm dim', 2); s.g('<path class="s n sl" d="M985,480H1095"/><text class="lg m tb" x="1040" y="530">2.5</text><text class="bold" x="1105" y="528">average</text>', { 4: {} });
      s.g(`<text class="bold">model 5</text><rect class="s a" x="165" y="-36" width="${4 * W - 10}" height="52"/><text class="m bold" x="${160 + 2 * W}">train on everything</text>`, { 5: { x: 90, y: 530 } });
    },
  });

  /* Eight samples from the same parabola, and a model of each kind for every sample. */
  const T = (x) => 13 + .6 * x - 1.05 * x * x, sample = (seed, n) => { const r = Deck.random(seed); return Array.from({ length: n }, (_, i) => { const x = -4.8 + 9.6 * (i + .15 + .7 * r()) / n; return [x, T(x) + 2.6 * Deck.normal(r)]; }); };
  const SETS = Array.from({ length: 8 }, (_, i) => sample(100 + i, 14)), BIG = Array.from({ length: 8 }, (_, i) => sample(200 + i, 200)), MANY = { d1: SETS.map((p) => Poly.fit(p, 1)), d2: SETS.map((p) => Poly.fit(p, 2)), d10: SETS.map((p) => Poly.fit(p, 10)), big: BIG.map((p) => Poly.fit(p, 10)) };
  S.push({
    id: 'bias-and-variance', title: 'Bias and variance: train it on other data', steps: 6,
    say: ['Take eight different samples from the same source, and train the same kind of model on each one.', 'Degree 1: all eight models almost agree, and all of them are wrong. This is high bias.', 'Degree 10: every model memorised its own sample, so they disagree. This is high variance.', 'Degree 2: they agree with each other, and with the truth. Low bias and low variance.', 'Is complexity the only reason? Degree 10 again, but now each sample has 200 points, not 14.', 'More data gives the model less chance to memorise. It is another way to fight overfitting.'],
    notes: 'High bias is another name for underfitting, and high variance is another name for overfitting. The names make sense when you train the same model on different data. An underfit model does not listen to the data, so all the copies stay close to each other, but far from the truth. An overfit model listens to every detail, so each copy goes its own way. Then I ask: is complexity the only thing that matters? No. If I show a child two cats and two dogs, the child can only memorise them. With more examples the child sees the idea behind them. The dashed line is the real curve.',
    draw(s) {
      const g = Plot.axes(s, { ...AX, x: 110, y: 130, w: 780, h: 415 }), P = dots(s, g, TRAIN, 'train', { 0: { o: 0 } }); P.forEach((e) => e.remove());
      s.g(SETS[0].map(([x, y]) => `<circle class="s a" r="9" cx="${g.X(x)}" cy="${g.Y(y)}"/>`).join(''), { 0: {}, 1: { o: 0 } });
      const cs = SETS.map(() => g.curve('sb', { 0: { o: 0 }, 1: { o: 1 } }, 'stroke-width:3')), truth = g.curve('dash', { 0: { o: 0 }, 1: { o: 1 } }, 'stroke-width:5'); truth.set(T);
      const cur = cs.flatMap((c) => c.sample(MANY.d1[0])), N = cs[0].v.length, draw = () => cs.forEach((c, i) => { c.v = cur.slice(i * N, i * N + N); c.draw(); });
      const words = [['', '', ''], ['degree 1', 'high bias', 'b'], ['degree 10', 'high variance', 'b'], ['degree 2', 'low bias,', 'a'], ['degree 10', '200 points each', 'a']];
      s.t('sample 1 of 8', 930, 230, 'bold', 0, 1); s.t('degree 1', 930, 220, 'lg', 1, 2); s.t('high bias', 930, 275, 'lg tb', 1, 2); s.t('degree 10', 930, 220, 'lg', 2, 3); s.t('high variance', 930, 275, 'lg tb', 2, 3); s.t('degree 2', 930, 220, 'lg', 3, 4); s.t('low bias,', 930, 275, 'lg ta', 3, 4); s.t('low variance', 930, 325, 'lg ta', 3, 4); s.t('degree 10', 930, 220, 'lg', 4); s.t('200 points', 930, 275, 'lg ta', 4); s.t('in each sample', 930, 315, '', 4);
      s.g('<path class="s n dash" style="stroke-width:5" d="M0,0H70"/><text x="86" y="9">the truth</text>', { 1: { x: 930, y: 440 } });
      s.on((n, instant) => { const m = MANY[['d1', 'd1', 'd10', 'd2', 'big', 'big'][n]]; Plot.glide(s, cur, cs.flatMap((c, i) => c.sample(m[i])), 1500, draw, instant); });
    },
  });

  S.push({
    id: 'four-targets', title: 'Four targets: how bias and variance combine', steps: 4,
    say: ['Each dot is one model, trained on different data. The centre is the truth. Here all of them are close together, and all miss: high bias.', 'Here they are around the centre, but far apart: high variance.', 'Both can be high. Remember the trick without a learning rate: the line jumps to the last house it sees.', 'This is what we want: low bias and low variance.'],
    notes: 'High bias means that the arrows land together but in the wrong place. High variance means that they land all over. Can a model have both? Yes. Think of the last lecture, where we used the full step without a learning rate. The line follows the last point completely, so it changes a lot with the data, and it is still bad, even on the training data. The model we want is the last one. In real life we cannot remove all the error, because the data itself has noise.',
    draw(s) {
      const r = Deck.random(12), T4 = [['High bias', 'low variance', [46, -50], 12, 0, 'b'], ['Low bias', 'high variance', [0, 0], 42, 1, 'b'], ['High bias', 'high variance', [44, -38], 38, 2, 'b'], ['Low bias', 'low variance', [0, 0], 11, 3, 'a']];
      T4.forEach(([a, b, [cx, cy], sd, at, c], i) => {
        const x = 185 + i * 303; let P = Array.from({ length: 8 }, (_, k) => { const t = k / 8 * 6.283 + r() * .5, q = sd * (.55 + r() * .65); return [Math.cos(t) * q, Math.sin(t) * q]; });
        s.g([118, 80, 40].map((q, j) => `<circle class="s ${j === 2 ? 'fa' : 'n'} sl" r="${q}"/>`).join('') + '<circle class="ink" r="4"/>', { 0: { x, y: 300 } });
        P.forEach(([u, v], k) => s.g(`<circle class="solid-${c}" r="8"/>`, { [at]: { x: x + cx + u, y: 300 + cy + v } }, { d: k * 80 }));
        s.t(a, x, 480, `m bold ${a[0] === 'H' ? 'tb' : 'ta'}`, at); s.t(b, x, 516, `m bold ${b[0] === 'h' ? 'tb' : 'ta'}`, at);
      });
    },
  });

  /* Bias, variance and noise, computed from 300 samples of 14 points for each degree. */
  const PARTS = (() => { const at = Array.from({ length: 31 }, (_, i) => -4.2 + i * .28), D = [0, 1, 2, 3, 4, 5, 6, 7], runs = Array.from({ length: 300 }, (_, i) => sample(1000 + i, 14)); return D.map((d) => { const F = runs.map((p) => { const f = Poly.fit(p, d); return at.map(f); }), m = at.map((_, j) => sum(F.map((v) => v[j])) / 300); return [sum(at.map((x, j) => (m[j] - T(x)) ** 2)) / 31, sum(at.map((_, j) => sum(F.map((v) => (v[j] - m[j]) ** 2)) / 300)) / 31]; }); })();
  window.PARTS03 = PARTS;
  S.push({
    id: 'the-trade-off', title: 'Trade-off: less bias costs more variance', steps: 5,
    say: ['Where does the error on new data come from? First, from the bias. A stronger model has less of it.', 'Second, from the variance. A stronger model has more of it.', 'Third, from the noise in the data. No model can remove it.', 'Add them up, and we meet the same shape again: the error falls and then rises.', 'So we look for the balance: not too simple, not too complex.'],
    notes: 'Now we can explain the shape of the validation curve. When the model gets stronger, the bias goes down and the variance goes up. The sum has its lowest point somewhere in the middle. To the left we underfit, and to the right we overfit. The exact formula uses the square of the bias. The bars are computed, not drawn by hand: for each degree I trained three hundred models on different samples of our noisy parabola. For high degrees the real bars would be much taller, so I stop at seven.',
    draw(s) {
      const top = 14, g = Plot.axes(s, { xs: [-.6, 7.6], ys: [0, top], xt: [0, 1, 2, 3, 4, 5, 6, 7], xl: '', yl: '', x: 110, y: 165, w: 760, h: 385 }), H = g.Y(0), px = (v) => (H - g.Y(v)), noise = 2.6 ** 2;
      const cut = (v) => Math.min(top, v);
      PARTS.forEach(([b, v], d) => {
        const x = g.X(d), seg = (from, to, c) => `<rect class="s ${c}" style="stroke-width:2.5" x="-30" width="60" y="${-px(cut(to))}" height="${Math.max(0, px(cut(to)) - px(cut(from)))}"/>`;
        s.g(seg(0, b, 'b'), { 0: { x, y: H } }, { d: d * 50 });
        s.g(seg(b, b + v, 'c'), { 1: { x, y: H } }, { d: d * 50 });
        s.g(seg(b + v, b + v + noise, 'a'), { 2: { x, y: H } }, { d: d * 50 });
      });
      s.t('degree', 875, 580, 'sm dim'); s.t('Error (squared)', 110, 145, 'sm dim');
      [0, 1].forEach((d) => s.g(`<path style="stroke:var(--ground);stroke-width:9;fill:none" d="M-36,58l12,-9l12,9l12,-9l12,9l12,-9l12,9"/><text class="bold m" y="34">${Math.round(PARTS[d][0])}</text>`, { 0: { x: g.X(d), y: 165 } }));
      s.t('noise', 950, 220, 'lg ta', 2); s.t('variance', 950, 280, 'lg tc', 1); s.t('bias', 950, 340, 'lg tb');
      const c = [2, 3, 4, 5, 6, 7].map((d) => [g.X(d), g.Y(cut(sum(PARTS[d]) + noise)) - 14]);
      const t1 = sum(PARTS[1]) + noise, t2 = sum(PARTS[2]) + noise; s.pen(`M${g.X(1 + (t1 - top) / (t1 - t2)).toFixed(1)},${g.Y(top) - 14}L${c.map((p) => p.map((v) => v.toFixed(1)).join()).join('L')}`, 3).style.strokeWidth = 6;
      s.g(`<path class="s n" style="stroke-width:5" d="M58,-66L16,-22m4,-17l-4,17l17,-4"/><text class="bold" x="66" y="-68">balance</text>`, { 4: { x: g.X(2), y: g.Y(sum(PARTS[2]) + noise) - 18 } });
      s.t('underfitting', 950, 415, 'bold', 4); s.t('is on the left', 950, 451, '', 4); s.t('overfitting', 950, 503, 'bold', 4); s.t('is on the right', 950, 539, '', 4);
    },
  });

  /* ---- Review ---- */
  S.push({
    part: 'Review', lead: 'That was the last new idea. Let us practise, then see what stays with us.', icon: '<path class="s n sa" style="stroke-width:10" d="M-26,0L-8,20L28,-22"/>',
    id: 'practice-notebook', title: 'Practice: calm a model of degree 200', steps: 1,
    notes: 'Open the notebook. The data comes from a parabola with some noise, forty points. We add columns up to x to the power of two hundred, so the overfitting will be extreme. The parts marked TODO are yours: add the columns, split the data, then train three models, without regularization, with lasso and with ridge. Compare the graphs, the errors and the coefficients. If lasso stops before it is ready, give it more iterations. At the end there is a real example with the fuel use of cars. The notebook has only training and testing data, which is enough for this exercise.',
    draw(s) {
      s.say.remove();
      const code = (t) => `<span style="font-family:Consolas,monospace;font-weight:700;color:var(--a)">${t}</span>`;
      s.html(`<ul class="fill" style="position:absolute;left:60px;right:60px;top:135px"><li style="margin-bottom:34px"><a href="https://colab.research.google.com/github/s7s/machine_learning_1/blob/master/polynomial_regression/Polynomial_regression_regularization.ipynb" target="_blank" rel="noopener" style="font-size:44px;font-weight:700;letter-spacing:-.02em">Open the notebook in Colab</a><br>Look for the parts marked TODO.</li>${[`<b>1. Add the columns.</b> ${code('PolynomialFeatures')}`, `<b>2. Split the data.</b> ${code('train_test_split')}`, `<b>3. No regularization.</b> ${code('LinearRegression')}`, `<b>4. L1 and L2.</b> ${code('Lasso')} and ${code('Ridge')}`, '<b>5. Compare.</b> Look at the curves, the errors and the weights.'].map((t) => `<li style="margin-bottom:20px;font-size:33px">${t}</li>`).join('')}</ul>`);
    },
  });

  const QUIZ = [
    ['Training error 0.1, validation error 1.8. What is happening?', ['Underfitting', 'Overfitting'], [1], 'The model is excellent on the data it knows and bad on new data, like Nagiba.'],
    ['Training error 1.9, validation error 2.3. The other models reach 0.6.', ['Underfitting', 'Overfitting'], [0], 'It is bad on both sets, like Nabil. The model is too simple, or not trained enough.'],
    ['You try 20 values of λ. Which data chooses the best one?', ['Validation', 'Testing'], [0], 'Every decision uses the validation data. The testing data stays locked until the end.'],
    ['You have 300 features and believe that most of them are useless.', ['L1, lasso', 'L2, ridge'], [0], 'L1 can bring weights to exactly zero, so it removes features.'],
    ['Your model overfits. What can help?', ['A larger λ', 'More data'], [0, 1], 'Both help. A simpler model or early stopping can help too.'],
    ['After 4-fold cross validation, which model do you keep?', ['The best of the four', 'A new one, on all data'], [1], 'The four models only give us a score. The final model learns from all the training data.'],
  ];
  S.push({
    id: 'check-yourself', title: 'Quiz: check yourself', steps: QUIZ.length,
    notes: 'Let the room answer before you click a choice. The clicker moves to the next question. The first two questions come from an exercise with four models: we compare training and validation errors, and we never look at only one of them. For the fifth question both answers are right, so ask what else could help.',
    draw(s) {
      const box = s.html('<div class="fill" style="position:absolute;left:60px;top:150px;width:1120px"><p class="q" style="font-size:54px;line-height:1.15;font-weight:700;letter-spacing:-.025em;min-height:190px;text-wrap:balance"></p><p class="ctl" style="position:static;gap:60px;font-size:40px"><button type="button"></button><button type="button"></button></p><p class="f" aria-live="polite" style="margin-top:44px;font-size:32px;min-height:90px;max-width:1000px"></p></div>');
      const [q, f, bs] = [box.querySelector('.q'), box.querySelector('.f'), [...box.querySelectorAll('button')]], count = s.html('<p class="count" style="position:absolute;right:60px;top:48px;color:var(--dim)"></p>');
      s.say.remove();
      bs.forEach((b, i) => b.addEventListener('click', () => { const [, , right, why] = QUIZ[s.step], ok = right.includes(i); bs.forEach((c, j) => c.setAttribute('aria-pressed', j === i)); f.innerHTML = `<b style="color:var(${ok ? '--a' : '--b'})">${right.length > 1 ? 'Both.' : ok ? 'Yes.' : 'Not quite.'}</b> `; f.append(why); }));
      s.on((n) => { q.textContent = QUIZ[n][0]; f.textContent = ''; count.textContent = `${n + 1} of ${QUIZ.length}`; bs.forEach((b, i) => { b.textContent = QUIZ[n][1][i]; b.setAttribute('aria-pressed', 'false'); }); });
    },
  });

  S.push({
    id: 'summary', title: 'Summary: what to take with you', steps: 6,
    say: ['Polynomial regression is linear regression with extra columns.', 'Good data comes first: representative, clean, and with useful features.', 'An underfit model is bad on all data. An overfit model is good only on the data it knows.', 'Train on one set, decide with another, and keep the testing set for the end.', 'Regularization makes large weights expensive. L1 removes features, and L2 makes all weights small.', 'K-fold gives a score you can trust, even with little data.'],
    notes: 'Let us collect what we have. We made curves from a linear model. We saw what can go wrong with the data and with the model. We met Nabil and Nagiba. We have three ways to fight overfitting inside the model: choose the right complexity, stop early, and use regularization. More data is the fourth. And we know how to measure honestly. You will use all of this in every lecture from now on. Next time the label is not a number but a class: logistic regression. Please tell me what was too fast and what was clear.',
    draw(s) {
      const X = (i) => 230 + (i % 3) * 410, Y = (i) => (i < 3 ? 215 : 440), d = (x, y, c = 'solid-b') => `<circle class="${c}" cx="${x}" cy="${y}" r="8"/>`;
      const art = [
        `<path class="s n" style="stroke-width:5" d="M-105,50Q0,-130 105,50"/>${d(-92, 18)}${d(-52, -16)}${d(-10, -52)}${d(38, -20)}${d(88, 32)}`,
        `<path class="s fa" d="M-44,-34V34A44,15 0 0 0 44,34V-34"/><ellipse class="s fa" cy="-34" rx="44" ry="15"/><path class="s n sa" style="stroke-width:7" d="M-16,8L-3,22L22,-6"/>`,
        `<path class="s n" style="stroke-width:5" d="M-115,30L-15,-30"/>${d(-100, 40)}${d(-72, -30)}${d(-40, -34)}${d(-20, 30)}<path class="s n" style="stroke-width:5" d="M15,20C22,-70 34,-50 42,0S60,50 70,-20S90,-60 112,30"/>${d(24, -32)}${d(50, 24)}${d(80, -38)}${d(106, 8)}`,
        `<rect class="s a" x="-115" y="-22" width="140" height="44"/><rect class="s b" x="25" y="-22" width="45" height="44"/><rect class="s c" x="70" y="-22" width="45" height="44"/>`,
        '<path class="s n sl" d="M-100,-52V52"/><rect class="s b" x="-100" y="-46" width="190" height="24"/><rect class="s a" x="-100" y="-12" width="70" height="24"/><rect class="s a" x="-100" y="22" width="28" height="24"/>',
        [0, 1, 2].map((r) => [0, 1, 2].map((i) => `<rect class="s ${i === r ? 'b' : 'a'}" x="${-93 + i * 62}" y="${-50 + r * 36}" width="56" height="28"/>`).join('')).join(''),
      ];
      ['Add columns, get a curve', 'Good data first', 'Too simple, too complex', 'Train, validate, test', 'Large weights cost', 'K-fold'].forEach((t, i) => s.g(`${art[i]}<text class="m bold" y="108">${t}</text>`, { [i]: { x: X(i), y: Y(i) } }));
    },
  });
})();
