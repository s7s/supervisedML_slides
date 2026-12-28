/* Welcome, and a line through the houses. */
(() => {
  const S = (window.SCENES = []);
  /* The class data. Prices are in thousands of dollars. VILLAGE is a noisier set, so that differences between lines are easy to see. */
  const HOMES = [[1, 155], [2, 197], [3, 244], [5, 356], [6, 407], [7, 448]], VILLAGE = [[1, 250], [2, 120], [3, 330], [5, 230], [6, 450], [7, 310]];
  const range = (id, label, min, max, value, step, w) => `<label>${label} <input data-${id} type="range" min="${min}" max="${max}" step="${step}" value="${value}" style="width:${w}px;vertical-align:middle;accent-color:var(--a)"></label>`;
  const free = (input) => input.addEventListener('change', () => { if (!input.matches(':focus-visible')) input.blur(); });
  const small = Pic.house();
  window.LR = { HOMES, VILLAGE, range, free, small, AX: { xs: [0, 8], ys: [0, 500], xt: [1, 2, 3, 4, 5, 6, 7], yt: [100, 200, 300, 400], xl: 'Rooms', yl: 'Price ($1000)' } };

  S.push({
    part: 'Welcome', intro: true, id: 'welcome', title: 'Linear Regression', big: true, steps: 2,
    say: ['Lecture 2', 'Lecture 2. By the end, you will know how a machine finds this line by itself.'],
    notes: 'Welcome back. Last time we saw that supervised learning predicts a category or a number. Today we predict a number, the price of a house, with the simplest model there is: a straight line. Click once and the line appears. The whole lecture is about how the machine finds it.',
    draw(s) {
      const r = Deck.random(9);
      for (let i = 0; i < 17; i++) { const x = 120 + i * 65; s.g(Pic.house(i % 3 ? '' : 'a'), { 0: { x, y: 545 - i * 16.5 + Deck.normal(r) * 34, k: .62 } }); }
      s.pen('M60,565L1230,263', 1);
    },
  });

  S.push({
    part: 'A line through the houses', icon: `<path class="s n sb" style="stroke-width:5" d="M-48,30L48,-30"/><g transform="translate(-22,-14) scale(.5)">${Pic.house('a')}</g><g transform="translate(24,18) scale(.5)">${Pic.house('a')}</g>`, next: 'Today has six topics', lead: 'We start with the picture: what does this line mean?',
    id: 'a-straight-road', title: 'Linear regression: a straight road near every house', steps: 4,
    say: ['A village needs one straight road. Where would you build it?', 'This road is close to some houses and far from others.', 'Turn it and move it until it is as close as possible to all the houses together.', 'The distances are not equal, and that is fine. Finding this line is linear regression.'],
    notes: 'Imagine a village, and we want one straight road that serves everyone. Nobody should feel forgotten. We cannot pass through every house, because the road is straight. So we look for the road that is close to all of them together. Some houses will still be nearer than others. That is the idea of linear regression.',
    draw(s) {
      const at = [[.9, 70], [2, 265], [3.1, 140], [4.3, 365], [5.4, 235], [6.6, 450], [7.3, 315]], g = Plot.axes(s, { x: 90, y: 130, w: 1100, h: 460, keys: { 0: { o: 0 } } });
      const gaps = g.gaps('sb', { 1: {} }), road = g.line('', { 1: {} }, 'stroke-width:22;stroke:var(--line)'), mid = g.line('', { 1: {} }, 'stroke-width:3;stroke-dasharray:14 16;stroke:var(--ground)');
      at.forEach(([r, p], i) => s.g(Pic.house(i % 3 ? '' : 'a'), { 0: { x: g.X(r), y: g.Y(p), k: .8 } }));
      const cur = [-20, 330], draw = () => { road.set(...cur); mid.set(...cur); gaps.set(at, ...cur); };
      s.on((n, instant) => Plot.glide(s, cur, n < 2 ? [-20, 330] : Plot.fit(at), 1600, draw, instant));
    },
  });

  S.push({
    id: 'house-prices', title: 'House prices: what does one more room add?', steps: 5,
    say: ['Rooms are the feature and price is the label. What is the missing price?', 'Each extra room adds 50.', 'Go down to zero rooms and 100 is left. That is the base price.', 'Together they give a formula, so the 4-room house costs 300.', 'Real prices are not this tidy. Put them on a graph and they still follow a line.'],
    notes: 'Ask the room first: what are the features and the labels here? Is it classification or regression? Then ask for the price of the house with four rooms. Most people answer 300 at once. Ask how they knew. They saw that each room adds 50, and that something is left at the start, the base price of 100. In the last step the prices are a little noisy, like real data. Prices are in thousands of dollars.',
    draw(s) {
      const Y = (i) => 222 + i * 53, tidy = [150, 200, 250, '?', 350, 400, 450], real = [155, 197, 244, '?', 356, 407, 448];
      s.t('Rooms', 170, 168, 'm dim'); s.t('Price ($1000)', 360, 168, 'm dim'); s.g('<path class="s n sl" d="M100,184H470"/>');
      tidy.forEach((p, i) => {
        s.t(i + 1, 170, Y(i), 'm bold');
        if (p === '?') { s.t('?', 360, Y(i), 'm bold tb', 0, 3); s.t('300', 360, Y(i), 'm bold ta', 3, 4); s.t('?', 360, Y(i), 'm bold tb', 4); } else { s.t(p, 360, Y(i), 'm bold', 0, 4); s.t(real[i], 360, Y(i), 'm bold', 4); }
        if (i < 6) s.g(`<path class="s n sa" d="M0,0q34,22 0,44m1,-13l-1,13l13,-2"/><text class="sm ta bold" x="30" y="31">+50</text>`, { 1: { x: 410, y: Y(i) }, 4: { o: 0 } }, { d: i * 70 });
      });
      s.g(Pic.house('a'), { 0: { x: 880, y: 330, k: 3.4 }, 1: { x: 880, y: 300, k: 2.4 }, 4: { o: 0 } });
      s.t('one more room: +50', 880, 470, 'lg m ta', 1, 4); s.t('no rooms: 100', 880, 535, 'lg m tc', 2, 4);
      s.g('<text class="lg m">Price = <tspan style="fill:var(--c)">100</tspan> + <tspan style="fill:var(--a)">50</tspan> × rooms</text>', { 3: { x: 880, y: 160 }, 4: { o: 0 } });
      const g = Plot.axes(s, { ...LR.AX, x: 640, y: 140, w: 560, h: 420, keys: { 4: {} } });
      HOMES.forEach(([r, p], i) => s.g(small, { 3: { x: 360, y: Y(r - 1) - 10, k: .3, o: 0 }, 4: { x: g.X(r), y: g.Y(p), k: .55, o: 1 } }, { d: 150 + i * 110 }));
    },
  });

  S.push({
    tight: true, id: 'weight-and-bias', title: 'Weight and bias: the two numbers of a line', steps: 5,
    say: ['One line, two numbers.', 'The weight is the slope: one step right, 50 up.', 'The bias is the height where the line meets the price axis.', 'In short symbols: r is the number of rooms, and p̂ (“p hat”) is the predicted price.', 'Your turn. Every pair of numbers gives another line, so which pair is the best?'],
    notes: 'The weight is the number that multiplies a feature. The bias is the number alone, not attached to any feature. On the graph they are the slope and the y-intercept, the old school equation y = mx + b. The slope is the rise divided by the run. Change the weight and the line turns. Change the bias and the line moves up and down. Ask how many lines we could draw here. There is no end to them, but one of them is the best.',
    draw(s) {
      const g = Plot.axes(s, { ...LR.AX, y: 135, w: 640, h: 420 }), line = g.line();
      HOMES.forEach(([r, p]) => s.g(small, { 0: { x: g.X(r), y: g.Y(p), k: .5 }, 1: { o: .35 }, 4: { o: 1 } }));
      s.g(`<path class="s n sa" style="stroke-width:6" d="M${g.X(3)},${g.Y(250)}H${g.X(4)}V${g.Y(300)}"/><text class="bold ta" x="${g.X(4) + 14}" y="${g.Y(262)}">50</text><text class="bold ta m" x="${g.X(3.5)}" y="${g.Y(250) + 34}">1</text>`, { 1: {}, 2: { o: .3 }, 4: { o: 0 } });
      s.g(`<path class="s n sc" style="stroke-width:7" d="M${g.X(0)},${g.Y(0)}V${g.Y(100)}"/><circle class="solid-c" cx="${g.X(0)}" cy="${g.Y(100)}" r="11"/><text class="bold tc" x="${g.X(0) + 20}" y="${g.Y(35)}">100</text>`, { 2: {}, 4: { o: 0 } });
      const eq = s.g('<text class="lg"></text>', { 0: { x: 830, y: 240 } }).firstElementChild;
      s.t('Price =', 830, 185, 'lg', 0, 3); s.t('p̂ = m r + b', 830, 185, 'lg', 3);
      s.t('weight: the slope', 830, 340, 'bold ta', 1); s.t('how much each room adds', 830, 376, 'sm', 1);
      s.t('bias: the height', 830, 440, 'bold tc', 2); s.t('what is left at zero rooms', 830, 476, 'sm', 2);
      const ctl = s.html(`<p class="ctl" style="left:830px;top:515px;flex-direction:column;gap:12px">${range('m', 'Weight', -40, 90, 50, 1, 230)}${range('b', 'Bias', 0, 400, 100, 5, 262)}</p>`);
      const [im, ib] = ctl.querySelectorAll('input'), cur = [50, 100];
      const draw = () => { const [m, b] = cur.map(Math.round); line.set(...cur); eq.innerHTML = `<tspan style="fill:var(--c)">${b}</tspan> ${m < 0 ? '−' : '+'} <tspan style="fill:var(--a)">${Math.abs(m)}</tspan> × rooms`; };
      for (const i of [im, ib]) { free(i); i.addEventListener('input', () => { cur[0] = +im.value; cur[1] = +ib.value; draw(); }); }
      s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; const to = n === 4 ? [15, 230] : [50, 100]; [im.value, ib.value] = to; Plot.glide(s, cur, to, 1000, draw, instant); });
    },
  });

  S.push({
    id: 'predict-a-price', title: 'Prediction: read the price from the line', steps: 4,
    say: ['We know these six prices. A house with 4 rooms is new.', 'Go up from 4 to the line, then across to the price: 300.', 'The formula gives the same answer.', 'Be careful far from the data. No house here has zero rooms, so 100 only tells us where the line starts.'],
    notes: 'This is remember, formulate, predict again. We remembered the data, we formulated a line, and now we predict. Start at four rooms, go up until you touch the line, then go left and read the price. Or put 4 in the formula. Two questions follow. What if we have many features and not only rooms? And how did the computer get this line? We answer the first one now, and the second one is the rest of the lecture.',
    draw(s) {
      const g = Plot.axes(s, { ...LR.AX, y: 135, w: 700, h: 420 });
      const line = g.line(); line.set(50, 100);
      HOMES.forEach(([r, p]) => s.g(small, { 0: { x: g.X(r), y: g.Y(p), k: .5 } }));
      s.g(Pic.house('b'), { 0: { x: g.X(4), y: g.Y(0) - 28, k: .62 }, 1: { y: g.Y(300), k: .75 } });
      s.pen(`M${g.X(4)},${g.Y(0)}V${g.Y(275)}`, 1, 'sb'); s.pen(`M${g.X(3.75)},${g.Y(300)}H${g.X(0) + 6}m16,-10l-16,10l16,10`, 1, 'sb');
      s.t('?', 1020, 300, 'xl m tb', 0, 1); s.t('300', 1020, 300, 'xl m tb', 1);
      s.g('<text class="lg m"><tspan style="fill:var(--c)">100</tspan> + <tspan style="fill:var(--a)">50</tspan> × 4 = 300</text>', { 2: { x: 1020, y: 400 } });
      s.g(`<circle class="s n sc" r="24" cx="${g.X(0)}" cy="${g.Y(100)}"/>`, { 3: {} });
    },
  });

  S.push({
    id: 'many-features', title: 'Many features: one weight for each', steps: 6,
    say: ['Rooms are not the only thing that matters for a price.', 'Add the size, with its own weight.', 'Then the quality of the schools nearby.', 'Age has a negative weight: an older house costs less. There is still only one bias.', 'With two features, the line becomes a flat plane. With more, we cannot draw it, but the formula still works.', 'This is multiple linear regression. Some books say “multivariate”.'],
    notes: 'What do you notice in this equation? There is one bias and many weights. The weights have different signs and different values. In certain cases the size of a weight tells you how important the feature is, but only when all features are on the same scale. Is the model still linear? Yes. With one feature it is a line, with two it is a flat plane, and with more we cannot see it, but the mathematics does not care. Strictly, multivariate means several labels, but many people use it for several features.',
    draw(s) {
      s.t('Price =', 90, 180, 'lg');
      [['50', '', 'c', 'bias'], ['+ 30', '× rooms', 'a'], ['+ 1.5', '× size', 'a'], ['+ 10', '× school quality', 'a'], ['− 2', '× age', 'b']].forEach(([v, t, c], i) => s.g(`<text class="lg e" style="fill:var(--${c})">${v}</text><text class="lg" x="18">${t}</text>`, { [Math.max(0, i - 1)]: { x: 215, y: 250 + i * 70 } }));
      s.g(Pic.house('a'), { 0: { x: 900, y: 350, k: 3.6 }, 1: { k: 4.6 }, 4: { o: 0 } });
      s.t('older', 900, 570, 'lg m tb', 3, 4);
      const box = s.g('', { 4: { x: 910, y: 370 } }), r = Deck.random(3), P = Array.from({ length: 16 }, () => { const x = r() * 2 - 1, z = r() * 2 - 1; return [x, z, Deck.normal(r) * .13]; });
      const flat = (x, z) => .45 * x + .3 * z;
      const draw = (t) => {
        const a = .55 + Math.sin(t * .5) * .75, c = Math.cos(a), n = Math.sin(a), to = (x, y, z) => { const u = x * c + z * n, w = -x * n + z * c; return [(u * 190).toFixed(1), (-y * 175 + w * 62).toFixed(1)]; };
        const sheet = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => to(x, flat(x, z), z).join()).join('L');
        const mesh = [-.5, 0, .5].map((v) => `M${to(v, flat(v, -1), -1)}L${to(v, flat(v, 1), 1)}M${to(-1, flat(-1, v), v)}L${to(1, flat(1, v), v)}`).join('');
        box.innerHTML = `<path class="s n sl" d="M${to(-1, -1.1, 1)}L${to(1, -1.1, 1)}M${to(-1, -1.1, 1)}L${to(-1, -1.1, -1)}M${to(-1, -1.1, 1)}L${to(-1, .9, 1)}"/><path class="s fa" style="stroke:var(--a);opacity:.85" d="M${sheet}Z"/><path class="s n sa" style="stroke-width:1.5" d="${mesh}"/>`
          + P.map(([x, z, e]) => `<path class="s n sb" d="M${to(x, flat(x, z), z)}L${to(x, flat(x, z) + e, z)}"/><circle class="ink" r="8" cx="${to(x, flat(x, z) + e, z)[0]}" cy="${to(x, flat(x, z) + e, z)[1]}"/>`).join('');
      };
      draw(0); s.loop((t) => { if (s.step >= 4) draw(t); });
    },
  });
})();
