/* Training logistic regression, then models for many classes. */
(() => {
  const S = window.SCENES, { mini, sigma, score, col, fr, aliens, says, lines, PLANET, M1, FOUR, prob, VIEW } = LG, { range, free, glide } = Plot;

  S.push({
    part: 'Logistic training', icon: '<path class="s n sl" d="M-44,-34V34H44"/><path class="s n sb" style="stroke-width:6" d="M-36,-28C-24,14 -4,22 40,24"/>', lead: 'We have the model and its error, the log loss. Now the model must learn.',
    id: 'every-point-speaks', title: 'Logistic trick: every point speaks', steps: 4,
    say: ['With the perceptron, a correct point said “stay”. Here nobody is ever fully satisfied.', 'This point is wrong. It says: come closer, I want to cross to the other side.', 'This point is correct, but the model is only 73% sure. It says: move away, and be surer about me.', 'So every point pulls or pushes. But they do not all speak with the same voice.'],
    notes: 'This is the difference in training between the two models. In the perceptron a correct point has nothing to say. In logistic regression the prediction is never exactly one or zero, so there is always something to improve. A wrong point asks the line to come closer, so that it can cross over. A correct point asks the line to go away, so that it is deeper inside its own side. Now ask: should they all have the same strength?',
    draw(s) {
      const g = Plot.axes(s, { ...VIEW, x: 110, y: 130, w: 1060, h: 440 }); g.zones().set(...M1); g.cut().set(...M1);
      aliens(s, g, FOUR, undefined, 1.25);
      const at = ([x, y]) => [g.X(x), g.Y(y)], [p, q, r, t] = FOUR.map(at);
      says(s, 'Come closer!', p[0], p[1] - 16, { 1: {} }); says(s, 'Move away!', q[0], q[1] + 16, { 2: {} }, true); says(s, 'Come closer!', r[0] + 36, r[1] + 16, { 3: {} }, true); says(s, 'Move away!', t[0], t[1] - 16, { 3: {} });
    },
  });

  const ROWS = FOUR.map((p) => ({ p, q: prob(M1, p), d: p[2] - prob(M1, p) }));
  S.push({
    id: 'how-loud', title: 'Logistic update: how loud is each point?', steps: 4,
    say: ['Take the label and the prediction of every point.', 'Subtract them: y − ŷ. We have seen this before, in the perceptron.', 'The size is the voice. A confident mistake shouts, and a good prediction only whispers.', 'The sign is the direction: a plus makes the score larger, and a minus makes it smaller.'],
    notes: 'With the perceptron, y minus y hat could only be zero, one or minus one. Now it can be any number between minus one and one. The first alien is sad, but the model was 95 percent sure that it is happy, so its voice is almost one. The last one is sad, and the model already says 12 percent, so it asks for very little. This is exactly the behaviour that we wanted, and we get it from one subtraction.',
    draw(s) {
      const Y = (i) => 250 + i * 88, X0 = 960; [['label y', 330, 0], ['prediction ŷ', 510, 0], ['y − ŷ', 710, 1]].forEach(([t, x, at]) => s.t(t, x, 165, 'm dim', at)); s.g('<path class="s n sl" d="M60,186H1190"/>'); s.g(`<path class="s n sl" d="M${X0},205V545"/>`, { 2: {} });
      ROWS.forEach(({ p, q, d }, i) => { s.g(Pic.alien(p[2]), { 0: { x: 120, y: Y(i) - 12 } }); s.t(p[2] ? 'happy' : 'sad', 180, Y(i), `bold ${p[2] ? 'ta' : 'tb'}`); s.t(p[2], 330, Y(i), 'lg m'); s.t(q.toFixed(3), 510, Y(i), 'lg m'); s.t(mini(d, 3), 710, Y(i), 'lg m', 1); const w = 160 * Math.abs(d); s.g(`<rect class="s ${d > 0 ? 'a' : 'b'}" style="stroke-width:2.5" x="${d > 0 ? 0 : -w}" y="-28" width="${w}" height="34"/>`, { 2: { x: X0, y: Y(i) } }, { d: i * 120 }); });
      s.t('score down', X0 - 14, 165, 'e bold tb', 3); s.t('score up', X0 + 14, 165, 'bold ta', 3);
    },
  });

  S.push({
    id: 'logistic-by-calculus', title: 'Logistic update: what calculus says', steps: 5,
    say: ['Now with gradient descent. The loss depends on ŷ, ŷ on the score z, and z on the weight a.', 'So multiply three slopes. This is the chain rule.', 'The middle part cancels! This is why the sigmoid and the log loss work so well together.', 'Only this is left: the difference, times the feature.', 'So the update is the same rule that we already know.'],
    notes: 'Three small steps, and each one is easy alone. The slope of the loss has y hat times one minus y hat below the line. The slope of the sigmoid is exactly y hat times one minus y hat. They cancel, and the result is very clean. For b we get x two, and for c we get one. If you use many points at the same time, take the average over the N points. If you do not like derivatives, keep only the last line, because this is what you will write in the notebook.',
    draw(s) {
      const c = (t) => `<span class="cut">${t}</span>`;
      lines(s, [
        [`${fr('dL', 'da')} = ${fr('dL', 'dŷ')} · ${fr('dŷ', 'dz')} · ${fr('dz', 'da')}`, 0],
        [`= ${fr('ŷ − y', c('ŷ (1 − ŷ)'))} · ${c('ŷ (1 − ŷ)')} · x₁`, 1],
        [`= − ${col('c', '(y − ŷ)')} x₁`, 3],
        [`${col('a', 'a′')} = a + η ${col('c', '(y − ŷ)')} x₁`, 4],
      ]);
      s.on((n) => s.section.querySelectorAll('.cut').forEach((e) => { e.style.transition = 'opacity .5s'; e.style.opacity = n > 1 ? .3 : 1; e.style.textDecoration = n > 1 ? 'line-through' : ''; }));
    },
  });

  S.push({
    id: 'watch-logistic', title: 'Logistic training: it does not stop', steps: 5,
    say: ['The same aliens and the same first line. The dashed lines show where the model says 10% and 90%.', 'Pick one point by chance. Now the line always moves, even if the point is correct.', 'After 100 moves, two mistakes are left.', 'After 300, there are no mistakes. The perceptron would stop here.', 'After 3,000, the log loss is still falling. The line sits in a better place, and the model is surer. Try it.'],
    notes: 'Compare it with the perceptron. There the line stopped as soon as the last point was correct, even if it was very close to that point. Here every point keeps pushing, so the line moves to a comfortable place between the two groups. Watch the two dashed lines: they come closer to the boundary, which means that the model becomes surer. One detail for later: when the two groups can be separated perfectly, the weights would grow for ever. In practice regularization stops this, and scikit-learn uses it by default. The numbers are from a real run with a learning rate of 0.1.',
    draw(s) {
      const nine = Math.log(9), after = (g) => { const lo = g.cut('sb dash', { 0: {} }, 'stroke-width:3'), hi = g.cut('sa dash', { 0: {} }, 'stroke-width:3'); return ([a, b, c]) => { lo.set(a, b, c + nine); hi.set(a, b, c - nine); }; };
      LG.lab(s, { seed: 2, eta: .1, f: sigma, at: [0, 1, 100, 300, 3000], error: (w) => PLANET.reduce((t, p) => t - Math.log(Math.max(1e-12, p[2] ? sigma(score(w, p)) : 1 - sigma(score(w, p)))), 0), name: 'log loss', after, stops: [1, 100, 1000] });
    },
  });

  S.push({
    id: 'one-rule-three-models', title: 'One update rule for three models', steps: 4,
    say: ['Linear regression: the prediction is the score itself.', 'The perceptron: the score goes through a step.', 'Logistic regression: the score goes through a sigmoid.', 'And all three learn with the same rule. Only ŷ is different.'],
    notes: 'This is one of the nicest results of the course until now. We built three models with three different errors: the squared error, the score of the mistakes, and the log loss. When we take the derivative, we always reach the same rule. The new weight is the old weight, plus the learning rate, times the difference between label and prediction, times the feature. So in the notebook you change only the prediction function.',
    draw(s) {
      const art = ['<path class="s n sa" d="M-95,50L95,-50"/>', '<path class="s n sa" d="M-95,45H0V-45H95"/>', '<path class="s n sa" d="M-95,45C-10,45 10,-45 95,-45"/>'];
      ['Linear regression', 'Perceptron', 'Logistic regression'].forEach((t, i) => s.g(`<g class="k7">${art[i]}</g><text class="m bold" y="-90">${t}</text><text class="lg m" y="125">${['ŷ = z', 'ŷ = step(z)', 'ŷ = σ(z)'][i]}</text>`, { [i]: { x: 235 + i * 395, y: 270 } }));
      s.svg.querySelectorAll('.k7 path').forEach((e) => { e.style.strokeWidth = 7; });
      s.g('<text class="lg m" style="font-size:52px">w′ = w + η <tspan style="fill:var(--c)">(y − ŷ)</tspan> x</text>', { 3: { x: 630, y: 520 } });
    },
  });

  /* ---- Many classes ---- */
  const C3 = [[1.5, 1.2], [4.5, 1.2], [3, 3.6]], NAMES = ['dog', 'cat', 'bird'], INK = ['a', 'b', 'c'], SHAPE = ['<circle class="s a" r="13"/>', '<rect class="s b" x="-12" y="-12" width="24" height="24"/>', '<path class="s c" d="M0,-16L16,0L0,16L-16,0Z"/>'];
  const TRIO = (() => { const r = Deck.random(41); return C3.flatMap(([x, y], k) => Array.from({ length: 6 }, (_, i) => { const t = i * 1.047 + r() * .6, q = .35 + r() * .42; return [x + Math.cos(t) * q * 1.15, y + Math.sin(t) * q * .85, k]; })); })();
  const NEW = [2.1, 2.4], REST = [[-1.5, -.8, 5.3], [1.5, -.8, -3.7], [0, 1.6, -4]], AXES = { xs: [0, 6], ys: [0, 4.6], xl: 'x₁', yl: 'x₂', x: 90, y: 140, w: 640, h: 430 };
  const star = '<circle class="ink" r="17"/><text class="m" style="fill:var(--ground);font-size:26px;font-weight:800" y="9">?</text>';

  S.push({
    part: 'Many classes', icon: '<circle class="s a" cx="-24" cy="16" r="15"/><rect class="s b" x="10" y="2" width="28" height="28" rx="3"/><path class="s c" d="M0,-42L17,-25L0,-8L-17,-25Z"/>', lead: 'Our model knows two classes. What if there are three, or a hundred?',
    id: 'one-vs-rest', title: 'One-vs-rest: one model for each class', steps: 5,
    say: ['A dog, a cat or a bird? One line gives only two sides, but we have three classes.', 'First model: is it a dog, or something else?', 'Second model: a cat, or something else? Third model: a bird, or something else?', 'A new point arrives. Ask all three models, and take the one that is most sure.', 'N classes need N models. Notice that the three answers do not add up to 100%.'],
    notes: 'We change the labels for each model. For the dog model, all dogs are one and everything else is zero. We train three separate models. Then for a new point we take the highest answer. Now you see why the probability is so useful. With a perceptron two models may both say one, and we could not choose between them, unless we look at the score before the step. The answers do not add up to one because the three models were trained separately and do not know about each other. This method is also called one-vs-all.',
    draw(s) {
      const g = Plot.axes(s, AXES), P = TRIO.map(([x, y, k]) => [s.g(SHAPE[k], { 0: { x: g.X(x), y: g.Y(y) } }), k]); void P;
      REST.forEach((w, k) => g.cut(`s${INK[k]}`, k ? { 2: {} } : { 1: {} }).set(...w));
      NAMES.forEach((t, k) => s.t(t, g.X([.35, 5.2, 3.9][k]), g.Y([2, 2, 4.05][k]), `bold t${INK[k]}`));
      s.g(star, { 3: { x: g.X(NEW[0]), y: g.Y(NEW[1]) } });
      REST.forEach((w, k) => { const at = k ? 2 : 1, Y = 225 + k * 95, v = Math.round(sigma(score(w, NEW)) * 100); s.t(`${NAMES[k]} or not?`, 800, Y, `lg t${INK[k]}`, at); s.t(`${v}%`, 1180, Y, 'lg e', 3); });
      s.g('<path class="s n sa" style="stroke-width:6" d="M-14,0L-3,12L18,-14"/>', { 3: { x: 1215, y: 213 } });
      s.t('10 classes: 10 models', 800, 520, 'bold', 4);
    },
  });

  S.push({
    id: 'one-vs-one', title: 'One-vs-one: a small match for each pair', steps: 5,
    say: ['Another way: train one model for every pair, using only the points of these two classes.', 'Dog against cat. The birds do not play.', 'Dog against bird, and cat against bird.', 'For a new point, each model gives one vote. The class with the most votes wins.', 'N classes need N(N − 1) / 2 models. For 10 classes this is 45, but each one trains on little data.'],
    notes: 'It is like a football league, where each team plays against every other team. With three classes there are three matches. With ten classes there are forty-five. This looks like a lot, so why do we do it? Because each model sees only the data of two classes. Some algorithms become very slow with a lot of data, such as the support vector machine that we study next. For them many small trainings are faster than a few large ones. For most other models one-vs-rest is the usual choice.',
    draw(s) {
      const PAIRS = [[0, 1], [0, 2], [1, 2]], line = ([i, j]) => { const [p, q] = [C3[i], C3[j]], a = p[0] - q[0], b = p[1] - q[1]; return [a, b, -(a * (p[0] + q[0]) + b * (p[1] + q[1])) / 2]; };
      const g = Plot.axes(s, AXES); TRIO.forEach(([x, y, k]) => s.g(SHAPE[k], { 0: { x: g.X(x), y: g.Y(y) }, 1: { o: k === 2 ? .15 : 1 }, 2: { o: 1 } }));
      PAIRS.forEach((p, i) => g.cut('', i ? { 2: {} } : { 1: {} }).set(...line(p))); NAMES.forEach((t, k) => s.t(t, g.X([.35, 5.2, 3.9][k]), g.Y([2, 2, 4.05][k]), `bold t${INK[k]}`)); s.g(star, { 3: { x: g.X(NEW[0]), y: g.Y(NEW[1]) } });
      PAIRS.forEach(([i, j], n) => { const Y = 215 + n * 80, win = score(line([i, j]), NEW) >= 0 ? i : j; s.t(`${NAMES[i]} or ${NAMES[j]}?`, 800, Y, 'lg', n ? 2 : 1); s.t(NAMES[win], 1190, Y, `lg e t${INK[win]}`, 3); });
      s.t('dog wins, 2 votes to 1', 800, 455, 'bold ta', 3); s.t('10 classes: 45 models', 800, 520, 'bold', 4);
    },
  });

  S.push({
    id: 'multinomial', title: 'Multinomial: one model for all classes', steps: 4,
    say: ['Why train separate models at all? Build one model with an output for each class.', 'Every class has its own weights, so it gets its own score.', 'Softmax turns the three scores into three probabilities that add up to 100%.', 'All the weights learn together, from the same loss.'],
    notes: 'This is called multinomial logistic regression, or softmax regression. In the first two methods we had several models that did not know about each other. Here we have one model, and the classes compete inside it. If the probability of dog goes up, the others must go down. The loss is still cross entropy: minus the logarithm of the probability that we gave to the true class. The same idea is the last layer of most neural networks that classify. In scikit-learn you do not need to do anything, because it uses this method by default when there are more than two classes.',
    draw(s) {
      const Y = [190, 345, 500], F = [265, 425]; let d = ''; F.forEach((f) => Y.forEach((y) => { d += `M170,${f}L430,${y}`; })); const w = s.g(`<path class="s n" style="stroke-width:4" d="${d}"/>`, { 1: {} }).firstElementChild; void w;
      F.forEach((f, i) => s.g(`<circle class="s n" r="42"/><text class="lg m" y="12" style="font-size:36px">x${'₁₂'[i]}</text>`, { 0: { x: 128, y: f } })); s.t('weights', 300, 178, 'm bold', 1);
      Y.forEach((y, k) => { s.g(`<circle class="s ${INK[k]}" r="50"/><text class="lg m" y="13" style="font-size:38px">${[3, 2, '−1'][k]}</text>`, { 0: { x: 482, y, o: 0 }, 1: { x: 482, y, o: 1 } }); s.g(`<text class="lg t${INK[k]}">${NAMES[k]}</text>`, { 0: { x: 990, y: y + 12 } }); s.g(`<path class="s n" d="M540,${y}H640"/>`, { 2: {} }); s.g(`<path class="s n" d="M810,${y}H960m-13,-10l13,10l-13,10"/>`, { 2: {} }); s.t(['72%', '27%', '1%'][k], 1185, y + 12, 'lg e', 2); });
      s.g('<path class="s c" style="stroke-width:4" d="M640,150H810V540H640Z"/><text class="bold m" x="725" y="355">softmax</text>', { 2: {} }); s.t('score', 482, 118, 'm sm dim', 1);
    },
  });

  const RAW = [3, 2, -1], EXP = RAW.map(Math.exp), TOT = EXP.reduce((a, b) => a + b, 0);
  S.push({
    id: 'softmax', title: 'Softmax: why do we need e?', steps: 5,
    say: ['Three scores. We want three probabilities: none below 0, and a sum of 100%.', 'Just divide by the sum? The bird gets −25%. That cannot be a probability.', 'So first raise e to each score. The results are always positive, and the order stays the same.', 'Add them up: 27.842.', 'Now divide each one by the sum. This is softmax.'],
    notes: 'Let a student try the simple way first: the sum is four, so three quarters, two quarters, and minus one quarter. A negative probability makes no sense. The exponential function fixes this, because e to any power is positive, even for negative scores. It also keeps the order, so the largest score still wins. And it is the same family as the sigmoid. With two classes softmax gives exactly the sigmoid of the difference between the two scores.',
    draw(s) {
      const Y = (k) => 260 + k * 85, X = [360, 620, 940]; s.t('score z', X[0], 165, 'm dim'); s.g(`<text class="m dim">e<tspan dy="-12" style="font-size:22px">z</tspan></text>`, { 2: { x: X[1], y: 165 } }); s.t('divide by 4', X[2], 165, 'm dim', 1, 2); s.t('divide by the sum', X[2], 165, 'm dim', 4); s.g('<path class="s n sl" d="M60,190H1190"/>');
      NAMES.forEach((t, k) => { s.t(t, 90, Y(k), `lg t${INK[k]}`); s.t(mini(RAW[k], 0), X[0], Y(k), 'lg m'); s.t(`${mini(RAW[k] * 25, 0)}%`, X[2], Y(k), `lg m ${k === 2 ? 'tb' : ''}`, 1, 2); s.t(EXP[k].toFixed(3), X[1], Y(k), 'lg m', 2); s.t(`${(EXP[k] / TOT * 100).toFixed(1)}%`, X[2], Y(k), `lg m t${INK[k]}`, 4); });
      s.g(`<path class="s n sl" d="M-90,-50H90"/><text class="lg m">${TOT.toFixed(3)}</text>`, { 3: { x: X[1], y: 525 } }); s.t('sum', 90, 525, 'bold', 3); s.g('<path class="s n sb" style="stroke-width:6" d="M-14,-14L14,14M14,-14L-14,14"/>', { 1: { x: X[2] + 110, y: Y(2) - 13 }, 2: { o: 0 } });
    },
  });

  S.push({
    id: 'play-with-softmax', title: 'Softmax: only the differences matter', steps: 3,
    say: ['The same scores: 3, 2 and −1. Every probability depends on all three scores.', 'Add 1 to every score. Nothing changes! Softmax sees only the differences.', 'Now move the scores. When one class goes up, the others must go down.'],
    notes: 'Ask before you click: what happens if every score grows by one? Most people expect a change. Then let someone play with the sliders. Try to make the three equal, and try to make one of them very sure. For those who like calculus: in the derivative, the slope of a class with its own score is s times one minus s, as in the sigmoid. But each class also depends on the scores of the other classes, and there the slope is minus the product of the two probabilities.',
    draw(s) {
      const cur = [...RAW], H = 330, base = 540, bars = NAMES.map((t, k) => { const x = 160 + k * 200, r = s.g(`<rect class="s ${INK[k]}" x="-60" width="120"/>`, { 0: { x, y: base } }).firstElementChild, v = s.g('<text class="lg m"></text>', { 0: { x, y: base } }).firstElementChild; s.t(t, x, base + 40, `m bold t${INK[k]}`); return [r, v]; }); s.g(`<path class="s n sl" d="M60,${base}H680"/>`);
      const ctl = s.html(`<div class="ctl" style="left:760px;top:220px;flex-direction:column;gap:34px">${NAMES.map((t) => range(t, t, -4, 6, 0, .1, 250)).join('')}</div>`), inp = [...ctl.querySelectorAll('input')];
      const draw = () => { const e = cur.map(Math.exp), t = e.reduce((a, b) => a + b, 0); bars.forEach(([r, v], k) => { const p = e[k] / t, h = p * H; r.setAttribute('y', -h); r.setAttribute('height', h); v.setAttribute('y', -h - 16); v.textContent = `${(p * 100).toFixed(1)}%`; }); vals.forEach((o, k) => { o.textContent = `${NAMES[k]}: ${mini(cur[k])}`; }); };
      const vals = NAMES.map((t, k) => s.g(`<text class="bold t${INK[k]}"></text>`, { 0: { x: 760 + k * 145, y: 470 } }).firstElementChild);
      inp.forEach((e, k) => { free(e); e.addEventListener('input', () => { cur[k] = +e.value; draw(); }); }); s.on((n, instant) => { const to = RAW.map((v) => v + (n > 0 ? 1 : 0)); inp.forEach((e, k) => { e.value = to[k]; e.disabled = n < 2; e.parentNode.style.opacity = n < 2 ? .5 : 1; }); glide(s, cur, to, 1000, draw, instant); });
    },
  });

  /* Fifteen invented patients: [probability of cancer from the model, 1 if really ill]. */
  const SICK = [[.03, 0], [.06, 0], [.1, 0], [.14, 0], [.17, 0], [.22, 1], [.27, 0], [.33, 0], [.37, 1], [.43, 0], [.56, 1], [.61, 0], [.7, 1], [.81, 1], [.93, 1]];
  S.push({
    id: 'choose-the-limit', title: 'Threshold: you choose where to cut', steps: 3,
    say: ['A model gives each patient a chance of cancer. We cut at 50%, and two ill patients are sent home.', 'Move the limit to 20%. Now every ill patient sees a doctor, and so do four healthy ones.', 'Which mistake costs more? The answer sets the limit, not the model. Move it yourself.'],
    notes: 'This is one of the best things about a probability. The perceptron would only say yes or no. Here I can decide. If the chance of cancer is 20 percent, would you send this person home? I would not. A healthy person who sees a doctor loses an hour, but an ill person who is sent home may lose much more. For spam it is the other way around, because losing an important email is worse than seeing one advertisement. We will study this properly in the lecture about measuring classification models. The patients are invented.',
    draw(s) {
      const X = (p) => 110 + p * 1040, y0 = 350; s.g(`<path class="s n sl" d="M${X(0)},${y0}H${X(1)}"/>${[0, .5, 1].map((p) => `<text class="sm m dim" x="${X(p)}" y="${y0 + 100}">${p * 100}%</text>`).join('')}`);
      const send = s.g(`<rect style="fill:var(--bf);opacity:.55" y="${y0 - 62}" height="124"/>`).firstElementChild; SICK.forEach(([p, l]) => s.g(l ? '<rect class="s b" x="-15" y="-15" width="30" height="30"/>' : '<circle class="s a" r="15"/>', { 0: { x: X(p), y: y0 } }));
      s.g('<circle class="s a" r="15"/><text x="28" y="9">healthy</text><rect class="s b" x="185" y="-15" width="30" height="30"/><text x="230" y="9">ill</text>', { 0: { x: 125, y: 165 } });
      const bar = s.g(`<rect x="-45" y="${y0 - 110}" width="90" height="190" fill="transparent"/><path class="s n" style="stroke-width:6" d="M0,${y0 - 85}V${y0 + 65}"/><text class="lg m" y="${y0 - 102}"></text>`), lab = bar.querySelector('text'); const doctor = s.t('to the doctor', 1150, 255, 'e bold tb').firstElementChild;
      const m = s.g('<text class="lg tb"></text>', { 0: { x: 110, y: 540 } }).firstElementChild, h = s.g('<text class="lg ta"></text>', { 0: { x: 600, y: 540 } }).firstElementChild, cur = [.5];
      const draw = () => { const [t] = cur; send.setAttribute('x', X(t)); send.setAttribute('width', Math.max(0, X(1.03) - X(t))); bar.style.transform = `translate(${X(t)}px,0px)`; lab.textContent = `${Math.round(t * 100)}%`; doctor.setAttribute('y', t > .74 ? -54 : 0); m.textContent = `ill, sent home: ${SICK.filter(([p, l]) => l && p < t).length}`; h.textContent = `healthy, to the doctor: ${SICK.filter(([p, l]) => !l && p >= t).length}`; };
      s.drag(bar, (x) => { if (s.step < 2) return; cur[0] = Math.max(0, Math.min(1, Math.round((x - X(0)) / 10.4) / 100)); draw(); }); s.on((n, instant) => { bar.classList.toggle('grab', n === 2); glide(s, cur, [n ? .2 : .5], 1300, draw, instant); });
    },
  });
})();
