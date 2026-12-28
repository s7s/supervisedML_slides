/* The exact answer, then the review. */
(() => {
  const S = window.SCENES, { HOMES, AX, small, range, free } = LR, sum = (a) => a.reduce((t, v) => t + v, 0);

  S.push({
    part: 'The exact answer', icon: '<path class="s n" style="stroke-width:5" d="M-44,-34Q0,72 44,-34"/><path class="s n sa" style="stroke-width:5" d="M0,-42V6m-10,-12l10,12l10,-12"/><circle class="solid-a" cy="19" r="9"/>', lead: 'We can walk down step by step. Can we also jump to the bottom?',
    id: 'cost-shapes', title: 'Cost shapes: one bowl or many valleys', steps: 4,
    say: ['Linear regression with MSE always gives a bowl. Start anywhere, and you reach the same lowest error.', 'Many other models have a cost with hills, valleys and flat places.', 'Now the start matters. We may stop in a valley that is not the lowest, or get stuck where it is flat.', 'Even a bowl can have a flat bottom, if we have too few houses or two features that repeat each other.'],
    notes: 'With linear regression and the mean square error, we do not worry about where we start. The shape is always a bowl. When the model is not linear, as in neural networks, the shape can have many valleys. We may reach a local minimum, or a plateau where the slope is almost zero. It can happen, but it is not a rule, and some non-linear models still have a bowl, such as logistic regression in lecture 4. If the features repeat each other, many different weights give the same lowest error.',
    draw(s) {
      const F = [(x) => 1.05 * x * x, (x) => .75 + 2.4 * Math.max(0, -x - .6) ** 2 - .4 * Math.exp(-(((x + .55) / .17) ** 2)) - .68 * Math.exp(-(((x - .1) / .2) ** 2)), (x) => 1.9 * Math.max(0, Math.abs(x) - .32) ** 2];
      const to = (c, f) => (x) => [c + x * 235, 520 - f(x) * 330], curve = (c, f) => 'M' + Array.from({ length: 81 }, (_, i) => to(c, f)(-1 + i / 40).map((v) => v.toFixed(1)).join()).join('L');
      const roll = (f, x, n = 400) => { const p = [x]; for (let i = 0; i < n; i++) { x -= .012 * (f(x + 1e-4) - f(x - 1e-4)) / 2e-4; p.push(x); } return p; };
      s.g(`<path class="s n" style="stroke-width:5" d="${curve(330, F[0])}"/>`, { 0: {}, 3: { o: 0 } }); s.g(`<path class="s n" style="stroke-width:5" d="${curve(330, F[2])}"/>`, { 3: {} }); s.g(`<path class="s n" style="stroke-width:5" d="${curve(950, F[1])}"/>`, { 1: {} });
      s.t('linear regression', 330, 580, 'm bold'); s.t('many other models', 950, 580, 'm bold', 1); s.g('<path class="s n sa" style="stroke-width:12" d="M262,520H398"/>', { 3: {} });
      const L = [[330, 0, -.95], [330, 0, -.4], [330, 0, .8], [950, 1, -.97], [950, 1, -.14], [950, 1, .8]].map(([c, f, x], i) => ({ c, f, p: roll(F[f], x), e: s.g('<circle class="solid-b" r="13"/>', { [f]: {} }), i }));
      const cur = [0, 0], place = () => L.forEach(({ c, f, p, e }) => { const q = cur[f], [x, y] = to(c, F[f])(p[Math.round(q * (p.length - 1))]); e.style.transition = 'opacity .5s'; e.style.transform = `translate(${x}px,${y - 13}px)`; });
      s.on((n, instant) => { L.forEach(({ f, e }) => { e.style.opacity = n < f || (n === 3 && !f) ? 0 : 1; }); if (!n) cur[0] = 0; Plot.glide(s, cur, [n ? 1 : instant ? 0 : 1, n >= 2 ? 1 : 0], 2200, place, instant); });
      s.arrive(() => { if (s.step === 0) { cur[0] = 0; Plot.glide(s, cur, [1, 0], 2600, place, false); } });
    },
  });

  /* Eight invented houses. The first four are the ones from the scaling example. */
  const ROWS = [[2104, 5, 1, 45], [1416, 3, 2, 40], [1534, 3, 2, 30], [852, 2, 1, 36], [1940, 4, 1, 20], [1200, 3, 1, 15], [2300, 4, 2, 10], [1000, 2, 2, 50]];
  const RH = 44, TOP = 208, bracket = (x1, x2, y1, y2) => `<path class="s n" d="M${x1 + 12},${y1}H${x1}V${y2}H${x1 + 12}M${x2 - 12},${y1}H${x2}V${y2}H${x2 - 12}"/>`;
  const sub = (v, i) => `${v}<tspan dy="8" style="font-size:.65em">${i}</tspan>`;

  S.push({
    tight: true, id: 'matrix-form', title: 'Matrix form: all the houses at once', steps: 4,
    say: ['One house is a row of features. Multiply each feature by its weight, add them up, and add the bias.', 'Put all the houses under each other. This is the matrix X.', 'One multiplication now gives every prediction.', '8 houses and 4 features: X is 8 × 4, W is 4 × 1, and the answer is 8 × 1.'],
    notes: 'We have many features now, so let us write it in a compact way. Each row is one house, one data sample. Each column is one feature, and every feature has its own weight. Row times column gives one prediction. When we put all the rows together, we write X times W plus b equals the predictions. The computer does this much faster than a loop over the houses. The houses are invented.',
    draw(s) {
      const C = [130, 250, 340, 430], y = (i) => TOP + i * RH;
      ['Size', 'Beds', 'Floors', 'Age'].forEach((t, i) => s.t(t, C[i], 165, 'sm m dim'));
      ROWS.forEach((r, i) => s.g(r.map((v, c) => `<text class="m" x="${C[c]}">${v}</text>`).join(''), { [i ? 1 : 0]: { x: 0, y: y(i) } }, { d: i * 60 }));
      s.g(bracket(75, 480, TOP - 30, y(0) + 14), { 0: {}, 1: { o: 0 } }); s.g(bracket(75, 480, TOP - 32, y(7) + 16), { 1: {} });
      s.t('×', 530, 300, 'lg m'); s.g(bracket(570, 670, TOP - 32, y(3) + 16) + [1, 2, 3, 4].map((v, i) => `<text class="m bold ta" x="620" y="${y(i)}">${sub('w', v)}</text>`).join(''));
      s.t('+ b', 735, 300, 'lg m tc'); s.t('=', 815, 300, 'lg m');
      s.g(`<text class="m bold" x="920" y="${y(0)}">${sub('p̂', 1)}</text>`); s.g(ROWS.slice(1).map((_, i) => `<text class="m bold" x="920" y="${y(i + 1)}">${sub('p̂', i + 2)}</text>`).join(''), { 2: {} });
      s.g(bracket(860, 980, TOP - 30, y(0) + 14), { 0: {}, 2: { o: 0 } }); s.g(bracket(860, 980, TOP - 32, y(7) + 16), { 2: {} });
      s.t('X W + b = P̂', 1135, 310, 'lg m', 2);
      s.g('<text class="m bold" x="278">8 × 4</text><text class="m bold" x="920">8 × 1</text>', { 3: { x: 0, y: 580 } }); s.t('4 × 1', 620, y(3) + 58, 'm bold', 3);
    },
  });

  S.push({
    id: 'bias-as-a-weight', title: 'Bias as a weight: a column of ones', steps: 3,
    say: ['The bias stands alone, and that makes the formula longer.', 'Give it its own feature, which is always 1. Now the bias is a weight like the others.', 'So the whole model becomes one multiplication: X W = P̂.'],
    notes: 'The bias is not attached to any feature, so we must always write plus b. Here is a small trick. Add a column of ones to X, and put the bias on top of the weights. One times b is b, so nothing has changed, but now we have only one multiplication. You will do this in the notebook: do not forget to add the ones to the features.',
    draw(s) {
      const C = [130, 250, 340, 430], y = (i) => TOP + i * RH;
      s.g(ROWS.map((r, i) => r.map((v, c) => `<text class="m" x="${C[c]}" y="${y(i)}">${v}</text>`).join('')).join(''), { 0: { x: 40 }, 1: { x: 90 } });
      s.g(bracket(75, 480, TOP - 32, y(7) + 16), { 0: { x: 40 }, 1: { o: 0 } }); s.g(bracket(75, 570, TOP - 32, y(7) + 16), { 1: {} });
      s.g(ROWS.map((_, i) => `<text class="m bold tc" y="${y(i)}">1</text>`).join(''), { 0: { x: 20, o: 0 }, 1: { x: 125, o: 1 } });
      s.t('×', 620, 320, 'lg m');
      s.g([1, 2, 3, 4].map((v, i) => `<text class="m bold ta" y="${y(i)}">${sub('w', v)}</text>`).join(''), { 0: { x: 710, y: 0 }, 1: { y: RH } });
      s.g(bracket(660, 760, TOP - 32, y(3) + 16), { 0: {}, 1: { o: 0 } }); s.g(bracket(660, 760, TOP - 32, y(4) + 16), { 1: {} });
      s.t('+', 805, 320, 'lg m', 0, 1); s.g('<text class="lg m tc">b</text>', { 0: { x: 850, y: 320 }, 1: { x: 710, y: y(0), k: .7 } });
      s.t('=', 905, 320, 'lg m'); s.g(bracket(950, 1060, TOP - 32, y(7) + 16) + ROWS.map((_, i) => `<text class="m bold" x="1005" y="${y(i)}">${sub('p̂', i + 1)}</text>`).join(''));
      s.t('X W = P̂', 1162, 320, 'lg m', 2);
    },
  });

  S.push({
    id: 'normal-equation', title: 'Normal equation: jump to the bottom', steps: 5,
    say: ['Gradient descent takes many steps to reach the bottom.', 'But we know something about the bottom: the slope there is zero.', 'Written for all the weights at once, zero slope gives this equation.', 'Solve it for W, and we land on the best weights in one jump. This is the normal equation.', 'It needs enough houses. Five unknowns (four weights and a bias) cannot be found from only four houses.'],
    notes: 'For linear regression we do not have to walk. At the lowest point the slope is zero, so we write the derivative, set it to zero, and solve for W. Usually no line passes through all the houses, so we are not solving X W equals P. We look for the point where the slope of the error is zero. The part in front of P is called the pseudo-inverse. The inverse exists only when there are enough houses and no feature repeats another. When it does not exist, a more general pseudo-inverse still gives an answer.',
    draw(s) {
      const X = (t) => 330 + t * 230, Y = (t) => 520 - t * t * 330, curve = 'M' + Array.from({ length: 61 }, (_, i) => -1.05 + i * .035).map((t) => `${X(t).toFixed(1)},${Y(t).toFixed(1)}`).join('L');
      s.g(`<path class="s n" style="stroke-width:5" d="${curve}"/>`);
      const T = Array.from({ length: 11 }, (_, i) => -.98 * .74 ** i); s.g(T.map((t) => `<circle class="s b" r="9" cx="${X(t)}" cy="${Y(t)}"/>`).join(''), { 0: {}, 3: { o: .25 } });
      s.g('<path class="s n sa" style="stroke-width:7" d="M225,520H435"/>', { 1: {} }); s.t('slope = 0', 330, 568, 'm bold ta', 1);
      s.pen(`M${X(-.98) + 14},${Y(-.98) - 8}C${X(-.4)},120 ${X(0)},220 ${X(0)},492m-12,-15l12,15l12,-15`, 3, 'sa');
      const eq = (t, y, n) => s.g(`<text class="lg">${t}</text>`, { [n]: { x: 660, y }, ...(n < 3 ? { 3: { o: .45 } } : {}) });
      eq('Xᵀ (X W − P) = 0', 200, 1); eq('Xᵀ X W = Xᵀ P', 290, 2); eq('<tspan style="fill:var(--a)">W = (Xᵀ X)⁻¹ Xᵀ P</tspan>', 390, 3);
      s.g('<path class="s n sl" d="M0,0V16H208V0"/><text class="m dim" x="104" y="52">pseudo-inverse</text>', { 3: { x: 752, y: 412 } });
      s.t('4 houses, 5 unknowns: no', 660, 520, 'bold tb', 4); s.t('8 houses, 5 unknowns: yes', 660, 562, 'bold ta', 4);
    },
  });

  S.push({
    id: 'which-one', title: 'Gradient descent or normal equation?', steps: 4,
    say: ['Both find the same line. So why not always jump? Count the multiplications for 10,000 houses.', 'With few features, the jump costs much less.', 'With many features it becomes very expensive. Move the slider and find where they change places.', 'In scikit-learn, LinearRegression gives the exact answer and SGDRegressor walks down step by step.'],
    notes: 'If the normal equation is so nice, why do we need gradient descent? Because of the inverse. Its cost grows with the cube of the number of features, and it also needs all the data together in memory. Gradient descent grows slowly with the number of features. The other reason is that the normal equation works for linear regression, but not for most other models, and gradient descent works for all of them. The numbers here are rough: 100 passes over the data for gradient descent.',
    draw(s) {
      const N = 1e4, word = (v) => (v >= 1e12 ? `${(v / 1e12).toFixed(1)} trillion` : v >= 1e9 ? `${(v / 1e9).toFixed(1)} billion` : `${Math.round(v / 1e6).toLocaleString('en')} million`);
      const rows = [['Normal equation', 230, 'a', 'LinearRegression'], ['Gradient descent', 390, 'b', 'SGDRegressor']].map(([t, y, c, code]) => { s.t(t, 90, y - 22, 'bold'); const bar = s.g(`<rect class="s ${c}" width="1000" height="56"/>`, { 0: { x: 90, y } }).firstElementChild, num = s.g('<text class="bold"></text>', { 0: {} }); s.g(`<text class="e bold t${c}" style="font-family:Consolas,monospace">${code}</text>`, { 3: { x: 1190, y: y - 22 } }); return { bar, num, y }; });
      const ctl = s.html(`<p class="ctl" style="left:90px;top:500px">${range('d', 'Features', 0, 100, 10, 1, 460)}<b></b></p>`), input = ctl.querySelector('input'), out = ctl.querySelector('b'); free(input);
      const cur = [10], features = (v) => Math.round(10 ** (v / 100 * 3 + 1) / (v < 34 ? 5 : 10)) * (v < 34 ? 5 : 10);
      const draw = () => { const d = features(cur[0]), v = [N * d * d + d ** 3, 200 * N * d], top = Math.max(...v); out.textContent = d.toLocaleString('en'); rows.forEach(({ bar, num, y }, i) => { const w = Math.max(3, 760 * v[i] / top); bar.setAttribute('width', w); num.style.transition = 'none'; num.style.transform = `translate(${90 + w + 18}px,${y + 38}px)`; num.firstElementChild.textContent = word(v[i]); }); };
      input.addEventListener('input', () => { cur[0] = +input.value; draw(); });
      s.on((n, instant) => { const to = [43, 0, 85, 85][n]; input.value = to; Plot.glide(s, cur, [to], 1400, draw, instant); });
    },
  });

  /* ---- Review ---- */
  S.push({
    part: 'Review', lead: 'That was the last new idea. Let us practise, then see what stays with us.', icon: '<path class="s n sa" style="stroke-width:10" d="M-26,0L-8,20L28,-22"/>',
    id: 'practice-notebook', title: 'Practice: finish the notebook', steps: 1,
    notes: 'Go back to the same notebook and finish the second half. Write the RMSE function, and plot how the error goes down. Then do the same job with scikit-learn, and compare the numbers with yours. Then write the normal equation, and do not forget the column of ones. At the end there is a real example, the fuel consumption of cars, with one feature, then many features, then scaled features. Compare the three results.',
    draw(s) {
      s.say.remove();
      s.html(`<ul class="fill" style="position:absolute;left:60px;right:60px;top:140px"><li style="margin-bottom:38px"><a href="https://colab.research.google.com/github/s7s/machine_learning_1/blob/master/linear_regression/Coding_linear_regression.ipynb" target="_blank" rel="noopener" style="font-size:44px;font-weight:700;letter-spacing:-.02em">Open the notebook in Colab</a><br>Continue where you stopped.</li>${['<b>5. RMSE.</b> Write it, and watch it go down.', '<b>6. scikit-learn.</b> Compare its line with yours.', '<b>7. The normal equation.</b> Remember the column of ones.', '<b>8. Real cars.</b> Predict fuel use, with and without scaling.'].map((t) => `<li style="margin-bottom:22px;font-size:34px">${t}</li>`).join('')}</ul>`);
    },
  });

  const QUIZ = [
    ['The line is too high for this house, and the house has 3 rooms. What should the slope do?', ['Go up', 'Go down'], [1], 'The house is below the line and r is positive, so p − p̂ is negative and the slope goes down.'],
    ['The error gets larger after every step. What would you change first?', ['A smaller η', 'More steps'], [0], 'The steps jump over the bottom. More steps would only make it worse.'],
    ['You want to tell a client how wrong the prices usually are.', ['MSE', 'RMSE'], [1], 'RMSE is in dollars. MSE is in dollars squared.'],
    ['You update the weights after every 32 houses, out of 10,000.', ['Mini-batch', 'Stochastic'], [0], 'A small group for each step is a mini-batch. Stochastic uses a single house.'],
    ['The number of epochs is…', ['A parameter', 'A hyperparameter'], [1], 'We choose it before training. Training finds the parameters, the weights and the bias.'],
    ['You have 50 features and 5,000 houses.', ['Normal equation', 'Gradient descent'], [0, 1], 'Both work. With only 50 features, the normal equation is fast and has no learning rate to choose.'],
  ];
  S.push({
    id: 'check-yourself', title: 'Quiz: check yourself', steps: QUIZ.length,
    notes: 'Let the room answer before you click a choice. The clicker moves to the next question. For the last question both answers can be right, so ask people to explain why they picked theirs. That explanation matters more than the answer.',
    draw(s) {
      const box = s.html('<div class="fill" style="position:absolute;left:60px;top:150px;width:1120px"><p class="q" style="font-size:54px;line-height:1.15;font-weight:700;letter-spacing:-.025em;min-height:190px;text-wrap:balance"></p><p class="ctl" style="position:static;gap:60px;font-size:40px"><button type="button"></button><button type="button"></button></p><p class="f" aria-live="polite" style="margin-top:44px;font-size:32px;min-height:90px;max-width:1000px"></p></div>');
      const [q, f, bs] = [box.querySelector('.q'), box.querySelector('.f'), [...box.querySelectorAll('button')]];
      const count = s.html('<p class="count" style="position:absolute;right:60px;top:48px;color:var(--dim)"></p>');
      s.say.remove();
      bs.forEach((b, i) => b.addEventListener('click', () => {
        const [, , right, why] = QUIZ[s.step], ok = right.includes(i);
        bs.forEach((c, j) => c.setAttribute('aria-pressed', j === i));
        f.innerHTML = `<b style="color:var(${ok ? '--a' : '--b'})">${right.length > 1 ? 'It depends.' : ok ? 'Yes.' : 'Not quite.'}</b> `; f.append(why);
      }));
      s.on((n) => { q.textContent = QUIZ[n][0]; f.textContent = ''; count.textContent = `${n + 1} of ${QUIZ.length}`; bs.forEach((b, i) => { b.textContent = QUIZ[n][1][i]; b.setAttribute('aria-pressed', 'false'); }); });
    },
  });

  S.push({
    id: 'summary', title: 'Summary: what to take with you', steps: 6,
    say: ['Linear regression is a line with a weight for each feature and one bias.', 'It learns by small moves: pick a house, and bring the line closer.', 'A cost tells the machine how bad the line is, and a metric tells us.', 'Gradient descent walks against the slope, with one house, a few, or all of them.', 'The learning rate must fit, and scaled features make that easier.', 'For linear regression we can also jump to the answer with the normal equation.'],
    notes: 'Let us collect what we have. Weights and bias, and how they become the slope and the intercept. The tricks, and why the steps are small. How to measure a model, and the difference between a cost and a metric. Gradient descent and its three types. Parameters and hyperparameters, the learning rate and scaling. And the normal equation. Next time the data will not follow a straight line: polynomial regression, and the challenges that every model faces. Please tell me what was too fast and what was clear.',
    draw(s) {
      const X = (i) => 230 + (i % 3) * 410, Y = (i) => (i < 3 ? 215 : 440), h = (x, y) => `<g transform="translate(${x},${y}) scale(.42)">${small}</g>`, bowl = '<path class="s n" style="stroke-width:4.500" d="M-95,-62Q0,130 95,-62"/>', dot = (x, c = 'solid-b', r = 9) => `<circle class="${c}" r="${r}" cx="${x}" cy="${(-62 + 96 * (1 - (x / 95) ** 2)).toFixed(1)}"/>`;
      const art = [
        `<path class="s n" style="stroke-width:5" d="M-110,48L110,-52"/>${h(-80, 20)}${h(-25, 22)}${h(30, -28)}${h(80, -24)}`,
        `<path class="s n dash" d="M-110,38L110,18"/><path class="s n sa" style="stroke-width:5" d="M-110,34L110,-26"/>${h(70, -56)}`,
        '<path class="s n" style="stroke-width:5" d="M-110,40L110,-30"/><rect class="s b" x="-70" y="-15" width="42" height="42"/><rect class="s b" x="30" y="-5" width="30" height="30"/>',
        `${bowl}${dot(-85)}${dot(-58)}${dot(-34)}${dot(-14)}${dot(0, 'solid-a', 11)}`,
        '<ellipse class="s n sl" rx="105" ry="22" cx="-20" cy="-36"/><path class="s n sb" d="M-110,-42L-85,-30L-60,-40L-40,-34"/><circle class="s n sl" r="40" cx="60" cy="30"/><path class="s n sa" style="stroke-width:5" d="M34,4L60,30"/>',
        `${bowl}<path class="s n sa" style="stroke-width:5" d="M-80,-52C-50,-90 0,-60 0,14m-9,-12l9,12l9,-12"/>${dot(0, 'solid-a', 11)}`,
      ];
      ['Weights and one bias', 'Small moves', 'Cost and metric', 'Walk down the slope', 'Learning rate and scale', 'Or jump'].forEach((t, i) => s.g(`${art[i]}<text class="m bold" y="108">${t}</text>`, { [i]: { x: X(i), y: Y(i) } }));
    },
  });
})();
