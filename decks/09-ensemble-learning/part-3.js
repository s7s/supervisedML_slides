/* Boosting and AdaBoost. */
(() => {
  const S = window.SCENES, { cell, at, word, MODEL } = EN, { range, free } = Plot, num = (v, n = 2) => v.toFixed(n).replace('-', '−');

  /* Ten points in a square of side 1, and three cuts. The weights are calculated here, not typed. */
  const PTS = [[.1, .6, 1], [.17, .86, 1], [.36, .27, 1], [.5, .1, 1], [.66, .22, 1], [.88, .16, 0], [.34, .54, 0], [.56, .6, 0], [.42, .88, 0], [.88, .82, 0]], CUTS = [['v', .24], ['h', .38], ['v', .77]];
  const blue = (k, [x, y]) => (CUTS[k][0] === 'v' ? x : y) < CUTS[k][1], sum = (a) => a.reduce((t, v) => t + v, 0);
  const ROUNDS = (() => { let w = PTS.map(() => 1); return CUTS.map((_, k) => { const ok = PTS.map((p) => blue(k, p) === !!p[2]), right = sum(w.filter((_, i) => ok[i])), wrong = 10 - right, factor = right / wrong, up = w.map((v, i) => (ok[i] ? v : v * factor)), all = sum(up), next = up.map((v) => v * 10 / all), r = { w, ok, right, wrong, factor, up, all, next, say: Math.log(factor) }; w = next; return r; }); })();
  const zone = (k, w, h) => { const [d, c] = CUTS[k], z = d === 'v' ? [[0, 0, c, 1], [c, 0, 1 - c, 1]] : [[0, 0, 1, c], [0, c, 1, 1 - c]]; return z.map(([x, y, a, b], i) => `<rect class="${i ? 'fb' : 'fa'}" x="${x * w}" y="${y * h}" width="${a * w}" height="${b * h}"/>`).join('') + `<path class="s n" style="stroke-width:6" d="${d === 'v' ? `M${c * w},0V${h}` : `M0,${c * h}H${w}`}"/>`; };
  const frame = (w, h) => `<path class="s n sl" d="M0,0V${h}H${w}"/>`;
  /* One round of AdaBoost: a big square with the points, and the numbers next to it. */
  function round(s, k, first) {
    const R = ROUNDS[k], x = 70, y = 135, w = 560, h = 430, f = first ? 1 : 0, zoom = (v) => Math.sqrt(v) * 1.05; s.g(frame(w, h), { 0: { x, y } }); s.g(zone(k, w, h), { [f]: { x, y } }, {});
    const last = k < 2; PTS.forEach((p, i) => { const X = x + p[0] * w, Y = y + p[1] * h; if (!R.ok[i]) s.g('<circle class="s n sc" style="stroke-width:6" r="26"/>', { [f + 1]: { x: X, y: Y, k: zoom(R.w[i]) }, ...(last ? { [f + 2]: { k: zoom(R.up[i]) }, [f + 3]: { k: zoom(R.next[i]) } } : {}) }); s.g(cell(p[2], 18), { 0: { x: X, y: Y, k: zoom(R.w[i]) }, ...(last ? { [f + 2]: { k: zoom(R.up[i]) }, [f + 3]: { k: zoom(R.next[i]) } } : {}) }); });
    const T = PTS.map((p) => word(s, x + p[0] * w, y + p[1] * h, 'sm bold m')), X = 700; s.on((n) => T.forEach((t, i) => { const v = (n >= f + 3 && last ? R.next : n >= f + 2 && last ? R.up : R.w)[i]; t.textContent = num(v, k || n >= f + 2 ? 2 : 0); t.setAttribute('y', -(n > f && !R.ok[i] ? 30 : 19) * zoom(v) - 6); }));
    s.t(`right: ${num(R.right, k ? 2 : 0)}`, X, 200, 'lg', f + 1); s.t(`wrong: ${num(R.wrong, k ? 2 : 0)}`, X + 260, 200, 'lg tc', f + 1); s.t(`${num(R.right, k ? 2 : 0)} / ${num(R.wrong, k ? 2 : 0)} = ${num(R.factor)}`, X, 290, 'lg', f + 1); s.t('the odds', X, 335, 'bold dim', f + 1);
    if (last) { s.t(`wrong points × ${num(R.factor)}`, X, 425, 'lg tc', f + 2); s.t(`the sum is ${num(R.all)}`, X, 470, 'bold dim', f + 2); s.t(`all × 10 / ${num(R.all)}`, X, 540, 'lg', f + 3); }
  }

  S.push({
    part: 'AdaBoost', next: 'Next: AdaBoost', icon: `${at(-30, 12, cell(1, 8))}${at(-6, -14, cell(0, 13))}${at(26, 8, cell(1, 20))}`, lead: 'In bagging, nobody looks at the mistakes. Boosting does.',
    id: 'one-after-the-other', title: 'Boosting: learn from the mistakes before you', steps: 4,
    say: ['In bagging, the models are trained at the same time. They do not know each other.', 'In boosting, the first model is trained, and we look at its mistakes.', 'The second model works more on these mistakes, and the third continues.', 'Each model is weak, but together they are strong.'],
    notes: 'Remember the experts in the room. The second person must know what the first person does not know. This is boosting, and it is sequential, so we cannot train the models at the same time. Usually each model is a very small tree. There are two famous methods in this lecture. AdaBoost makes the wrong points more important. Gradient boosting, such as XGBoost, predicts the error itself.',
    draw(s) {
      s.t('bagging', 60, 235, 'lg'); s.t('boosting', 60, 455, 'lg', 1); [0, 1, 2].forEach((i) => { const x = 420 + i * 290; s.g(MODEL.tree, { 0: { x, y: 220, k: 1.3 } }); s.g(MODEL.tree, { [Math.min(i + 1, 2)]: { x, y: 440, k: 1.3 } }, { d: i === 2 ? 500 : 0 }); if (i < 2) { s.pen(`M${x + 75},440H${x + 205}M${x + 190},426L${x + 206},440L${x + 190},454`, i + 1, 'sb'); s.t('mistakes', x + 140, 415, 'bold m tb', i + 1); } }); s.g('<path class="s n sc" style="stroke-width:6" d="M0,0V18H700V0M350,18V36"/>', { 3: { x: 350, y: 525 } }); s.t('one strong model', 700, 600, 'lg m tc', 3);
    },
  });

  S.push({
    id: 'only-one-question', title: 'AdaBoost: trees with only one question', steps: 4,
    say: ['Ten points in two classes. We use trees with only one question.', 'Such a tree is called a stump. It draws one straight line.', 'Another stump, and another. Each one has mistakes.', 'No single stump can solve this. We will combine three of them.'],
    notes: 'AdaBoost is short for adaptive boosting. The weak learner is usually a stump, a tree with a depth of one. A stump can only cut one time, vertical or horizontal. Look at the points: there are circles on the left and at the top, so one line is never enough. Try to find a better line yourself. In the next slides we train three stumps, one after the other.',
    draw(s) {
      const w = 620, h = 440, x = 330, y = 130; s.g(frame(w, h), { 0: { x, y } }); [0, 1, 2].forEach((k) => s.g(zone(k, w, h), [{ 1: { x, y }, 2: { o: 0 } }, { 2: { x, y }, 3: { o: 0 } }, { 3: { x, y } }][k])); PTS.forEach((p, i) => s.g(cell(p[2], 18), { 0: { x: x + p[0] * w, y: y + p[1] * h } }, { d: i * 40 })); const T = word(s, 990, 330, 'lg tc'); s.on((n) => { T.textContent = n ? `${PTS.filter((p) => blue(n - 1, p) !== !!p[2]).length} mistakes` : ''; });
    },
  });

  S.push({
    id: 'make-mistakes-bigger', title: 'AdaBoost: make the mistakes bigger', tight: true, steps: 5,
    say: ['At the start, every point has a weight of 1. The sum is 10.', 'Train the first stump.', 'Seven are right and three are wrong. Divide them: this number is called the odds.', 'Multiply the wrong points by 2.33. Now they are more important.', 'Scale all the weights, so that their sum is 10 again.'],
    notes: 'This is the most important step of AdaBoost. We want the next model to care about the three mistakes. So we multiply their weight by the number of right over wrong. If the model is good, this number is large, and the few mistakes become very important. After that we normalise, so the sum is still ten. In my old slide I called this number the odd ratio. The correct name is the odds. An odds ratio is something else: one odds divided by another. Notice that now the three wrong points have a total weight of five, and the seven right points also have five.',
    draw(s) { round(s, 0, true); },
  });

  S.push({
    id: 'the-second-stump', title: 'AdaBoost: the second stump', tight: true, steps: 4,
    say: ['The second stump sees the new weights. It wants the three big circles.', 'Now we add the weights: 7.86 are right and 2.14 are wrong.', 'Its three mistakes are multiplied by 3.67.', 'And we scale again. The sum is 10.'],
    notes: 'The second stump gives a horizontal line, because this line catches the three big circles at the top. It makes three mistakes too, but they are small points, so the sum of the wrong weights is only 2.14. We do not count points any more, we add weights. The steps repeat: train, calculate the odds, multiply the wrong points, and normalise.',
    draw(s) { round(s, 1, false); },
  });

  S.push({
    id: 'the-third-stump', title: 'AdaBoost: the third stump', tight: true, steps: 2,
    say: ['The third stump looks at the points that are big now.', 'Its mistakes are three small squares, so its odds are the best: 6.33.'],
    notes: 'The third stump cuts at the right. It has three wrong squares, but their weight together is only 1.36. In a real model we continue for fifty or one hundred rounds, but three are enough to see the idea. In the old slide the number was 6.27, because the weights were rounded before the division. Without rounding it is 6.33. Now we have three stumps, and the question is how to combine them.',
    draw(s) { round(s, 2, false); },
  });

  S.push({
    id: 'spin-the-wheel', title: 'AdaBoost: what if the model has no weights?', steps: 4,
    say: ['A tree can use the weights. For other models, we draw a new sample with a wheel.', 'After the first round, the three wrong points have larger parts of the wheel.', 'Spin ten times. We get ten points, and the important ones come many times.', 'Spin again. We always draw from the ten original points.'],
    notes: 'Many of you asked about this part, so let us go slowly. Most models in scikit-learn accept weights for the samples, so there is nothing to draw. If a model does not accept weights, we can build a new dataset that has the same effect. The size of each part of the wheel is the weight of the point. We spin ten times to get ten samples. A heavy point comes several times, and a light point may not come at all. In the next round we go back to the original ten points with their new weights. We do not draw from the new sample. So a point that was missing in one round can come back.',
    draw(s) {
      const cx = 330, cy = 350, R = 190, box = s.g('<g></g>', { 0: { x: cx, y: cy } }), wheel = box.firstElementChild, W = [ROUNDS[0].w, ROUNDS[0].next]; s.g('<path class="ink" d="M-16,-30H16L0,4Z"/>', { 0: { x: cx, y: cy - R - 6 } });
      const ends = (w) => { let t = 0; return w.map((v) => [t, t += v / 10]); }, spot = (q, r) => { const a = q * 2 * Math.PI - Math.PI / 2; return [(Math.cos(a) * r).toFixed(1), (Math.sin(a) * r).toFixed(1)]; }, tile = (i, r = 13) => cell(PTS[i][2], r);
      const paint = (w) => { wheel.innerHTML = ends(w).map(([a, b], i) => `<path class="s ${ROUNDS[0].ok[i] ? '' : 'c'}" style="stroke-width:3" d="M0,0L${spot(a, R)}A${R},${R} 0 0 1 ${spot(b, R)}Z"/>${at(...spot((a + b) / 2, 105), tile(i))}<text class="sm m bold" x="${spot((a + b) / 2, 155)[0]}" y="${+spot((a + b) / 2, 155)[1] + 8}">${i + 1}</text>`).join(''); };
      s.t('the new sample', 640, 200, 'lg', 2); const slots = Array.from({ length: 10 }, (_, i) => s.g('', { 2: { x: 670 + (i % 5) * 110, y: 270 + (i > 4 ? 120 : 0) } })), show = (ids) => slots.forEach((e, i) => { e.innerHTML = ids[i] === undefined ? '' : `${tile(ids[i], 24)}<text class="bold m" y="58">${ids[i] + 1}</text>`; });
      const ctl = s.html('<p class="ctl" style="left:640px;top:490px;font-size:32px"><button type="button">Spin ten times</button></p>'); let r, turn = 0; const draw = () => Array.from({ length: 10 }, () => { const q = r(); return [ends(W[1]).findIndex(([, b]) => q < b), q]; }), rot = (q) => { wheel.setAttribute('transform', `rotate(${-q * 360})`); };
      const spin = (instant) => { const got = draw(), from = turn; turn = Math.ceil(from) + 5 - 0 + got[9][1]; show([]); s.tween(3200, (q) => { rot(from + (turn - from) * q); show(got.slice(0, Math.floor(q * 10 + 1e-6)).map((v) => v[0])); }, instant); if (turn > 1e3) turn %= 1; };
      ctl.firstElementChild.addEventListener('click', () => spin(false)); s.on((n, instant) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; paint(W[n ? 1 : 0]); r = Deck.random(2); if (n < 2) { turn = 0; s.tween(1, () => rot(0), true); show([]); } else spin(instant || n === 3); });
    },
  });

  S.push({
    id: 'how-loud-is-a-model', title: 'AdaBoost: how much do we trust each model?', steps: 5,
    say: ['Not all models are equally good, so not all votes are equal.', 'A model with 50% is like a coin. Its vote is worth zero.', 'A better model gets a larger vote.', 'A model that is almost always wrong is useful too: do the opposite.', 'Move the accuracy. The vote is the logarithm of the odds.'],
    notes: 'I ask you: a model has 99% accuracy, another 70%, another 50%, 30% and 1%. Which one is the worst? It is not the one with 1%. If someone is wrong 99% of the time, ask them and do the opposite. The worst is the coin, because it tells us nothing. So we need a function that gives zero at one half, a large positive number near one, and a large negative number near zero. The logarithm of the odds does exactly this. Some books write one half before the logarithm. It multiplies all the votes by the same number, so the result is the same.',
    draw(s) {
      const g = Plot.axes(s, { x: 110, y: 130, w: 640, h: 430, xs: [0, 1], ys: [-5, 5], xt: [0, .5, 1], xl: 'accuracy', yl: 'vote', yt: [-4, -2, 0, 2, 4] }), c = g.curve('sa', { 1: {} }), f = (v) => Math.log(v / (1 - v)); s.g(`<path class="s n sl dash" d="M110,${g.Y(0)}H750"/>`); c.set((v) => f(Math.max(1e-6, Math.min(1 - 1e-6, v)))); [.01, .3, .5, .7, .99].forEach((v, i) => { const st = [3, 3, 1, 2, 2][i]; s.g(`<circle class="s c" r="11"/><text class="sm bold" x="${i === 4 ? -20 : 20}" y="${i === 4 ? 32 : i ? 30 : -4}" ${i === 4 ? 'style="text-anchor:end"' : ''}>${Math.round(v * 100)}%</text>`, { [st]: { x: g.X(v), y: g.Y(f(v)) }, 4: { o: 0 } }); });
      s.t('vote = ln ( right / wrong )', 800, 210, 'bold', 1); const dot = s.g('<circle class="solid-c" r="15" style="fill:var(--c)"/>', { 4: {} }), T = [0, 1].map((i) => word(s, 800, 305 + i * 95, i ? 'xl tc' : 'lg', { 4: {} })), cur = [.7], draw = () => { dot.style.transition = 'opacity .4s'; dot.style.transform = `translate(${g.X(cur[0])}px,${g.Y(f(cur[0]))}px)`; const p = Math.round(cur[0] * 100); T[0].textContent = `${p} / ${100 - p}`; T[1].textContent = num(f(p / 100)); };
      const ctl = s.html(`<p class="ctl" style="left:800px;top:450px">${range('p', 'Accuracy', 1, 99, 70, 1, 260)}</p>`), d = ctl.querySelector('input'); free(d); d.addEventListener('input', () => { cur[0] = d.value / 100; draw(); }); s.on((n) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; d.value = 70; cur[0] = .7; draw(); });
    },
  });

  S.push({
    id: 'add-the-votes', title: 'AdaBoost: add the votes of the three stumps', steps: 4,
    say: ['Three stumps, and the vote of each one. The third is the strongest.', 'For a new point, blue means plus and orange means minus.', 'Add the three numbers. Above zero is a circle, and below zero is a square.', 'Move the point. The three simple lines solve the problem together.'],
    notes: 'In random forest every tree had one vote. Here the votes have different sizes. For any place, the stump says plus its weight for the circle class, or minus its weight for the square class. We add the three numbers and look at the sign. Now all the ten points are right, although every stump alone has three mistakes. For more than two classes, we add the votes for each class separately, and the class with the largest sum wins.',
    draw(s) {
      const w = 250, h = 165, V = ROUNDS.map((r) => r.say), Q = [.5, .75], X = [70, 420, 770], dots = X.map((x, k) => { s.g(zone(k, w, h) + PTS.map((p) => at(p[0] * w, p[1] * h, cell(p[2], 8))).join(''), { 0: { x, y: 130 } }); return s.g('<path class="s c" d="M0,-15L14,0L0,15L-14,0Z"/>', { 1: {} }); }), L = X.map((x) => word(s, x + 125, 345, 'lg m'));
      const bx = 150, by = 385, bw = 380, bh = 210, xs = [0, .24, .77, 1], ys = [0, .38, 1], score = (p) => sum(V.map((v, k) => (blue(k, p) ? v : -v))); let cells = ''; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) cells += `<rect class="${score([(xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2]) > 0 ? 'fa' : 'fb'}" x="${xs[i] * bw}" y="${ys[j] * bh}" width="${(xs[i + 1] - xs[i]) * bw}" height="${(ys[j + 1] - ys[j]) * bh}"/>`;
      s.g(cells + PTS.map((p) => at(p[0] * bw, p[1] * bh, cell(p[2], 10))).join(''), { 2: { x: bx, y: by } }); const me = s.g('<circle r="34" style="fill:transparent"/><path class="s c" d="M0,-19L18,0L0,19L-18,0Z"/>', { 2: {} }), T = word(s, 590, 455, 'bold', { 2: {} }), U = word(s, 590, 540, 'lg', { 2: {} });
      const draw = () => { const v = score(Q); dots.forEach((e, k) => { e.style.transition = 'opacity .5s'; e.style.transform = `translate(${X[k] + Q[0] * w}px,${130 + Q[1] * h}px)`; }); me.style.transition = 'opacity .5s'; me.style.transform = `translate(${bx + Q[0] * bw}px,${by + Q[1] * bh}px)`; L.forEach((t, k) => { const on = blue(k, Q), sg = s.step > 0; t.textContent = `${sg ? (on ? '+' : '−') : ''}${num(V[k])}`; t.style.fill = sg ? `var(--${on ? 'a' : 'b'})` : ''; }); T.textContent = V.map((x, k) => `${blue(k, Q) ? (k ? '+ ' : '') : k ? '− ' : '−'}${num(x)}`).join(' ') + ` = ${num(v)}`; U.textContent = v > 0 ? 'circle' : 'square'; U.style.fill = `var(--${v > 0 ? 'a' : 'b'})`; };
      s.drag(me, (x, y) => { if (s.step < 3) return; Q[0] = Math.max(.02, Math.min(.98, (x - bx) / bw)); Q[1] = Math.max(.02, Math.min(.98, (y - by) / bh)); draw(); }); s.on((n) => { me.classList.toggle('grab', n === 3); Q[0] = .5; Q[1] = .75; draw(); });
    },
  });

  const RING = (() => { const r = Deck.random(1); return Array.from({ length: 900 }, () => { const x = r() * 10, y = r() * 10; return [x, y, (Math.hypot(x - 5, y - 5) < 3.2 ? 1 : 0) ^ (r() < .04 ? 1 : 0)]; }); })();
  S.push({
    id: 'fifty-stumps', title: 'AdaBoost: many lines close the circle', steps: 4,
    say: ['The classes are a circle, but one stump is only one line.', 'Five stumps: most of a box, but the top is still open.', 'Fifty stumps: the box is closed, and the validation accuracy is much better.', 'Move the number of stumps, and look at the validation accuracy.'],
    notes: 'AdaBoost is really trained in this page. Every learner is a tree with one question. After a few rounds you can see how each new stump fixes a side that was wrong. The training accuracy continues to go up slowly. The validation accuracy goes up quickly, and then it almost stops, because the rest is noise. With a lot of noise, AdaBoost has a problem: a wrong label becomes bigger and bigger, because the model never gets it right.',
    draw(s) { const D = RING.slice(0, 200); EN.demo(s, { fit: D, check: RING.slice(200), list: () => Ens.ada(D.map((p) => [p[0], p[1]]), D.map((p) => p[2]), { rounds: 100 }), of: (e, r) => e.say * (Ens.ask(e.tree, r) > .5 ? 1 : -1), wins: (v) => v > 0, steps: [1, 5, 50, 20], label: 'Stumps', unit: (k) => (k > 1 ? 'stumps' : 'stump') }); },
  });

  S.push({
    id: 'classes-and-numbers', title: 'AdaBoost: three classes, and regression', steps: 4,
    say: ['With two classes, a coin has 50%. Its vote must be zero.', 'With three classes, a random guess has only 33%.', 'So we add ln(2) to the vote. Now 33% gives zero, and 40% is already useful.', 'For numbers there is no right or wrong. We use the size of the error, from 0 to 1.'],
    notes: 'With three classes, a model with 40% accuracy is better than guessing, but the logarithm of its odds is negative. So we add the logarithm of the number of classes minus one. For three classes, it is the logarithm of two. You do not need to do this by hand, the library does it. For regression, we divide each error by the largest error, so it is between zero and one. Zero is the best and one is the worst. It is the opposite of the accuracy, so the odds become one minus the error, divided by the error.',
    draw(s) {
      const X = (p) => 180 + p * 900, row = (y, z, t, st, c) => { s.t(t, 60, y - 45, 'lg', st); s.g(`<path class="s n sl" d="M180,${y}H1080"/><rect class="fb" x="180" y="${y - 13}" width="${z * 900}" height="26"/><rect class="fa" x="${X(z)}" y="${y - 13}" width="${(1 - z) * 900}" height="26"/><path class="s n ${c}" style="stroke-width:7" d="M${X(z)},${y - 26}V${y + 26}"/><text class="bold m" x="${X(z)}" y="${y + 60}">${Math.round(z * 100)}%</text><text class="sm e dim" x="165" y="${y + 8}">0%</text><text class="sm dim" x="1095" y="${y + 8}">100%</text>`, { [st]: {} }); };
      row(225, .5, 'two classes', 0, 'sc'); row(385, 1 / 3, 'three classes', 1, 'sc'); s.t('vote = ln ( right / wrong )', 1200, 180, 'bold e'); s.t('+ ln (2)', 1200, 340, 'bold e tc', 2); s.g('<circle class="solid-a" r="13"/><text class="bold ta" x="0" y="-28" style="text-anchor:middle">40%</text>', { 2: { x: X(.4), y: 385 } }); s.t('numbers', 60, 530, 'lg', 3); s.t('odds = (1 − error) / error', 1200, 530, 'lg e tc', 3); s.t('error: 0 is perfect, 1 is the worst', 1200, 580, 'sm e dim', 3);
    },
  });
})();
