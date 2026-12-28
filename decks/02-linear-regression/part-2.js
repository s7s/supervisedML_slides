/* Moving the line: the simple, square and absolute tricks. */
(() => {
  const S = window.SCENES, { HOMES, VILLAGE, AX, small } = LR;
  const flow = (x1, y, x2) => `M${x1},${y}H${x2}m-14,-10l14,10l-14,10`;
  const hot = (e, on) => e.firstElementChild.setAttribute('class', on ? 's b' : 's');
  /* An axis cross with a line, an old line and a point, for the tricks that also need negative values. */
  const PLANE = { x: 90, y: 125, w: 680, h: 460, xs: [-6, 6], ys: [-6, 6], cross: true };

  S.push({
    part: 'Moving the line', icon: '<path class="s n dash" d="M-46,18L46,8"/><path class="s n sa" style="stroke-width:6" d="M-46,26L46,-26"/><path class="s n" d="M30,2q8,-8 6,-17m-8,5l8,-6l5,9"/>', lead: 'We know what the line means. Now: how does a machine find it?',
    id: 'the-algorithm', title: 'The algorithm: start anywhere, move a little, repeat', steps: 6,
    say: ['Give the machine the houses, and start with any line.', 'Pick a random house. It asks the line to come closer.', 'The line moves a little towards it.', 'Pick another house, and move a little again.', 'And another.', 'Repeat many times. Each move helps one house, and together they bring the line close to all.'],
    notes: 'The input is the data, and the output is a line that fits it. We start with random numbers for the weight and the bias, so the first line is bad. Then we repeat: pick a random house, and change the two numbers slightly so the prediction for this house gets better. One house says please come closer, and the line says ok. Then another house calls. After many repetitions everyone is reasonably happy. The moves here are real, but larger than normal so you can see them.',
    draw(s) {
      const g = Plot.axes(s, { ...AX, y: 135, w: 1080, h: 420 }), old = g.line('dash', { 2: {}, 5: { o: 0 } }, 'stroke-width:3'), line = g.line();
      const picks = [5, 1, 3], seq = [[-18, 330]];
      picks.forEach((i, k) => seq.push(Plot.nudge(seq[k], HOMES[i], [.5, .2, .5][k] / (1 + HOMES[i][0] ** 2))));
      let far = seq[3]; const q = Deck.random(5); for (let i = 0; i < 6000; i++) far = Plot.nudge(far, HOMES[Math.floor(q() * 6)], .01);
      const homes = HOMES.map(([r, p]) => s.g(small, { 0: { x: g.X(r), y: g.Y(p), k: .62 } }));
      const call = s.g('<text class="m bold tb"></text>', { 0: {} }), cur = [...seq[0]];
      s.on((n, instant) => {
        const k = [-1, 0, 0, 1, 2, -1][n], i = picks[k], at = [0, 0, 1, 2, 3, 4][n];
        homes.forEach((e, j) => hot(e, j === i));
        call.style.opacity = k < 0 ? 0 : 1;
        if (k >= 0) { const [r, p] = HOMES[i]; call.style.transform = `translate(${g.X(r)}px,${g.Y(p) - 40}px)`; call.firstElementChild.textContent = n === 1 ? 'Come closer!' : 'Thank you!'; }
        old.set(...(seq[at - 1] || seq[0])); Plot.glide(s, cur, seq[at] || far, 1300, () => line.set(...cur), instant);
      });
    },
  });

  S.push({
    id: 'the-trick', title: 'The trick: a point and a line in, a better line out', steps: 4,
    say: ['One move needs a point: the rooms r and the real price p of one house.', 'It also needs the line we have now: the weight m and the bias b.', 'Out come two new numbers, m′ and b′. That is a new line.', 'With a small enough move, the new line is closer to this house. How do we choose the move?'],
    notes: 'Let us look at only one move, and call it the trick. It is a function. I give it a random point, r and p, and the old line, m and b. It gives me back a new line, with a new m and a new b. We read them m prime and b prime. Next we open this function and see three ways to write it: the simple trick, the square trick and the absolute trick.',
    draw(s) {
      s.g('<path class="s" d="M150,-120H-150V120H150Z"/><text class="lg m" y="15">the trick</text>', { 0: { x: 640, y: 350 } });
      s.g(Pic.house('b'), { 0: { x: 130, y: 220, k: 1.3 } }); s.t('r, p', 230, 235, 'lg tb'); s.t('one house', 175, 310, 'm dim'); s.pen(flow(330, 220, 470), 0);
      s.g('<path class="s n" style="stroke-width:6" d="M-50,20L50,-6"/>', { 1: { x: 130, y: 460 } }); s.t('m, b', 230, 472, 'lg ta', 1); s.t('the old line', 175, 550, 'm dim', 1); s.pen(flow(330, 460, 470), 1);
      s.pen(flow(810, 350, 890), 2);
      s.g('<path class="s n dash" d="M-90,38L90,-8"/><path class="s n sa" style="stroke-width:6" d="M-90,38L90,-52"/>', { 2: { x: 1060, y: 300 } }); s.g(Pic.house('b'), { 2: { x: 1120, y: 180, k: .8 } });
      s.t('m′, b′', 1060, 420, 'lg m ta', 2); s.t('the new line', 1060, 470, 'm dim', 2);
    },
  });

  S.push({
    id: 'simple-trick', title: 'Simple trick: four cases', steps: 5,
    say: ['Case 1: the point is above the line, on the right. Raise the slope and raise the line.', 'Case 2: above, but on the left. Now the slope must go down, and the line still goes up.', 'Case 3: below, on the right. Slope down, line down.', 'Case 4: below, on the left. Slope up, line down.', 'Drag the point anywhere. The amounts η₁ and η₂ (“eta”) are just small random numbers.'],
    notes: 'Where can the point be? Above or below the line, and right or left of the axis. That gives four cases. In each case we ask two questions: which way do we turn the line, and do we move it up or down? Then we add or subtract two small random numbers. A house cannot have a negative number of rooms, but other features can be negative, so we need the left side too. In this trick the small numbers play the role that the learning rate will play in a moment.',
    draw(s) {
      const g = Plot.axes(s, PLANE), old = g.line('dash', { 0: {} }, 'stroke-width:3'), line = g.line('sa'), M = .3, B = .5, cur = [M, B]; old.set(M, B);
      const me = s.g('<circle r="46" fill="transparent"/><circle class="solid-b" r="15"/>', { 0: {} });
      const rows = [185, 300, 415].map((y) => [s.g('<text class="lg"></text>', { 0: { x: 830, y } }).firstElementChild, s.g('<text></text>', { 0: { x: 830, y: y + 42 } }).firstElementChild]);
      const put = (r, p, ms, instant) => {
        r = Math.max(-5.6, Math.min(5.6, r)); p = Math.max(-5.3, Math.min(5.4, p));
        const up = p > M * r + B, right = r >= 0, turn = up === right;
        me.style.transition = ms ? '' : 'none'; me.style.transform = `translate(${g.X(r)}px,${g.Y(p)}px)`;
        rows[0][0].textContent = `Case ${up ? (right ? 1 : 2) : right ? 3 : 4}`; rows[0][1].textContent = `${up ? 'above' : 'below'} the line, on the ${right ? 'right' : 'left'}`;
        rows[1][0].textContent = `m′ = m ${turn ? '+' : '−'} η₁`; rows[1][1].textContent = `slope ${turn ? 'up' : 'down'}`;
        rows[2][0].textContent = `b′ = b ${up ? '+' : '−'} η₂`; rows[2][1].textContent = `line ${up ? 'up' : 'down'}`;
        rows[1][0].style.fill = 'var(--a)'; rows[2][0].style.fill = 'var(--c)';
        Plot.glide(s, cur, [M + (turn ? .22 : -.22), B + (up ? .7 : -.7)], ms || 300, () => line.set(...cur), instant);
      };
      s.drag(me, (x, y) => put((x - g.X(0)) / (g.X(1) - g.X(0)), (g.Y(0) - y) / (g.Y(0) - g.Y(1)), 0));
      s.on((n, instant) => put(...[[3.6, 4.2], [-3.6, 3.4], [3.6, -2.6], [-3.6, -3.6], [2.2, 4.6]][n], 900, instant));
    },
  });

  S.push({
    id: 'small-steps', title: 'Learning rate: why the steps are small', steps: 5,
    say: ['The same houses and the same first line, twice.', 'Full steps: the line jumps until it touches the house. Small steps: it only moves a little.', 'Next house. The full step forgets the first one.', 'After 1,000 steps, the left line still belongs to the last house. The right line serves everyone.', 'The learning rate η is a small number that we choose before training. It keeps every change small.'],
    notes: 'Why do we not go all the way to the point? Because then the last point controls the line. If I jump completely to this house, then to the next one, I forget everything I learned from the first. With small steps every house has its say, and the line ends between all of them. The learning rate is a very small number that we pick before training, and it makes sure the model changes in small amounts. Use the button to call one more house and watch both lines. The points are invented.',
    draw(s) {
      const two = [[90, 'Full steps'], [710, 'Small steps']].map(([x, t]) => { s.t(t, x + 250, 142, 'm bold'); const g = Plot.axes(s, { ...AX, x, y: 165, w: 500, h: 380, xt: [], yt: [], yl: 'Price' }); return { g, line: g.line(), homes: VILLAGE.map(([r, p]) => s.g(small, { 0: { x: g.X(r), y: g.Y(p), k: .55 } })) }; });
      const q = Deck.random(8), order = [5, 1]; while (order.length < 1400) { const i = Math.floor(q() * 6); if (i !== order[order.length - 1]) order.push(i); }
      const walk = (rate) => order.reduce((all, i) => [...all.slice(-1500), Plot.nudge(all[all.length - 1], VILLAGE[i], rate(VILLAGE[i][0]))], [[-25, 260]]);
      const full = walk((r) => 1 / (1 + r * r)), slow = walk(() => .004), cur = [-25, 260, -25, 260]; let k = 0;
      const go = (to, ms, instant) => {
        k = Math.min(to, order.length); two.forEach(({ homes }) => homes.forEach((e, j) => hot(e, k && j === order[k - 1])));
        Plot.glide(s, cur, [...full[k], ...slow[k]], ms, () => { two[0].line.set(cur[0], cur[1]); two[1].line.set(cur[2], cur[3]); }, instant);
      };
      const ctl = s.html('<p class="ctl" style="right:60px;top:40px"><button type="button">Next house</button></p>');
      ctl.firstElementChild.addEventListener('click', () => go(k + 1, 600));
      s.on((n, instant) => { ctl.style.visibility = n >= 3 ? '' : 'hidden'; go([0, 1, 2, 1000, 1000][n], 1200, instant); });
      s.section.dataset.last = JSON.stringify([full[1000], VILLAGE[order[999]], slow[1000]]);
    },
  });

  S.push({
    id: 'square-trick-bias', title: 'Square trick: one rule for the bias', steps: 4,
    say: ['Four cases are too many. Can one formula do the work?', 'House above the line: p − p̂ is positive, and the line must go up.', 'House below the line: p − p̂ is negative, and the line must go down.', 'The sign is already right, so we add a small part of the difference to the bias.'],
    notes: 'I do not want to write four cases. Look at the difference between the real price and the predicted price. If the house is above the line, the difference is positive, and we want to add. If it is below, the difference is negative, and we want to subtract. So if I simply add the difference, the sign takes care of itself. We multiply by the learning rate, because we want a small step.',
    draw(s) {
      [[90, 270, 390, 1, 'p − p̂ > 0', 'up'], [710, 420, 250, 2, 'p − p̂ < 0', 'down']].forEach(([x, line, p, n, t, way]) => {
        const g = Plot.axes(s, { ...AX, x, y: 130, w: 470, h: 310, xt: [], yt: [], xl: '', yl: 'Price' }), m = 14, b = line - 110, at = m * 5 + b, up = way === 'up' ? -1 : 1;
        g.line('', { 0: {}, 3: { y: up * 24 } }).set(m, b); g.line('dash', { 3: {} }, 'stroke-width:3').set(m, b);
        s.g(Pic.house('b'), { 0: { x: g.X(5), y: g.Y(p), k: .7 } }); s.g(`<path class="s n sb" style="stroke-width:5;stroke-dasharray:2 9" d="M${g.X(5)},${g.Y(p) - up * 26}V${g.Y(at)}"/><text class="bold tb ${up < 0 ? 'e' : ''}" x="${g.X(5) + up * 30}" y="${(g.Y(p) + g.Y(at)) / 2 + 10}">${t}</text>`, { [n]: {} });
        s.g(`<path class="s n sc" style="stroke-width:6" d="M0,${-up * 24}V${up * 24}m-11,${-up * 13}l11,${up * 13}l11,${-up * 13}"/>`, { [n]: { x: g.X(1.4), y: g.Y(m * 1.4 + b) + up * 45 } });
      });
      s.g('<text class="lg m"><tspan style="fill:var(--c)">b′</tspan> = <tspan style="fill:var(--c)">b</tspan> + η <tspan style="fill:var(--b)">(p − p̂)</tspan></text>', { 3: { x: 640, y: 540 } });
    },
  });

  S.push({
    id: 'square-trick-weight', title: 'Square trick: one rule for the weight', steps: 5,
    say: ['Try the same rule for the slope. On the right side it works: the line turns towards the point.', 'On the left side it fails. The line turns away from the point.', 'But on the left, r is negative. Multiply by r, and the sign flips where we need it.', 'It also works on the right. One rule covers all four cases.', 'These two rules together are the square trick. We will soon see where the name comes from.'],
    notes: 'Let us use the same rule for the weight and check it. On the right it is correct. On the left it is wrong: the point is above, so we add, the slope goes up, and the line moves away from the point. What is different on the left? The value of r is negative. So we multiply by r, and it changes the sign for us on the left only. It has another good effect: a point far from the axis turns the line more. The line really gets closer only when the learning rate is small enough. For a house with 7 rooms it must be below 0.04.',
    draw(s) {
      const g = Plot.axes(s, { ...PLANE, xl: 'r' }), old = g.line('dash', { 0: {} }, 'stroke-width:3'), line = g.line('sa'), M = .3, B = .5, cur = [M, B]; old.set(M, B);
      const me = s.g('<circle class="solid-b" r="15"/>', { 0: { x: g.X(3.6), y: g.Y(4.2) }, 1: { x: g.X(-3.6), y: g.Y(3.2) }, 3: { x: g.X(3.6), y: g.Y(4.2) } });
      s.g('<text class="lg">m′ = m + η (p − p̂)</text>', { 0: { x: 820, y: 200 }, 2: { o: .35 }, 4: { o: 0 } });
      s.g('<text class="lg"><tspan style="fill:var(--a)">m′</tspan> = <tspan style="fill:var(--a)">m</tspan> + η <tspan style="fill:var(--a)">r</tspan> <tspan style="fill:var(--b)">(p − p̂)</tspan></text>', { 2: { x: 820, y: 300 }, 4: { y: 270 } });
      s.t('closer', 820, 420, 'lg ta', 0, 1); s.t('wrong way', 820, 420, 'lg tb', 1, 2); s.t('closer', 820, 420, 'lg ta', 2, 4);
      s.t('r is negative here', g.X(-3), g.Y(-4.8), 'm bold', 2, 3);
      s.g('<text class="lg"><tspan style="fill:var(--c)">b′</tspan> = <tspan style="fill:var(--c)">b</tspan> + η <tspan style="fill:var(--b)">(p − p̂)</tspan></text>', { 4: { x: 820, y: 370 } });
      s.on((n, instant) => Plot.glide(s, cur, [M + [.35, .35, -.35, .35, .35][n], n === 4 ? B + .6 : B], 1100, () => line.set(...cur), instant));
    },
  });

  S.push({
    id: 'absolute-trick', title: 'Absolute trick: keep only the direction', steps: 4,
    say: ['In the square trick, a far house moves the line a lot and a near house only a little.', 'What if we drop the distance, and keep only the direction: up or down?', 'Now every house moves the line by the same amount, near or far.', 'The slope keeps its r, so turning still works on both sides.'],
    notes: 'What if I remove the difference p minus p hat from the formula? Then I need two cases again. If the point is above the line I add, and if it is below I subtract. The r stays, because it flips the sign on the left side. The step for the bias is now always the same size, whether the house is near or far. In the next topic you will see why these two are called square and absolute.',
    draw(s) {
      [[90, 'Square trick', 0], [710, 'Absolute trick', 1]].forEach(([x, t, k]) => {
        s.t(t, x + 235, 142, 'm bold', k); const g = Plot.axes(s, { ...AX, x, y: 160, w: 470, h: 270, xt: [], yt: [], xl: '', yl: '', keys: { [k]: {} } }); g.line('', { [k]: {} }).set(12, 110);
        [[2.4, 215], [5.6, 430]].forEach(([r, p]) => {
          const y = g.Y(12 * r + 110), up = k ? 44 : (y - g.Y(p)) * .5;
          s.g(Pic.house('b'), { [k]: { x: g.X(r), y: g.Y(p), k: .6 } });
          s.g(`<path class="s n sc" style="stroke-width:7" d="M0,-4V${-up}m-11,13l11,-13l11,13"/>`, { [k ? 2 : 0]: { x: g.X(r) + 48, y } });
        });
      });
      s.g('<text class="lg m"><tspan style="fill:var(--c)">b′</tspan> = b + η <tspan style="fill:var(--b)">(p − p̂)</tspan></text><text class="lg m" y="64"><tspan style="fill:var(--a)">m′</tspan> = m + η r <tspan style="fill:var(--b)">(p − p̂)</tspan></text>', { 0: { x: 325, y: 505 } });
      s.g('<text class="lg m"><tspan style="fill:var(--c)">b′</tspan> = b <tspan style="fill:var(--b)">±</tspan> η</text>', { 1: { x: 945, y: 505 } }); s.g('<text class="lg m"><tspan style="fill:var(--a)">m′</tspan> = m <tspan style="fill:var(--b)">±</tspan> η r</text>', { 1: { x: 945, y: 569 } });
      s.g('<path class="s n sa" style="stroke-width:6" d="M0,0H34"/>', { 3: { x: 1040, y: 584 } });
    },
  });

  S.push({
    id: 'watch-it-learn', title: 'Training: watch the line learn', steps: 4,
    say: ['Our six houses, a random line, and the square trick. Learning rate: 0.01.', 'After 10 steps the line is already near the houses. Each step used one random house.', 'After 100 steps it changes slowly. One pass over all six houses is called an epoch.', 'After 10,000 steps it is close to 50 per room and 100 at the start. Nobody told it these numbers.'],
    notes: 'This is the full algorithm. Start with random values for the slope and the intercept. Repeat many times: pick a random house, and update the line with the square trick or the absolute trick. The training here is real and runs in the browser. The slope gets close quickly, and the bias takes much longer. You can press the buttons to continue or to start again with another line. Because it learns from one house at a time, the numbers keep shaking a little around the best line.',
    draw(s) {
      const g = Plot.axes(s, { ...AX, y: 135, w: 700, h: 420 }), ghosts = Array.from({ length: 24 }, () => g.line('', { 0: {} }, 'stroke-width:1.5;opacity:.28')), line = g.line();
      HOMES.forEach(([r, p]) => s.g(small, { 0: { x: g.X(r), y: g.Y(p), k: .55 } }));
      const say = [150, 270, 390].map((y, i) => { s.t(['steps', 'weight m', 'bias b'][i], 900, y, 'dim'); return s.g('<text class="lg"></text>', { 0: { x: 900, y: y + 56 } }).firstElementChild; });
      let run = [[4, 30]], q, at = 0, seed = 5;
      const more = (n) => { while (run.length <= n) run.push(Plot.nudge(run[run.length - 1], HOMES[Math.floor(q() * 6)], .01)); };
      const show = (i) => { const [m, b] = run[i]; line.set(m, b); say[0].textContent = i.toLocaleString('en'); say[1].textContent = m.toFixed(1); say[2].textContent = b.toFixed(1); ghosts.forEach((e, j) => { const k = Math.round(j * i / 24); k < i ? e.set(...run[k]) : e.e.setAttribute('d', ''); }); at = i; };
      const go = (to, instant) => { more(to); const from = at; s.tween(1800, (t) => show(Math.round(from + (to - from) * t ** 2)), instant); };
      const fresh = (m, b) => { run = [[m, b]]; q = Deck.random(seed); show(0); };
      const ctl = s.html('<p class="ctl" style="left:900px;top:495px;gap:14px 26px;flex-wrap:wrap;width:340px"><button type="button">1 step</button><button type="button">100 steps</button><button type="button">New random line</button></p>'), [one, many, again] = ctl.children;
      one.addEventListener('click', () => go(at + 1, true)); many.addEventListener('click', () => go(at + 100));
      again.addEventListener('click', () => { s.tween(1, () => {}, true); seed++; const r = Deck.random(seed * 7); fresh(r() * 90 - 40, r() * 400); });
      s.on((n, instant) => { const to = [0, 10, 100, 10000][n]; if (instant || !n || run[0][0] !== 4 || at > to) { s.tween(1, () => {}, true); seed = 5; fresh(4, 30); more(to); if (n && !instant) { show([0, 0, 10, 100][n]); go(to); } else show(to); } else go(to); });
    },
  });

  S.push({
    id: 'practice-tricks', title: 'Practice: code the tricks', steps: 1,
    notes: 'Now let us code. Open the notebook in Google Colab. The missing parts are marked as TODO. The simple trick is already there, so read its four cases first. Then write the square trick and the absolute trick. Then write the loop that picks a random house and moves the line. Try different learning rates and different numbers of steps, and look at the lines it draws. We stop here in the first part of the lecture.',
    draw(s) {
      s.say.remove();
      s.html(`<ul class="fill" style="position:absolute;left:60px;right:60px;top:140px"><li style="margin-bottom:38px"><a href="https://colab.research.google.com/github/s7s/machine_learning_1/blob/master/linear_regression/Coding_linear_regression.ipynb" target="_blank" rel="noopener" style="font-size:44px;font-weight:700;letter-spacing:-.02em">Open the notebook in Colab</a><br>Look for the parts marked TODO.</li>${['<b>1. The simple trick.</b> It is ready. Read its four cases.', '<b>2. The square trick.</b> Two lines of code, no cases.', '<b>3. The absolute trick.</b> Two cases.', '<b>4. The loop.</b> Pick a random house, move the line, repeat.'].map((t) => `<li style="margin-bottom:22px;font-size:34px">${t}</li>`).join('')}</ul>`);
    },
  });
})();
