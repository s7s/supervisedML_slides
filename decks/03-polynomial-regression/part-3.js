/* Regularization. */
(() => {
  const S = window.SCENES, { TRAIN, VALID, FITS, AX, dots } = PR, { range, free, choice } = Plot;
  const n1 = (v) => v.toFixed(1), col = (c, t) => `<span style="color:var(--${c})">${t}</span>`, fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const lines = (s, rows) => { const box = s.html(`<div class="fill math">${rows.map(([t, , , note]) => `<p><span>${t}</span>${note ? `<small>${note}</small>` : ''}</p>`).join('')}</div>`); s.on((n) => rows.forEach(([, from, dim = 99], i) => { box.children[i].style.opacity = n < from ? 0 : n >= dim ? .4 : 1; })); };

  S.push({
    part: 'Regularization', icon: '<path class="s n" style="stroke-width:5" d="M-46,26Q0,-70 46,26"/><path class="s n sa" style="stroke-width:5" d="M-34,-40V-14m-9,-10l9,11l9,-11M34,-40V-14m-9,-10l9,11l9,-11"/>', lead: 'We can choose a simpler model, or stop early. The third way: keep the strong model, but make it pay for being complex.',
    id: 'broken-roof', title: 'Regularization: three ways to fix a roof', steps: 5,
    say: ['Your roof is broken and it is raining. There are three ways to fix it: a bandage, new tiles, or a titanium plate.', 'How much water still comes in? This is the performance cost.', 'How much do you pay? This is the complexity cost.', 'Add the two costs. The tiles win.', 'In machine learning, the leak is the error. The price is how complex the model is. We want a small sum.'],
    notes: 'The bandage from the pharmacy is cheap, but the water comes in. Titanium stops every drop, but nobody pays a hundred thousand dollars for that. The roof tiles leave one millilitre and cost a hundred dollars. We decide with the sum of both costs. In our language, the bandage underfits, the titanium overfits, and the tiles are just right. The performance cost is the error we already know. The next question is how to measure the complexity of a model.',
    draw(s) {
      const patch = ['<rect class="s b" x="-13" y="-5" width="26" height="10" rx="5"/><path class="s n sb" style="stroke-width:2" d="M-3,-5V5M3,-5V5"/>', '<path class="s b" style="stroke-width:2.5" d="M-22,-6H22V6H-22ZM-11,-6V6M0,-6V6M11,-6V6"/>', '<path class="s" style="stroke-width:2.5;fill:var(--line)" d="M-22,-7H22V7H-22Z"/><circle class="ink" cx="-16" r="2"/><circle class="ink" cx="16" r="2"/>'];
      const money = (v) => v.toLocaleString('en');
      [['Bandage', 1000, 1, 5], ['Tiles', 1, 100, 1], ['Titanium', 0, 100000, 0]].forEach(([t, leak, price, n], i) => {
        const x = 420 + i * 320;
        s.g(`${Pic.house()}<g transform="translate(17,-21) rotate(41)">${patch[i]}</g>`, { 0: { x, y: 225, k: 2.2 }, 3: { o: i === 1 ? 1 : .4 } }, { d: i * 120 }); s.t(t, x, 345, 'm bold');
        for (let k = 0; k < n; k++) s.g('<path class="s a" style="stroke-width:2.5" d="M0,-11C8,0 8,9 0,9S-8,0 0,-11Z"/>', { 1: { x: x + 14 + (k % 3) * 20, y: 235 + Math.floor(k / 3) * 28 }, 3: { o: i === 1 ? 1 : .4 } }, { d: 100 + k * 90 });
        s.t(`${money(leak)} ml`, x, 415, 'lg m', 1); s.t(`$${money(price)}`, x, 480, 'lg m', 2); s.t(money(leak + price), x, 562, `lg m ${i === 1 ? 'ta' : 'tb'}`, 3);
      });
      s.t('leak', 80, 412, 'bold', 1, 4); s.t('price', 80, 477, 'bold', 2, 4); s.t('error', 80, 412, 'bold tb', 4); s.t('complexity', 80, 477, 'bold tc', 4); s.t('sum', 80, 560, 'bold', 3); s.g('<path class="s n sl" d="M80,500H1200"/>', { 3: {} });
      s.g('<circle class="s n sa" style="stroke-width:5" r="45"/>', { 3: { x: 740, y: 549 } });
    },
  });

  S.push({
    id: 'big-weights', title: 'Complexity: count the weights, or measure them?', steps: 4,
    say: ['This model has degree 10. It has ten weights, and it is very complex.', 'Now make the weights of x³ to x¹⁰ smaller. Same degree, same number of weights.', 'When they are close to zero, it draws a simple parabola.', 'So the number of weights does not tell us enough. Their size matters: larger weights, more complexity.'],
    notes: 'You could say that a model with more weights is more complex. But look at this. The model has degree ten the whole time. When the weights of the high powers go to zero, those powers are still there, but they do nothing, and what remains is a parabola. So we look at the values of the weights, not at how many there are. To compare sizes fairly, the features should be on the same scale, as we saw in the last lecture.',
    draw(s) {
      const g = Plot.axes(s, { ...AX, x: 110, y: 130, w: 700, h: 415 }), c = g.curve('sb'); dots(s, g, TRAIN, 'train');
      s.t('weights of x³ … x¹⁰', 1030, 270, 'm bold'); const num = s.g('<text class="xl m tb"></text>', { 0: { x: 1030, y: 375 } }).firstElementChild; s.t('degree 10', 1030, 190, 'lg m');
      const ctl = s.html(`<p class="ctl" style="left:880px;top:430px">${range('q', 'Size', 0, 100, 100, 1, 220)}</p>`), input = ctl.querySelector('input'); free(input);
      const cur = [1], draw = () => { const [q] = cur; c.set((x) => FITS[2](x) + q * (FITS[10](x) - FITS[2](x))); num.textContent = `${Math.round(q * 100)}%`; num.style.fill = q < .1 ? 'var(--a)' : ''; };
      input.addEventListener('input', () => { cur[0] = input.value / 100; draw(); });
      s.on((n, instant) => { const to = [1, .3, .01, .01][n]; input.value = to * 100; Plot.glide(s, cur, [to], 1800, draw, instant); });
    },
  });

  S.push({
    id: 'l1-and-l2', title: 'L1 and L2: a number for complexity', steps: 5,
    say: ['Three models. We can see that the third is the most complex. But we need a number.', 'L1 norm: add the absolute values of the weights.', 'L2 norm: add the squares of the weights.', 'The order is the same. L2 gives large weights much more importance.', 'The number alone, the bias, does not count. It only moves the curve up and down.'],
    notes: 'There are two common ways. The first one adds the absolute values. It is called the L1 norm, and the method that uses it is called lasso. The second one adds the squares, and the method is called ridge. A student asked why we do not take the square root. Strictly, the L2 norm has a root, and what we use here is the squared norm. Without the root the derivative is much easier, and the order of the models does not change. We never punish the bias, because it does not make the curve more complicated.',
    draw(s) {
      const b = (t) => `<tspan class="bias" style="transition:opacity .4s">${t}</tspan>`;
      const M = [['ŷ = 2x', ' + 3', 2, 4], ['ŷ = −x² + 6x', ' − 2', 7, 37], ['ŷ = x⁹ + 4x⁸ − 9x⁷ + 3x⁶ − 14x⁵', '', 49, 425]], Y = [235, 335, 435];
      const rows = M.map(([t, u], i) => s.g(`<text class="${i > 1 ? '' : 'lg'}" style="font-size:36px;font-weight:700">${t}${u ? b(u) : ''}</text>${i > 1 ? `<text style="font-size:36px;font-weight:700" x="58" y="46">− 2x⁴ − 9x³ + x² + 6x${b(' + 10')}</text>` : ''}`, { 0: { x: 80, y: Y[i] } }, { d: i * 150 }));
      s.g('<text class="m bold ta">L1</text><text class="m sm dim" y="34">Σ |w|</text>', { 1: { x: 890, y: 145 } }); s.g('<text class="m bold tc">L2</text><text class="m sm dim" y="34">Σ w²</text>', { 2: { x: 1090, y: 145 } });
      M.forEach(([, , p, q], i) => { s.t(p, 890, Y[i] + (i > 1 ? 22 : 0), 'lg m ta', 1); s.t(q, 1090, Y[i] + (i > 1 ? 22 : 0), 'lg m tc', 2); });
      s.t('Model 2:  |−1| + |6| = 7', 80, 570, 'bold ta', 1, 2); s.t('Model 2:  (−1)² + 6² = 37', 80, 570, 'bold tc', 2, 3);
      s.on((n) => rows.forEach((r) => r.querySelectorAll('.bias').forEach((e) => { e.style.opacity = n === 4 ? .25 : 1; })));
    },
  });

  S.push({
    id: 'a-new-cost', title: 'New cost: the error plus the complexity', steps: 5,
    say: ['Everything we ask from a model, we ask with the cost function. Until now, it was only the error.', 'Add the complexity to it. With L1, this is called lasso.', 'With L2, it is called ridge.', 'λ (“lambda”) says how much complexity costs. With λ = 0 there is no regularization.', 'If λ is too large, the model cares only about small weights, and it underfits. We choose λ with the validation set.'],
    notes: 'How do I tell the model that I want small weights? I speak to the model only through its cost function. So I write my new wish there. Now training must reduce both parts. Lambda controls the balance. If it grows, small weights become more important than a small error. If it is zero, the second part disappears and we are back to normal regression. Lambda is a hyperparameter. In scikit-learn it is called alpha. My slide wrote the error as a sum and the update with an average. Here both use the average, and the bias is not part of the sum of weights.',
    draw(s) {
      lines(s, [
        [`J = ${fr('1', '2n')} Σ (p̂ − p)²`, 0, 1, 'only the error'],
        [`J = ${fr('1', '2n')} Σ (p̂ − p)² + ${col('b', 'λ')} ${col('a', 'Σ |w|')}`, 1, 99, col('a', 'L1, lasso')],
        [`J = ${fr('1', '2n')} Σ (p̂ − p)² + ${col('b', 'λ')} ${col('c', 'Σ w²')}`, 2, 99, col('c', 'L2, ridge')],
        [`${col('b', 'λ = 0')}`, 3, 99, 'no regularization'],
        [`${col('b', 'λ too large')}`, 4, 99, 'underfitting'],
      ]);
    },
  });

  S.push({
    id: 'who-pulls-harder', title: 'Lambda: who pulls the weight harder?', steps: 5,
    say: ['Take one weight. The error is smallest at w = 2, so the error pulls the weight there.', 'The complexity is smallest at 0, so it pulls the weight to zero.', 'Training looks for the lowest point of the sum. It is somewhere between them.', 'A larger λ pulls harder, and the weight moves closer to zero.', 'Try it, with L1 and with L2. Can you bring the weight to exactly zero?'],
    notes: 'Think of two people who pull the same rope. The error wants the weight to be two. The complexity wants it to be zero. Lambda decides who is stronger. For a weight that does not matter for the error, nobody pulls on the other side, so it goes to zero easily. For an important weight, the error pulls back. With L1 and a large lambda, the weight arrives at exactly zero. With L2 it gets very small, but it never arrives. We will see why in a moment.',
    draw(s) {
      const g = Plot.axes(s, { xs: [-2, 4], ys: [0, 5], xt: [0, 1, 2, 3, 4], xl: 'weight w', yl: 'Cost', x: 90, y: 130, w: 700, h: 440 }), err = g.curve('sb', { 0: {}, 2: { o: .55 } }), com = g.curve('sc', { 1: {}, 2: { o: .55 } }), all = g.curve('', { 2: {} }, 'stroke-width:7');
      const e = (w) => .5 * (w - 2) ** 2; err.set(e); s.t('error', 860, 512, 'bold tb'); s.t('+ complexity', 860, 550, 'bold tc', 1); s.t('= sum', 860, 588, 'bold', 2);
      const ball = s.g('<circle class="solid-a" r="15"/>', { 0: {} }), val = s.g('<text class="lg"></text>', { 0: { x: 860, y: 210 } }).firstElementChild, lam = s.g('<text class="lg tc"></text>', { 1: { x: 860, y: 275 } }).firstElementChild, tip = s.g('<text class="bold ta"></text>', { 4: { x: 860, y: 330 } }).firstElementChild;
      const ctl = s.html(`<div class="ctl" style="left:860px;top:352px;flex-direction:column;gap:20px"><p class="kinds" style="display:flex;gap:26px"><button type="button">L1</button><button type="button">L2</button></p>${range('lam', 'λ', 0, 3, .5, .05, 270)}</div>`), input = ctl.querySelector('input'); free(input);
      let kind = 0; const cur = [.5];
      const draw = () => { const [l] = cur, on = s.step, pen = (w) => (kind ? l * w * w : l * Math.abs(w)), w = on < 2 ? 2 : kind ? 2 / (1 + 2 * l) : Math.max(0, 2 - l), sum = (v) => e(v) + pen(v); com.set(pen); all.set(sum); ball.style.transition = 'opacity .5s'; ball.style.transform = `translate(${g.X(w)}px,${g.Y(on < 2 ? e(w) : sum(w))}px)`; val.textContent = `w = ${w.toFixed(2)}`; lam.textContent = `λ = ${l.toFixed(2)}`; tip.textContent = w === 0 ? 'exactly zero' : ''; };
      const pick = choice(ctl.querySelector('.kinds'), (i) => { kind = i; draw(); });
      input.addEventListener('input', () => { cur[0] = +input.value; draw(); });
      s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; kind = 0; pick(0); const to = n === 3 ? 1.4 : n === 4 ? 1 : .5; input.value = to; Plot.glide(s, cur, [to], 1500, draw, instant); });
    },
  });

  S.push({
    id: 'new-update-rule', title: 'New update rule: every step pulls toward zero', steps: 5,
    say: ['This is the update from the last lecture: move against the slope of the error.', 'With L2, the slope of λ w² is 2λ w. So we also take away a part of the weight itself.', 'With L1, the slope of λ |w| is λ or −λ. It depends only on the sign of the weight.', 'If m is positive, the last part is negative. If m is negative, it is positive. Both ways lead to zero.', 'The bias keeps its old rule.'],
    notes: 'The cost now has two parts, so the slope has two parts too. The first part is the one we know. For L2, the derivative of the square brings the two down, so the new part is two lambda times m. For L1, the derivative of the absolute value is plus one or minus one, the sign of m. Try it with a positive weight and with a negative weight. In both cases the new part moves the weight toward zero. At exactly zero the absolute value has a corner, and L1 needs a small extra rule there.',
    draw(s) {
      const base = `m − η ${fr('1', 'n')} Σ (p̂ − p) r`;
      lines(s, [
        [`${col('a', 'm′')} = ${base}`, 0, 1, 'without regularization'],
        [`${col('a', 'm′')} = ${base} ${col('c', '− η 2λ m')}`, 1, 99, col('c', 'L2')],
        [`${col('a', 'm′')} = ${base} ${col('b', '∓ η λ')}`, 2, 99, col('b', 'L1')],
        [`${col('b', '− η λ')}<span style="font-weight:500"> if m > 0,   </span>${col('b', '+ η λ')}<span style="font-weight:500"> if m &lt; 0</span>`, 3],
        [`${col('c', 'b′')} = b − η ${fr('1', 'n')} Σ (p̂ − p)`, 4, 99, 'the bias'],
      ]);
    },
  });

  S.push({
    id: 'fixed-or-percentage', title: 'L1 or L2: fixed steps, or a percentage', steps: 5,
    say: ['Forget the error for a moment, and watch only the pull toward zero. Both weights start at 1.', 'L1 takes the same amount every time, η λ. L2 takes a percentage of what is left, here one half.', 'L1 arrives at zero. L2 gets smaller and smaller, but never arrives.', 'Near zero, L1 would jump over it. So if |w| is smaller than η λ, we set it to zero. This is soft thresholding.', 'So L1 removes features that do not help. L2 keeps them all, with small weights.'],
    notes: 'With L1 the step has a fixed size, so after enough steps the weight is zero. With L2 the step depends on the weight. One becomes a half, then a quarter, then an eighth. It gets close to zero but never reaches it. This is why L1 can select features for us: when a weight is zero, that feature is out. When should you use each one? If you believe that many features have nothing to do with the problem, use L1. If you think that all of them matter, use L2. If you do not know, try both, or mix them.',
    draw(s) {
      const X = (v) => 170 + v * 920, L1 = Array.from({ length: 9 }, (_, i) => 1 - i * .125), L2 = Array.from({ length: 9 }, (_, i) => .5 ** i);
      [['L1', 260, L1, 'b', 'tb', 'the same step every time'], ['L2', 490, L2, 'c', 'tc', 'half of what is left']].forEach(([t, y, v, c, tc, d]) => {
        s.g(`<path class="s n sl" style="stroke-width:5" d="M${X(0)},${y}H${X(1.03)}"/><path class="s n" style="stroke-width:5" d="M${X(0)},${y - 26}V${y + 26}"/><text class="m bold" x="${X(0)}" y="${y + 62}">0</text><text class="m bold" x="${X(1)}" y="${y + 62}">1</text>`); s.t(t, 70, y + 16, `lg ${tc}`); s.t(d, 640, y + 62, 'm', 1);
        const hop = (i) => `M${X(v[i])},${y - 16}Q${(X(v[i]) + X(v[i + 1])) / 2},${y - 16 - Math.max(8, (v[i] - v[i + 1]) * 200)} ${X(v[i + 1]) + 4},${y - 16}`;
        for (let i = 0; i < 8; i++) { const at = i < 3 ? 1 : 2, e = s.pen(hop(i), at, 's' + c); e.style.transitionDelay = `${(i < 3 ? i : i - 3) * 260}ms`; s.g(`<circle class="s ${c}" r="8"/>`, { [at]: { x: X(v[i]), y } }, { d: (i < 3 ? i : i - 3) * 260 }); }
        s.g(`<circle class="solid-${c}" r="16"/>`, { 0: { x: X(1), y }, 1: { x: X(v[3]) }, 2: { x: X(v[8]) } }, { d: 300 });
      });
      s.g(`<rect class="s fb" style="stroke:none" x="${X(0) - 44}" y="232" width="88" height="56" rx="28"/><path class="s n" style="stroke-width:5" d="M${X(0)},234V286"/><circle class="solid-b" r="16" cx="${X(0)}" cy="260"/><text class="bold tb" x="${X(0) - 60}" y="205">set to zero</text>`, { 3: {}, 4: { o: 0 } });
      s.t('L1 selects features', 640, 180, 'm lg tb', 4); s.t('L2 keeps all, but small', 640, 405, 'm lg tc', 4);
    },
  });

  /* The ten weights of the model as bars. */
  const UP = ['x', 'x²', 'x³', 'x⁴', 'x⁵', 'x⁶', 'x⁷', 'x⁸', 'x⁹', 'x¹⁰'];
  const bars = (s, x, y) => {
    const rows = UP.map((t, i) => { const Y = y + i * 41; s.t(t, x, Y + 9, 'e bold'); return [s.g('<rect class="s a" style="stroke-width:2.5"/>').firstElementChild, s.g('<text class="sm"></text>').firstElementChild, Y]; });
    s.g(`<path class="s n sl" d="M${x + 145},${y - 24}V${y + 393}"/>`);
    return (w) => rows.forEach(([r, t, Y], i) => { const v = w[i], l = Math.min(120, Math.abs(v) * 13); r.setAttribute('x', x + 145 - (v < 0 ? l : 0)); r.setAttribute('y', Y - 13); r.setAttribute('width', l); r.setAttribute('height', 26); r.style.opacity = l > .2 ? 1 : 0; r.setAttribute('class', `s ${Math.abs(v) * 13 > 120 ? 'b' : 'a'}`); t.setAttribute('x', x + 282); t.setAttribute('y', Y + 9); t.textContent = Math.abs(v) < 1e-9 ? '0' : Math.abs(v) >= 10 ? String(Math.round(v)).replace('-', '−') : n1(v).replace('-', '−'); t.style.fill = Math.abs(v) < 1e-9 ? 'var(--line)' : ''; t.style.fontWeight = Math.abs(v) < 1e-9 ? 500 : 700; });
  };
  const NONE = Poly.shrink(TRAIN, 10);

  S.push({
    id: 'calm-the-curve', title: 'Regularization: calm a curve of degree 10', steps: 5,
    say: ['Our overfit model, without regularization. Look at the weights: some are in the hundreds.', 'With L2 and λ = 0.01, every weight is small, and the curve is calm. The validation error falls.', 'With L1 and λ = 0.3, only three weights are left. The machine found x and x² by itself.', 'With a very large λ, the weights are almost gone and the model underfits.', 'Move λ and find the lowest validation error, first with L1, then with L2.'],
    notes: 'This is the example from the notebook, but smaller: degree ten in place of two hundred. We do not change the model. We only add a price for large weights. The wild curve becomes calm, and the validation error goes down. With L1, seven of the ten features disappear. You may ask why x to the tenth is still there. At the two ends of this data it behaves a little like x squared, so the machine uses a bit of it. Real data is like that: the selection is useful, but not perfect. The weights belong to scaled features.',
    draw(s) {
      const g = Plot.axes(s, { ...AX, xt: [], yt: [], x: 70, y: 130, w: 560, h: 390 }), c = g.curve(); dots(s, g, TRAIN, 'train', undefined, .9); dots(s, g, VALID, 'valid', undefined, .9);
      const put = bars(s, 690, 150), tr = s.g('<text></text>', { 0: { x: 1075, y: 200 } }).firstElementChild, va = s.g('<text class="bold"></text>', { 0: { x: 1075, y: 290 } }).firstElementChild; s.t('training', 1075, 164, 'sm dim'); s.t('validation', 1075, 254, 'sm dim');
      const lam = s.g('<text class="bold"></text>', { 0: { x: 1075, y: 380 } }).firstElementChild, kindT = s.g('<text class="bold tc"></text>', { 0: { x: 1075, y: 344 } }).firstElementChild;
      const ctl = s.html(`<div class="ctl" style="left:70px;top:540px"><span class="kinds" style="display:flex;gap:26px"><button type="button">L1</button><button type="button">L2</button></span>${range('lam', 'λ', 0, 100, 0, 1, 330)}</div>`), input = ctl.querySelector('input'); free(input);
      const L = (v) => (v ? 10 ** (v / 100 * 4 - 3) : 0), back = (l) => (l ? Math.round((Math.log10(l) + 3) * 25) : 0); let kind = 1;
      const go = (l, instant) => { const m = l ? (kind ? Poly.shrink(TRAIN, 10, 0, l) : Poly.shrink(TRAIN, 10, l, 0)) : NONE; put(m.w); tr.textContent = n1(Poly.rmse(m.f, TRAIN)); const e = Poly.rmse(m.f, VALID); va.textContent = n1(e); va.style.fill = e < 3.6 ? 'var(--a)' : 'var(--b)'; kindT.textContent = l ? (kind ? 'L2, ridge' : 'L1, lasso') : ''; lam.textContent = `λ = ${l < .1 ? +l.toFixed(3) : l < 1 ? +l.toFixed(2) : n1(l)}`; Plot.glide(s, c.v, c.sample(m.f), instant ? 0 : 1300, c.draw, instant); };
      const pick = choice(ctl.querySelector('.kinds'), (i) => { kind = i; go(L(+input.value)); });
      input.addEventListener('input', () => go(L(+input.value), true));
      s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; const [k, l] = [[1, 0], [1, .01], [0, .3], [1, 10], [0, .01]][n]; kind = k; pick(k); input.value = back(l); go(l, instant); });
    },
  });

  S.push({
    id: 'elastic-net', title: 'Elastic Net: a mix of L1 and L2', steps: 5,
    say: ['Not sure which one to use? Elastic Net adds both parts to the cost.', 'r decides the mix. With r = 1 only L1 is left: lasso.', 'With r = 0 only L2 is left: ridge.', 'Between them you get some of both: a few zeros, and small weights.', 'In scikit-learn, r is called l1_ratio and λ is called alpha.'],
    notes: 'Elastic Net puts the two together. The letter r tells how much we take from each side. If r is one, the L2 part is multiplied by zero and disappears. If r is zero, the L1 part disappears. Between zero and one we have both. The half in the L2 part is only there to make the derivative tidy, as before. So with Elastic Net we have two hyperparameters to choose, lambda and r, and again we choose them with validation data.',
    draw(s) {
      s.g(`<text class="lg" style="font-size:38px">J = error + <tspan style="fill:var(--b)">r λ Σ|w|</tspan> + <tspan style="fill:var(--c)">½ (1 − r) λ Σw²</tspan></text>`, { 0: { x: 60, y: 170 } });
      const g = Plot.axes(s, { ...AX, xt: [], yt: [], x: 70, y: 220, w: 520, h: 290 }), c = g.curve(); dots(s, g, TRAIN, 'train', undefined, .8);
      const put = bars(s, 890, 158), name = s.g('<text class="lg"></text>', { 0: { x: 640, y: 290 } }).firstElementChild, kind = s.g('<text class="bold"></text>', { 0: { x: 640, y: 335 } }).firstElementChild;
      s.t('l1_ratio = r', 640, 420, 'bold', 4); s.t('alpha = λ', 640, 458, 'bold', 4);
      const ctl = s.html(`<p class="ctl" style="left:70px;top:535px"><span>ridge</span>${range('r', '', 0, 100, 50, 1, 330)}<span>lasso</span></p>`), input = ctl.querySelector('input'); free(input); input.setAttribute('aria-label', 'r');
      const cur = [.5], draw = () => { const r = Math.round(cur[0] * 100) / 100, m = Poly.shrink(TRAIN, 10, r * .3, (1 - r) * .15); c.set(m.f); put(m.w); name.textContent = `r = ${r.toFixed(2)}`; kind.textContent = r === 1 ? 'lasso' : r === 0 ? 'ridge' : 'both'; kind.style.fill = r === 1 ? 'var(--b)' : r === 0 ? 'var(--c)' : ''; };
      input.addEventListener('input', () => { cur[0] = input.value / 100; draw(); });
      s.on((n, instant) => { const to = [.5, 1, 0, .5, .5][n]; input.value = to * 100; Plot.glide(s, cur, [to], 1500, draw, instant); });
    },
  });
})();
