/* Measuring the error, then gradient descent. */
(() => {
  const S = window.SCENES, { HOMES, VILLAGE, AX, small, range, free } = LR;
  const n0 = (v) => Math.round(v).toLocaleString('en');
  const BEST = Plot.fit(VILLAGE), BAD = [-35, 430], miss = (pts, m, b) => pts.map(([r, p]) => m * r + b - p), sum = (a) => a.reduce((t, v) => t + v, 0);

  S.push({
    part: 'Measuring the error', icon: `<path class="s n" style="stroke-width:5" d="M-46,24L46,-24"/><path class="s n sb" style="stroke-width:5" d="M-22,11V-24M18,-9V26"/><circle class="ink" cx="-22" cy="-28" r="7"/><circle class="ink" cx="18" cy="30" r="7"/>`, lead: 'The line moves closer. But how good is it? We need a number.',
    id: 'absolute-error', title: 'Absolute error: add up the distances', steps: 4,
    say: ['Two lines for the same houses. Which one is better, and how would you prove it?', 'Measure the distance from each house to the line.', 'Lay the distances end to end. The shorter total is the better line.', 'This is the absolute error. We drop the signs, or the pluses and minuses would cancel.'],
    notes: 'Everybody can see which line is better. But with many features we cannot draw anything, so we need a number that says how bad the model is. The simplest idea is to measure how far each house is from the line and add the distances. A bad model has a large total. We use the absolute value, because one house above the line and one below should not cancel each other.',
    draw(s) {
      [[90, BAD, 'sb'], [710, BEST, 'sa']].forEach(([x, line, c]) => {
        const g = Plot.axes(s, { ...AX, x, y: 125, w: 480, h: 300, xt: [], yt: [], xl: '', yl: 'Price' }); g.line().set(...line);
        VILLAGE.forEach(([r, p]) => s.g(small, { 0: { x: g.X(r), y: g.Y(p), k: .45 } }));
        const err = miss(VILLAGE, ...line).map((e) => Math.abs(e) * .6); let at = x;
        VILLAGE.forEach(([r, p], i) => { s.g(`<path class="s n ${c}" style="stroke-width:8;stroke-linecap:butt" d="M0,0V${-err[i].toFixed(1)}"/>`, { 1: { x: g.X(r), y: Math.max(g.Y(p), g.Y(line[0] * r + line[1])) }, 2: { x: at, y: 490, r: 90 } }, { d: i * 60 }); s.g('<path class="s n" d="M0,-12V12"/>', { 2: { x: at + err[i], y: 490 } }, { d: 500 }); at += err[i]; });
        s.t(`${n0(sum(miss(VILLAGE, ...line).map(Math.abs)))}`, x, 560, 'lg ' + (c === 'sb' ? 'tb' : 'ta'), 3);
      });
      s.g('<text class="lg m">Σ |p̂ − p|</text>', { 3: { x: 400, y: 560 } });
    },
  });

  S.push({
    id: 'square-error', title: 'Square error: add up the squares', steps: 4,
    say: ['Start with the same distances.', 'Turn each distance into a square, and add up the areas. This is the square error.', 'With a bad line the squares grow fast. One big mistake counts more than many small ones.', 'Drag the two ends of the line. How small can you make the total?'],
    notes: 'The second idea is to square each difference and add the squares. You can see them as real squares on the graph. A mistake that is twice as large gives a square four times as large, so this error cares a lot about big mistakes. There is no sign problem here, because a square is never negative. Let the students try to find the smallest total by hand. The machine will do the same thing in the next topic. The points are invented.',
    draw(s) {
      const g = Plot.axes(s, { ...AX, y: 130, w: 700, h: 440, xt: [], yt: [], yl: 'Price' }), boxes = s.g('', { 0: { o: 0 }, 1: { o: 1 } }), gaps = g.gaps('sb', { 0: {}, 1: { o: 0 } }), line = g.line();
      VILLAGE.forEach(([r, p]) => s.g(small, { 0: { x: g.X(r), y: g.Y(p), k: .45 } }));
      const ends = [.5, 7.5].map((r) => [r, s.g('<circle r="46" fill="transparent"/><circle class="s a" r="14"/>', { 3: {} })]), best = sum(miss(VILLAGE, ...BEST).map((e) => e * e));
      s.t('total of the squares', 860, 220, 'dim', 1); const num = s.g('<text class="lg"></text>', { 1: { x: 860, y: 272 } }).firstElementChild, tip = s.g('<text class="bold ta"></text>', { 3: { x: 860, y: 340 } }).firstElementChild; s.t('Σ (p̂ − p)²', 860, 460, 'lg', 1);
      const cur = [...BEST];
      const draw = () => {
        const [m, b] = cur; line.set(m, b); gaps.set(VILLAGE, m, b);
        boxes.innerHTML = VILLAGE.map(([r, p]) => { const y1 = g.Y(p), y2 = g.Y(m * r + b), h = Math.abs(y1 - y2), left = r > 4 ? h : 0; return `<rect class="s b" style="fill-opacity:.55;stroke-width:2.5" x="${g.X(r) - left}" y="${Math.min(y1, y2)}" width="${h}" height="${h}"/>`; }).join('');
        const t = sum(miss(VILLAGE, m, b).map((e) => e * e)); num.textContent = n0(t); tip.textContent = t < best * 1.02 ? 'You found the best line!' : `best possible: ${n0(best)}`;
        ends.forEach(([r, e]) => { e.style.transition = 'none'; e.style.transform = `translate(${g.X(r)}px,${g.Y(m * r + b)}px)`; });
      };
      ends.forEach(([r, e], i) => s.drag(e, (x, y) => { const v = Math.max(20, Math.min(480, (g.Y(0) - y) / (g.Y(0) - g.Y(1)))), [q] = ends[1 - i], w = cur[0] * q + cur[1]; cur[0] = (v - w) / (r - q); cur[1] = v - cur[0] * r; draw(); }));
      s.on((n, instant) => Plot.glide(s, cur, n === 2 ? [-20, 380] : n === 3 ? [5, 330] : BEST, 1200, draw, instant));
    },
  });

  S.push({
    id: 'mse-and-rmse', title: 'MSE and RMSE: the average, back in dollars', steps: 5,
    say: ['Our house data and the line 100 + 50 × rooms. These are the six errors, in thousands of dollars.', 'Square them and add them up.', 'More houses give a bigger total, so divide by the number of houses. This is the mean square error.', 'But “dollars squared” has no meaning. Take the square root and we are back in dollars.', 'So a typical error is about $5,000. It is not a limit: one house is wrong by 7.'],
    notes: 'If I test one model on a hundred houses and another on a thousand, the second total is bigger only because there are more houses. The mean removes that effect. For a fair comparison, both models should still be tested on the same houses. Then there is the unit. What is a dollar squared? It means nothing. So we take the root, and we can say this to a client: a typical error is about five thousand dollars.',
    draw(s) {
      const E = miss(HOMES, 50, 100), X = (i) => 210 + i * 172;
      s.g('<path class="s n sl" d="M110,200H1170"/>');
      E.forEach((e, i) => {
        s.g(`<rect class="s b" x="-22" width="44" y="${e > 0 ? -e * 8 : 0}" height="${Math.abs(e) * 8}"/>`, { 0: { x: X(i), y: 200 } }, { d: i * 60 });
        s.t(`${e > 0 ? '+' : '−'}${Math.abs(e)}`, X(i) + 34, e > 0 ? 180 : 238, 'bold');
        s.t(e * e, X(i), 325, 'lg m tb', 1);
        if (i) s.t('+', (X(i) + X(i - 1)) / 2, 322, 'm', 1);
      });
      s.g('<text class="xl m">159</text>', { 1: { x: 220, y: 470 } }); s.g('<text class="m">Σ (p̂ − p)²</text>', { 1: { x: 220, y: 530 } });
      s.t('÷ 6', 425, 455, 'lg m dim', 2); s.g('<text class="xl m">26.5</text>', { 2: { x: 640, y: 470 } }); s.g('<text class="m"><tspan style="font-weight:700">MSE</tspan>, dollars squared</text>', { 2: { x: 640, y: 530 } });
      s.t('√', 855, 455, 'lg m dim', 3); s.g('<text class="xl m ta">5.1</text>', { 3: { x: 1050, y: 470 } }); s.g('<text class="m"><tspan style="font-weight:700">RMSE</tspan>, dollars</text>', { 3: { x: 1050, y: 530 } });
      s.g('<circle class="s n" r="62"/>', { 4: { x: X(4) + 16, y: 220 } });
    },
  });

  S.push({
    id: 'cost-or-metric', title: 'Cost or metric: one to train, one to report', steps: 4,
    say: ['The absolute error has a sharp corner. Its slope is the same everywhere, then jumps at zero.', 'The square error is smooth. Its slope gets smaller near the bottom, which tells us we are close.', 'The cost function is what the machine makes smaller while it trains, so it needs a helpful slope.', 'The metric is what we tell people. It needs a clear meaning, like dollars.'],
    notes: 'Why do we need more than one error? The absolute error is enough to measure how bad we are. But for training we will use the derivative, and the square has a nicer one. The absolute error is a continuous function, but at zero it has a corner, so it has no derivative at that one point. A cost function always says how bad the model is, and training makes it smaller. A metric is for people, and it can be good or bad, like accuracy in classification. Sometimes the same function does both jobs.',
    draw(s) {
      const sq = (x) => `M${x - 210},220Q${x},840 ${x + 210},220`;
      s.g(`<path class="s n sl" d="M110,530H550"/><path class="s n" style="stroke-width:6" d="M120,220L330,530L540,220"/><text class="lg m" x="330" y="165">Absolute error</text>`, { 0: {}, 2: { o: 0 } });
      s.g('<path class="s n sb" style="stroke-width:9" d="M150,264L225,375M435,375L510,264"/><circle class="s n sb" r="26" cx="330" cy="530"/>', { 0: {}, 2: { o: 0 } });
      s.g(`<path class="s n sl" d="M730,530H1170"/><path class="s n" style="stroke-width:6" d="${sq(950)}"/><text class="lg m" x="950" y="165">Square error</text>`, { 1: {}, 2: { o: 0 } });
      const at = (t) => { const u = t / 210 * .5 + .5, y = (1 - u) ** 2 * 220 + 2 * u * (1 - u) * 840 + u * u * 220, k = (2 * (1 - u) * 620 - 2 * u * 620) / 420; return [950 + t, y, k]; };
      s.g(`<path class="s n sb" style="stroke-width:9" d="${[-170, -95, 0].map((t) => { const [x, y, k] = at(t), d = 38 / Math.hypot(1, k); return `M${x - d},${y - d * k}L${x + d},${y + d * k}`; }).join('')}"/>`, { 1: {}, 2: { o: 0 } });
      s.g(`${Pic.robot}`, { 2: { x: 330, y: 290, k: 1.9 } }); s.t('Cost', 330, 460, 'lg m ta', 2); s.t('MSE: make it smaller', 330, 510, 'm', 2); s.t('for the machine', 330, 550, 'm dim', 2);
      s.g(Pic.person('b'), { 3: { x: 950, y: 290, k: 1.9 } }); s.t('Metric', 950, 460, 'lg m tb', 3); s.t('RMSE: about $5,000 off', 950, 510, 'm', 3); s.t('for people', 950, 550, 'm dim', 3);
    },
  });

  /* ---- Gradient descent ---- */
  /* The square error of the house data when only the slope changes. */
  const B0 = Plot.fit(HOMES)[1], M0 = Plot.fit(HOMES)[0], A = sum(HOMES.map(([r]) => r * r)) / 6, cost = (m) => A * (m - M0) ** 2;
  const SLOPE = { xs: [0, 100], ys: [0, 60000], xl: 'weight m', yl: 'Error' };
  const bowl = (g) => 'M' + Array.from({ length: 81 }, (_, i) => i * 1.25).map((m) => `${g.X(m).toFixed(1)},${g.Y(cost(m)).toFixed(1)}`).join('L');

  S.push({
    part: 'Gradient descent', icon: '<path class="s n" style="stroke-width:5" d="M-44,-34Q0,72 44,-34"/><circle class="solid-b" cx="-27" cy="1" r="10"/><path class="s n sb" d="M-14,20l10,8m-13,2l13,-2l-4,-12"/>', lead: 'We can measure the error. Now we use it to find the best line.',
    id: 'walk-down-in-the-dark', title: 'Gradient descent: walk down in the dark', steps: 5,
    say: ['You are on a mountain at night, and you want to reach the lowest point. You cannot see it.', 'You can feel the ground around your feet. Which way goes down?', 'Take a step that way, and feel again.', 'Repeat.', 'When no direction goes down, you have arrived. The height is the error, and each step changes the weights.'],
    notes: 'Imagine you are on a mountain in complete darkness and you want to go down. You cannot see the valley. But you can put your foot out and feel which direction goes down the most. You take one step there, and you check again. In the end you reach a place where every direction goes up. We do exactly this. The height of the mountain is the error, and where we stand is the value of the weights.',
    draw(s) {
      const G = (x) => (x < 300 ? 190 + (300 - x) * .55 : x < 930 ? 365 - 175 * Math.cos(Math.PI * (x - 300) / 630) : 540 - 120 * (1 - Math.cos(Math.PI * (x - 930) / 500)) * .9);
      const path = (a, b) => 'M' + Array.from({ length: 41 }, (_, i) => a + (b - a) * i / 40).map((x) => `${x.toFixed(1)},${G(x).toFixed(1)}`).join('L');
      s.g(`<path d="${path(-60, 1340)}V760H-60Z" style="fill:var(--line);opacity:.35"/>`);
      const near = s.g('<path class="s n" style="stroke-width:8"/>').firstElementChild, P = [420, 420, 590, 750, 930], me = s.g(Pic.person('a')), cur = [420];
      s.g('<path class="s n sb" style="stroke-width:6" d="M60,20Q90,32 118,62m-3,-19l3,19l-20,-2"/><path class="s n sl" style="stroke-width:6" d="M-60,-20Q-84,-38 -112,-50m12,16l-12,-16l20,-2"/>', { 1: { x: P[1], y: G(P[1]) - 28 }, 2: { x: P[2], y: G(P[2]) - 28 }, 3: { x: P[3], y: G(P[3]) - 28 }, 4: { o: 0 } });
      s.g('<path class="s n" d="M0,0V-350m-11,16l11,-16l11,16"/><text class="bold" x="-20" y="-370">error</text>', { 4: { x: 1190, y: 540 } }); s.t('best weights', 930, 590, 'm bold', 4);
      const draw = () => { const [x] = cur; me.style.transition = 'none'; me.style.transform = `translate(${x}px,${G(x) - 40}px)`; near.setAttribute('d', path(x - 85, x + 85)); };
      s.on((n, instant) => Plot.glide(s, cur, [P[n]], 1100, draw, instant));
    },
  });

  S.push({
    id: 'which-way-to-step', title: 'Gradient: the slope says which way to step', steps: 5,
    say: ['Every point on the curve is a whole line. Drag the ball and watch both sides.', 'Too steep is also bad. Somewhere between them is the best weight.', 'On this side the curve goes down as m grows: the slope is negative, so m must go up.', 'On the other side the slope is positive, so m must go down.', 'So always move against the slope. Near the bottom it gets flat, and the steps get smaller by themselves.'],
    notes: 'On the left is the error for every possible weight, and on the right is the line that this weight gives. To keep it simple, only the weight changes here and the bias stays at its best value. Now, which way should we go? The derivative is the slope of the curve. If the slope is negative, we need to increase m. If it is positive, we need to decrease m. In both cases we move opposite to the slope, so there is a minus in the formula.',
    draw(s) {
      const g = Plot.axes(s, { ...SLOPE, x: 90, y: 130, w: 540, h: 440 }), h = Plot.axes(s, { ...AX, x: 770, y: 130, w: 430, h: 440, xt: [], yt: [], yl: 'Price' });
      s.g(`<path class="s n" d="${bowl(g)}"/>`); const line = h.line(), gaps = h.gaps(), tan = s.g('<path class="s n sb" style="stroke-width:5"/>', { 2: {} }).firstElementChild, way = s.g('<path class="s n sa" style="stroke-width:7" d="M0,0H70m-15,-12l15,12l-15,12"/>', { 2: {}, 4: { o: 0 } });
      HOMES.forEach(([r, p]) => s.g(small, { 0: { x: h.X(r), y: h.Y(p), k: .45 } }));
      const ball = s.g('<circle r="46" fill="transparent"/><circle class="solid-b" r="15"/>'), cur = [14];
      s.g('<text class="lg m"><tspan style="fill:var(--a)">m′</tspan> = m − η × <tspan style="fill:var(--b)">slope</tspan></text>', { 4: { x: 360, y: 215 } });
      const draw = () => {
        const [m] = cur, x = g.X(m), y = g.Y(cost(m)), k = 2 * A * (m - M0) * (g.Y(1) - g.Y(0)) / (g.X(1) - g.X(0)), d = 95 / Math.hypot(1, k), side = m < M0 ? 1 : -1;
        ball.style.transition = way.style.transition = 'none'; ball.style.transform = `translate(${x}px,${y}px)`; way.style.transform = `translate(${x + side * 26}px,${y}px) scale(${side},1)`;
        tan.setAttribute('d', `M${x - d},${y - d * k}L${x + d},${y + d * k}`); line.set(m, B0); gaps.set(HOMES, m, B0);
      };
      s.drag(ball, (x) => { cur[0] = Math.max(2, Math.min(98, (x - g.X(0)) / (g.X(1) - g.X(0)))); draw(); });
      s.on((n, instant) => Plot.glide(s, cur, [[14, 86, 20, 80, M0][n]], n === 4 ? 2200 : 1300, draw, instant));
    },
  });

  const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`, col = (c, t) => `<span style="color:var(--${c})">${t}</span>`;
  /* Equations that appear one line at a time. show[i] = [from, to] */
  const lines = (s, rows) => {
    const box = s.html(`<div class="fill math">${rows.map(([t, , , note]) => `<p><span>${t}</span>${note ? `<small>${note}</small>` : ''}</p>`).join('')}</div>`);
    s.on((n) => rows.forEach(([, from, dim = 99], i) => { box.children[i].style.opacity = n < from ? 0 : n >= dim ? .4 : 1; }));
  };

  S.push({
    id: 'derivative', title: 'Derivative: build the update rule', steps: 5,
    say: ['The cost J is half of the MSE. The half changes nothing important, and you will see why it is there.', 'Replace p̂ with the line, because m is hidden inside it.', 'Take the derivative for m. The 2 comes down and cancels the half, and r comes out.', 'Tidy up: the error of each house times its rooms, then the average.', 'The bias has no r beside it, so its derivative is only the average error.'],
    notes: 'Do not be afraid of this slide. We want to know how the cost changes when m changes. First we write the prediction as m r plus b, so we can see m. Then the chain rule: the power 2 comes down, and we multiply by the derivative of the inside, which is r. The 2 cancels the half, and that is the only reason we put the half there. It does not move the lowest point. The sign Σ means add over all the houses.',
    draw(s) {
      lines(s, [
        [`J = ${fr('1', '2n')} Σ (p̂ − p)²`, 0, 2],
        [`J = ${fr('1', '2n')} Σ (${col('a', 'm')} r + b − p)²`, 1, 3],
        [`${fr('∂J', `∂${col('a', 'm')}`)} = ${fr('1', '2n')} Σ ${col('b', '2')} (m r + b − p) ${col('a', 'r')}`, 2, 3],
        [`${fr('∂J', `∂${col('a', 'm')}`)} = ${fr('1', 'n')} Σ (p̂ − p) ${col('a', 'r')}`, 3],
        [`${fr('∂J', `∂${col('c', 'b')}`)} = ${fr('1', 'n')} Σ (p̂ − p)`, 4],
      ]);
    },
  });

  S.push({
    id: 'same-as-the-square-trick', title: 'Gradient descent gives the square trick', steps: 5,
    say: ['Move against the slope, with a small step η.', 'Put in the derivative we just found.', 'Now use only one house at a time. The average disappears.', 'Move the minus sign inside. Do you recognise it?', 'It is the square trick. We found it from a picture, and the maths gives the same rule.'],
    notes: 'This is my favourite moment in the lecture. Before, we looked at a picture and invented a rule: multiply the difference by the learning rate and by r. Now we started from the square error, took the derivative, and arrived at the same rule. This is why it is called the square trick. If you start from the absolute error, you get the absolute trick in the same way. The bias also works the same, without the r.',
    draw(s) {
      lines(s, [
        [`${col('a', 'm′')} = m − η ${fr('∂J', '∂m')}`, 0, 2],
        [`${col('a', 'm′')} = m − η ${fr('1', 'n')} Σ (p̂ − p) r`, 1, 3],
        [`${col('a', 'm′')} = m − η (p̂ − p) r`, 2, 4, 'one house'],
        [`${col('a', 'm′')} = m + η r ${col('b', '(p − p̂)')}`, 3, 99, 'the minus moves inside'],
        [`${col('a', 'm′')} = m + η r ${col('b', '(p − p̂)')}`, 4, 99, col('a', 'the square trick')],
      ]);
    },
  });

  S.push({
    id: 'batch-stochastic-mini-batch', title: 'Batch, stochastic or mini-batch: when to update', steps: 5,
    say: ['Seen from above, the bowl has rings and the lowest point is in the middle. When do we take a step?', 'Batch: look at all 60 houses, then take one step. A smooth path, but every step is slow.', 'Stochastic: one house, one step. Very fast, but one strange house can send us the wrong way.', 'Mini-batch: a few houses for each step, here 10.', 'Mini-batch sits between the two. It is the usual choice, above all with a lot of data.'],
    notes: 'The formula has an average over the houses. The question is how many houses we look at before we update the weights. In batch gradient descent we look at the whole dataset for every step. If you have a million houses, that takes a lot of time. In stochastic gradient descent we decide after one house. It is quick, but not stable, because this house may be an outlier or noise. Mini-batch takes a small group. The three paths are real runs on 60 invented houses.',
    draw(s) {
      const q = Deck.random(14), P = Array.from({ length: 60 }, () => [Deck.normal(q), Deck.normal(q)]), mx = sum(P.map((p) => p[0])) / 60, sx = Math.sqrt(sum(P.map((p) => (p[0] - mx) ** 2)) / 60), D = P.map(([x, e]) => [(x - mx) / sx, 300 + 100 * (x - mx) / sx + 45 * e]);
      const [m, b] = Plot.fit(D), X = (v) => 400 + (v - b) * 1.75, Y = (v) => 360 - (v - m) * 1.75;
      s.g([210, 160, 110, 60, 22].map((r) => `<circle class="s n sl" r="${r}" cx="400" cy="360"/>`).join('') + '<circle class="ink" r="7" cx="400" cy="360"/>');
      const run = (size, steps, rate, seed) => { const r = Deck.random(seed), o = D.map((d) => [r(), d]).sort((u, v) => u[0] - v[0]).map((v) => v[1]); let w = [m - 88, b - 108]; const all = [w]; for (let i = 0; i < steps; i++) { const t = Array.from({ length: size }, (_, j) => o[(i * size + j) % 60]), g = t.map(([x, p]) => { const e = w[0] * x + w[1] - p; return [e * x, e]; }); w = [w[0] - rate * sum(g.map((v) => v[0])) / size, w[1] - rate * sum(g.map((v) => v[1])) / size]; all.push(w); } return 'M' + all.map(([u, v]) => `${X(v).toFixed(1)},${Y(u).toFixed(1)}`).join('L'); };
      s.g(`<circle class="s" r="12" cx="${X(b - 108)}" cy="${Y(m - 88)}"/><text class="bold e" x="${X(b - 108) - 22}" y="${Y(m - 88) + 34}">start</text>`);
      const draw = (d, n, c, w) => { const e = s.pen(d, n, c); e.style.strokeWidth = w; e.style.transitionDuration = '2.2s, .3s'; s.on((k) => { e.style.opacity = k < n ? '' : k > n && k < 4 ? .22 : 1; }); };
      draw(run(1, 60, .17, 3), 2, 'sb', 2.5); draw(run(10, 30, .17, 4), 3, 'sc', 5); draw(run(60, 30, .17, 5), 1, 'sa', 6);
      [['Batch', 'all 60 houses for each step', 'ta', 1], ['Stochastic', '1 house for each step', 'tb', 2], ['Mini-batch', '10 houses for each step', 'tc', 3]].forEach(([t, d, c, n], i) => { s.t(t, 780, 210 + i * 130, 'lg ' + c, n); s.t(d, 780, 252 + i * 130, '', n); });
    },
  });

  S.push({
    id: 'learning-rate', title: 'Learning rate: too small, too large, just right', steps: 5,
    say: ['Too small: 12 steps, and we are still far away. It works, but training takes long.', 'Too large: each step jumps over the bottom and lands higher. It never settles.', 'Just right: a few steps, and we are there.', 'Try your own value of η, and find where it starts to jump away.', 'The machine learns m and b: these are parameters. We choose η before training: it is a hyperparameter.'],
    notes: 'The learning rate decides how big each step is. If it is very small, we will arrive, but after a long time. If it is too large, we jump to the other side, higher than before, and the error grows. We say it does not converge. This gives us two kinds of numbers. Parameters are what the training finds, the weights and the bias. Hyperparameters are what we set before training, like the learning rate and the number of epochs. Usually we try a few values and compare. Here the half is in the cost, as in our formula.',
    draw(s) {
      const g = Plot.axes(s, { ...SLOPE, y: 130, w: 660, h: 440 }); s.g(`<path class="s n" d="${bowl(g)}"/>`);
      const trail = s.g('<path class="s n sb" style="stroke-width:2.5"/>').firstElementChild, dots = s.g(''), name = s.g('<text class="lg"></text>', { 0: { x: 850, y: 210 } }).firstElementChild, res = s.g('<text></text>', { 0: { x: 850, y: 265 } }).firstElementChild, res2 = s.g('<text></text>', { 0: { x: 850, y: 303 } }).firstElementChild;
      const ctl = s.html(`<p class="ctl" style="left:850px;top:345px">${range('eta', 'η', .001, .11, .03, .001, 270)}</p>`), input = ctl.querySelector('input'); free(input);
      s.t('Parameters', 850, 440, 'bold ta', 4); s.t('m and b, found by training', 850, 474, 'sm', 4); s.t('Hyperparameters', 850, 530, 'bold tb', 4); s.t('η, number of epochs', 850, 564, 'sm', 4);
      let timer = 0;
      const run = (eta, instant) => {
        clearInterval(timer); let m = eta > .09 ? 38 : 8; const all = [m]; for (let i = 0; i < 12; i++) all.push(m -= eta * A * (m - M0));
        const inside = all.findIndex((v) => v < 0 || v > 100), show = inside < 0 ? all : all.slice(0, inside);
        const put = (k) => { const at = show.slice(0, k + 1).map((v) => [g.X(v), g.Y(cost(v))]); trail.setAttribute('d', at.map(([x, y], i) => (i ? `L${x},${y}` : `M${x},${y}`)).join('')); dots.innerHTML = at.map(([x, y], i) => `<circle class="${i === k ? 'solid-b' : 's b'}" cx="${x}" cy="${y}" r="${i === k ? 13 : 8}"/>`).join(''); };
        name.textContent = `η = ${eta.toFixed(3)}`; const f = Math.abs(1 - eta * A), last = all[12];
        res.textContent = f > 1 ? 'The error keeps growing.' : `After 12 steps, m = ${last.toFixed(1)}`; res2.textContent = f > 1 ? 'It does not converge.' : `The best m is ${M0.toFixed(1)}`; name.style.fill = f > 1 ? 'var(--b)' : Math.abs(last - M0) < 1 ? 'var(--a)' : '';
        if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) return put(show.length - 1);
        let k = 0; put(0); timer = setInterval(() => { if (++k >= show.length) return clearInterval(timer); put(k); }, 170);
      };
      input.addEventListener('input', () => run(+input.value, true)); input.addEventListener('change', () => run(+input.value));
      s.on((n, instant) => { ctl.style.visibility = n >= 3 ? '' : 'hidden'; const eta = [.003, .101, .03, .085, .03][n]; input.value = eta; run(eta, instant); });
    },
  });

  S.push({
    id: 'feature-scaling', title: 'Feature scaling: one learning rate for all', steps: 5,
    say: ['Size is in thousands and bedrooms are below ten. The update is multiplied by the feature, so size moves far more.', 'The learning rate must be tiny to keep size under control. Then the bedrooms weight hardly moves.', 'So bring the features to the same scale: subtract the mean, and divide by the range.', 'The valley becomes round, and the path goes straight to the bottom.', 'Scale every new house with the same mean and range. Dividing by the standard deviation is also common.'],
    notes: 'Remember that the update depends on r, the value of the feature. If one feature is in thousands, its weight takes huge steps, so we must choose a very small learning rate. With this learning rate, all the other weights move very slowly. The solution is to put all features on a similar scale, around minus one to one. A student asked about scaling the price too: it can help, but it is not required. Do not forget to scale new houses in exactly the same way. In the notebook we use StandardScaler, which divides by the standard deviation. The real valley here would be far longer than the one in the picture.',
    draw(s) {
      const H = [[2104, 5], [1416, 3], [1534, 3], [852, 2]], scale = (c) => { const v = H.map((h) => h[c]), a = sum(v) / 4, w = Math.max(...v) - Math.min(...v); return v.map((x) => ((x - a) / w).toFixed(2).replace('-', '−')); }, Z = [scale(0), scale(1)];
      s.t('Size', 170, 190, 'm bold ta'); s.t('Bedrooms', 370, 190, 'm bold tb'); s.g('<path class="s n sl" d="M90,208H460"/>');
      H.forEach((h, i) => h.forEach((v, c) => { s.t(v, 170 + c * 200, 262 + i * 62, 'lg m', 0, 2); s.t(Z[c][i], 170 + c * 200, 262 + i * 62, 'lg m', 2); }));
      s.g('<text class="m">(value − mean) ÷ range</text>', { 2: { x: 270, y: 535 } });
      const C = [890, 340], go = (l1, l2, eta, w, n) => { const p = [w]; for (let i = 0; i < n; i++) p.push(w = [w[0] * (1 - eta * l1), w[1] * (1 - eta * l2)]); return p.map(([x, y]) => [C[0] + x, C[1] + y]); };
      const trail = (p, k) => { s.pen('M' + p.map((v) => v.map((z) => z.toFixed(1)).join()).join('L'), k[0], 'sb', k[1]); s.g(p.map(([x, y]) => `<circle class="solid-b" r="8" cx="${x}" cy="${y}"/>`).join(''), { [k[0]]: {}, [k[1]]: { o: 0 } }, { d: 500 }); };
      s.g([1, .72, .44, .18].map((k) => `<ellipse class="s n sl" rx="${290 * k}" ry="${58 * k}" cx="${C[0]}" cy="${C[1]}"/>`).join('') + `<circle class="ink" r="7" cx="${C[0]}" cy="${C[1]}"/>`, { 1: {}, 3: { o: 0 } });
      trail(go(1, 25, .07, [-225, -36], 9), [1, 3]);
      s.g([1, .72, .44, .18].map((k) => `<circle class="s n sl" r="${200 * k}" cx="${C[0]}" cy="${C[1]}"/>`).join('') + `<circle class="ink" r="7" cx="${C[0]}" cy="${C[1]}"/>`, { 3: {} });
      trail(go(1, 1, .5, [-135, -115], 7), [3, 99]);
      s.t('weight of bedrooms', 890, 575, 'sm m dim', 1); s.g('<text class="sm m dim">weight of size</text>', { 1: { x: 575, y: 340, r: -90 } });
    },
  });
})();
