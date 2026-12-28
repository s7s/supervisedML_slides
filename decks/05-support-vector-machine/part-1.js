/* Welcome, the margin, and the two lines with the hinge loss. */
(() => {
  const S = (window.SCENES = []), { range, free, glide } = Plot;
  const mini = (v, n = 1) => v.toFixed(n).replace('-', '−'), col = (c, t) => `<span style="color:var(--${c})">${t}</span>`, fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const lines = (s, rows) => { const box = s.html(`<div class="fill math">${rows.map(([t, , , note]) => `<p><span>${t}</span>${note ? `<small>${note}</small>` : ''}</p>`).join('')}</div>`); s.on((n) => rows.forEach(([, from, dim = 99], i) => { box.children[i].style.opacity = n < from ? 0 : n >= dim ? .4 : 1; })); };
  /* Class 1 is a blue circle and class 0 is an orange square. */
  const cell = (l, r = 14) => (l ? `<circle class="s a" r="${r}"/>` : `<rect class="s b" x="${-r + 1}" y="${-r + 1}" width="${2 * r - 2}" height="${2 * r - 2}"/>`);
  const dots = (s, g, pts, keys = { 0: {} }, r = 14, wait = 0) => pts.map(([x, y, l], i) => s.g(cell(l, r), Object.fromEntries(Object.entries(keys).map(([n, v]) => [n, { x: g.X(x), y: g.Y(y), ...v }])), { d: i * wait }));
  const rings = (s, g, pts, r = 25, cls = '') => { const all = pts.map(([x, y]) => s.g(`<circle class="s n ${cls}" style="stroke-width:5" r="${r}"/>`, { 0: { x: g.X(x), y: g.Y(y) } }).firstElementChild); return (test) => all.forEach((e, i) => { e.style.opacity = test(i) ? 1 : 0; }); };
  /* The boundary w·x + b = 0 with its two lines, +1 and −1. The street between them stays empty. */
  const street = (s, g, keys = { 0: {} }) => { const z = g.zones(keys), m = g.cut('', keys), p = g.cut('sa dash', keys, 'stroke-width:4'), q = g.cut('sb dash', keys, 'stroke-width:4'); return { set(a, b, c) { z.set(a, b, c, 1); m.set(a, b, c); p.set(a, b, c - 1); q.set(a, b, c + 1); } }; };
  const TRI = [[.6, 2.1, 0], [.9, .9, 0], [2, 1.1, 0], [1.6, 3.5, 1], [2.7, 3.4, 1], [3.3, 2.4, 1]], BOX = { xs: [0, 4], ys: [0, 4] }, BEST = SVM.classify(TRI, { C: 1000 }), W = [...BEST.w, BEST.b];
  window.SV = { mini, col, fr, lines, cell, dots, rings, street, TRI, BOX, W };

  S.push({
    part: 'Welcome', intro: true, id: 'welcome', title: 'Support Vector Machine', big: true, steps: 3,
    say: ['Lecture 5', 'Many lines can separate the same data without a mistake.', 'The support vector machine looks for the one with the widest street around it.'],
    notes: 'We began with linear regression, then the perceptron, then logistic regression. Today we take another kind of model, the support vector machine, or SVM. It can do classification and regression. We start with classification. At the end we also use it for regression. This is a strong model, and it brings two ideas that you will meet again in machine learning: the margin and the kernel.',
    draw(s) {
      const g = Plot.axes(s, { xs: [0, 8], ys: [0, 3], x: 60, y: 190, w: 1160, h: 390, keys: { 0: { o: 0 } } }), P = [[.8, .8, 0], [1.6, 1.7, 0], [2.2, .6, 0], [2.9, 1.35, 0], [3.4, .5, 0], [4.3, 2.55, 1], [5, 1.7, 1], [5.8, 2.4, 1], [6.4, 1.2, 1], [7.2, 2, 1]], m = SVM.classify(P, { C: 1000 }), z = g.zones({ 2: {} }), c = g.cut('', { 1: {} }), e1 = g.cut('sa dash', { 2: {} }, 'stroke-width:4'), e0 = g.cut('sb dash', { 2: {} }, 'stroke-width:4');
      dots(s, g, P, undefined, 20, 70); const cur = [0], draw = () => { const k = cur[0]; c.set(...m.w, m.b); z.set(...m.w, m.b, k); e1.set(...m.w, m.b - k); e0.set(...m.w, m.b + k); }; s.on((q, instant) => glide(s, cur, [q > 1 ? 1 : 0], 1500, draw, instant));
    },
  });

  /* ---- The margin ---- */
  const LINE1 = [-.04, 1, -2.16], LINE3 = [1, .2, -2.25], NEWS = [[2.8, 2.2, 1], [2.15, .9, 0]];
  S.push({
    part: 'Margin', icon: '<path class="s n" style="stroke-width:5" d="M-34,30L34,-30"/><path class="s n sl dash" d="M-48,12L14,-42M-14,42L48,-12"/>', next: 'Today has seven topics', lead: 'First: many lines work. Which one is the best?',
    id: 'which-line', title: 'Linear boundary: which line is the best?', steps: 3,
    say: ['Three models for the same data. None of them makes a mistake. Which one do you choose?', 'Two new points arrive. They are close to their own classes, but the first and the third model get one wrong.', 'The middle line is far from all the points, so it has space for new data.'],
    notes: 'Let the room vote before you continue. All three lines have zero errors on the training data, so an error function that counts mistakes cannot choose. But the first and the third line pass very close to some points. New data is never exactly like the old data. A new point that is a little different will fall on the wrong side. The middle line leaves a distance on both sides, so it is safer. This is the idea of the SVM.',
    draw(s) {
      [LINE1, W, LINE3].forEach((w, i) => { const g = Plot.axes(s, { ...BOX, x: 60 + i * 400, y: 150, w: 350, h: 330 }); g.zones().set(...w); g.cut().set(...w); dots(s, g, TRI); dots(s, g, NEWS, { 1: {} }); NEWS.forEach(([x, y, l]) => { if ((w[0] * x + w[1] * y + w[2] >= 0 ? 1 : 0) !== l) s.g('<circle class="s n" style="stroke-width:5" r="26"/>', { 1: { x: g.X(x), y: g.Y(y) } }, { d: 400 }); }); s.t(['Model 1', 'Model 2', 'Model 3'][i], 235 + i * 400, 535, `m lg ${i === 1 ? 'pick' : ''}`); });
      s.on((n) => { s.section.querySelector('.pick').style.fill = n > 1 ? 'var(--a)' : ''; });
    },
  });

  const at = (t) => { const u = [Math.cos(t * Math.PI / 180), Math.sin(t * Math.PI / 180)], v = TRI.map(([x, y]) => u[0] * x + u[1] * y), lo = Math.max(...v.slice(0, 3)), hi = Math.min(...v.slice(3)); return { u, lo, hi, w: hi - lo }; }, TOP = Array.from({ length: 181 }, (_, i) => i / 2).reduce((a, b) => (at(b).w > at(a).w ? b : a));
  S.push({
    id: 'the-margin', title: 'Margin: the street between two classes', steps: 5,
    say: ['Think of the boundary as a street, not as a line.', 'Make the street wider, until it touches the nearest points of both classes.', 'The width of this street is called the margin.', 'Turn the street. For every direction it has a different width.', 'The best boundary is in the middle of the widest street. Find it yourself.'],
    notes: 'The street must be empty, so it can grow only until it touches a point. The boundary is the middle of the street. If you turn it, some directions allow only a narrow street, and some allow no street at all. The SVM finds the direction with the widest one. Let a student use the slider and look at the number. Notice which points stop the street, because these points will get a name soon.',
    draw(s) {
      const g = Plot.axes(s, { ...BOX, x: 130, y: 130, w: 500, h: 440 }), z = g.zones(), c = g.cut(), e1 = g.cut('sa dash', undefined, 'stroke-width:4'), e0 = g.cut('sb dash', undefined, 'stroke-width:4'); dots(s, g, TRI, undefined, 16);
      s.t('margin', 740, 230, 'lg', 2); const num = s.g('<text class="xl"></text>', { 2: { x: 740, y: 320 } }).firstElementChild, msg = s.g('<text class="bold ta"></text>', { 3: { x: 740, y: 375 } }).firstElementChild;
      const ctl = s.html(`<p class="ctl" style="left:740px;top:440px">${range('turn', 'Turn', 0, 90, 90, .5, 330)}</p>`), input = ctl.querySelector('input'); free(input);
      const cur = [TOP, 0], draw = () => { const [t, k] = cur, m = at(t), mid = (m.lo + m.hi) / 2, h = Math.max(0, m.w) / 2 * k; z.set(...m.u, -mid, h); c.set(...m.u, -mid); e1.set(...m.u, -mid - h); e0.set(...m.u, -mid + h); num.textContent = m.w > 0 ? m.w.toFixed(2) : '0'; msg.textContent = m.w <= 0 ? 'No empty street here' : m.w > at(TOP).w - .012 ? 'The widest street' : ''; };
      input.addEventListener('input', () => { cur[0] = +input.value; draw(); }); s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; const t = n < 3 ? TOP : 76; input.value = t; glide(s, cur, [t, n ? 1 : 0], 1500, draw, instant); });
    },
  });

  S.push({
    id: 'two-goals', title: 'SVM error: two goals in one number', steps: 3,
    say: ['We talk to a model through its error function. So we need an error that knows both goals.', 'First goal: put every point on its own side. This is the classification error.', 'Second goal: keep the street wide. This is the distance error. The SVM adds the two.'],
    notes: 'Until now we asked our models only for a good performance. Now we also want a distance from both classes. How do we say this to a model? Always through the cost function. So the error of the SVM has two parts, and we will build them one by one. First the classification error, then the distance error.',
    draw(s) {
      const wide = W.map((v) => v * .55), thin = W.map((v) => v * 5);
      [[wide, 150, [...TRI, [2.75, 1.65, 0]], 1, 'few mistakes'], [thin, 730, TRI, 2, 'a wide street']].forEach(([w, x, P, n]) => { const g = Plot.axes(s, { ...BOX, x, y: 220, w: 400, h: 270, keys: { [n]: {} } }); street(s, g, { [n]: {} }).set(...(n === 1 ? W : w)); dots(s, g, P, { [n]: {} }, 12); if (n === 1) s.g('<circle class="s n" style="stroke-width:5" r="24"/>', { 1: { x: g.X(2.75), y: g.Y(1.65) } }, { d: 400 }); else s.g('<path class="s n sc" style="stroke-width:5" d="M-14,-14L-54,-44m15,1l-15,-1l2,15M14,14L54,44m-15,-1l15,1l-2,-15"/>', { 2: { x: g.X(1.9), y: g.Y(2.25) } }); });
      s.t('error  =  ?', 60, 172, 'lg', 0, 1); s.t('error  =', 60, 172, 'lg', 1); s.t('classification error', 225, 172, 'lg ta', 1); s.t('+', 700, 172, 'lg m', 2); s.t('distance error', 760, 172, 'lg tc', 2); s.g(`${cell(0, 34)}<path class="s n" style="stroke-width:6" d="M90,60L230,-60"/><g transform="translate(320)">${cell(1, 34)}</g>`, { 0: { x: 480, y: 360 }, 1: { o: 0 } }); s.t('few mistakes', 350, 545, 'm bold ta', 1); s.t('a wide street', 930, 545, 'm bold tc', 2);
    },
  });

  /* ---- Two lines ---- */
  const EX = [2, 3, -6], VIEW = { xs: [0, 4.4], ys: [0, 2.9], xl: 'x₁', yl: 'x₂' };
  S.push({
    part: 'Two lines', icon: '<path class="s n sa" style="stroke-width:5" d="M-24,-34L44,14"/><path class="s n sb" style="stroke-width:5" d="M-44,-14L24,34"/>', lead: 'We know what we want: few mistakes and a wide street. First, the mistakes.',
    id: 'one-line-to-two', title: 'Two lines: shift the boundary both ways', steps: 4,
    say: ['We begin with one boundary, as in logistic regression: 2x₁ + 3x₂ − 6 = 0.', 'Shift it until the score is 1. Call this line L+.', 'Shift it to the other side, until the score is −1. Call this line L−.', 'The three lines are parallel, because only the last number changes. The street is between L+ and L−.'],
    notes: 'In logistic regression we can also think of two lines, one for each class, but they lie on top of each other. In the SVM we pull them apart. One is where the score equals plus one, and the other is where it equals minus one. The weights are the same, so the lines are parallel. A small correction to my old slide: the text there says plus six, but the picture is drawn with minus six.',
    draw(s) {
      const g = Plot.axes(s, { ...VIEW, x: 130, y: 130, w: 550, h: 430 }), m = g.cut(), p = g.cut('sa dash', { 1: {} }, 'stroke-width:5'), q = g.cut('sb dash', { 2: {} }, 'stroke-width:5'); m.set(...EX); const cur = [0, 0], draw = () => { p.set(2, 3, -6 - cur[0]); q.set(2, 3, -6 + cur[1]); }; s.on((n, instant) => glide(s, cur, [n > 0 ? 1 : 0, n > 1 ? 1 : 0], 1200, draw, instant));
      s.t('L+   2x₁ + 3x₂ − 6 = 1', 725, 250, 'lg ta', 1); s.t('2x₁ + 3x₂ − 6 = 0', 806, 325, 'lg', 0); s.t('L−   2x₁ + 3x₂ − 6 = −1', 725, 400, 'lg tb', 2);
    },
  });

  const PAY = [[3, 1.75, 1], [2.05, 2.35, 1], [.7, .75, 0], [1.6, .35, 0], [1.4, 1.15, 1], [2.3, 1.15, 0]];
  S.push({
    id: 'each-line-one-class', title: 'Two lines: each one watches its own class', steps: 5,
    say: ['L+ watches the blue points. It wants all of them above it.', 'L− watches the orange points. It wants all of them below it.', 'A blue point below L+ has an error, even if it is on the correct side of the boundary.', 'An orange point above L− also has an error. The farther it is from its line, the larger the error.', 'So no point can stay in the street for free. Both classes push to keep it empty.'],
    notes: 'This is the most important picture of the linear SVM. Every line cares about one class only. For L plus, any blue point above it costs nothing, and any blue point below it costs something. For L minus it is the opposite. Now look at a point inside the street. If it is blue, it is below L plus. If it is orange, it is above L minus. So it always has an error. On my old slide one point received two errors, one from each line. In the real formula each point pays only to the line of its own class.',
    draw(s) {
      const g = Plot.axes(s, { ...VIEW, x: 130, y: 130, w: 720, h: 440 }); const z = g.zones(); z.set(...EX, 1); g.cut('', undefined, 'stroke-width:3').set(...EX); const p = g.cut('sa', { 0: {} }, 'stroke-width:6'), q = g.cut('sb', { 0: { o: .25 }, 1: { o: 1 } }, 'stroke-width:6'); p.set(2, 3, -7); q.set(2, 3, -5);
      PAY.forEach(([x, y, l], i) => { const f = 2 * x + 3 * y - 6, e = Math.max(0, 1 - (l ? f : -f)), at2 = [0, 0, 1, 1, 2, 3][i]; if (e) { const t = ((l ? 1 : -1) - f) / 13; s.g(`<path class="s n" style="stroke-width:5;stroke-dasharray:2 9" d="M${g.X(x)},${g.Y(y)}L${g.X(x + 2 * t)},${g.Y(y + 3 * t)}"/>`, { [at2]: {} }); s.t(`error ${mini(e, 2)}`, 900, l ? 330 : 410, `lg ${l ? 'ta' : 'tb'}`, at2); } s.g(cell(l, 16), { 0: { x: g.X(x), y: g.Y(y), o: l ? 1 : .25 }, 1: { o: 1 } }); });
      s.t('L+', 905, 200, 'lg ta'); s.t('L−', 905, 250, 'lg tb', 1);
    },
  });

  const lnLoss = (z) => Math.log(1 + Math.exp(-z)), hinge = (z) => Math.max(0, 1 - z), GR = { xs: [-3.5, 3.5], ys: [0, 5.3], xt: [-3, -2, -1, 0, 1, 2], yt: [1, 2, 3, 4], xl: '', yl: 'loss' };
  S.push({
    id: 'log-loss-by-score', title: 'Log loss: draw it against the score', steps: 4,
    say: ['Go back to logistic regression. This is the log loss of a happy alien, drawn against its score.', 'Score 2: it is on the happy side, so the loss is small.', 'Score −2: it is on the wrong side, so the loss is large.', 'For a sad alien the curve is turned around. Notice that the loss is never exactly zero.'],
    notes: 'In the last lecture we drew the log loss against the probability. Here the horizontal axis is the score, before the sigmoid. The score tells us the side of the boundary and how far we are. The curve makes sense. The farther a happy alien goes into the happy side, the smaller its loss. Every point always pays something, even if it is very safe. Keep this in mind, because the next curve is different exactly here.',
    draw(s) {
      const g = Plot.axes(s, { ...GR, x: 130, y: 130, w: 760, h: 420 }), a = g.curve('sa', { 0: {}, 3: { o: .35 } }, 'stroke-width:7'), b = g.curve('sb', { 3: {} }, 'stroke-width:7'); a.set(lnLoss); b.set((z) => lnLoss(-z)); s.t('score', 890, 592, 'sm e dim');
      s.g(`<path class="s n sl dash" d="M${g.X(0)},130V550"/>`); const h = s.g(Pic.alien(1), { 1: {}, 3: { o: 0 } }), sad = s.g(Pic.alien(0), { 3: { x: g.X(-2), y: g.Y(lnLoss(2)) } }), v = s.g('<text class="lg"></text>', { 1: { x: 940, y: 300 }, 3: { o: 0 } }).firstElementChild; void sad; s.t('happy', 940, 200, 'lg ta'); s.t('sad', 940, 250, 'lg tb', 3); s.t('loss 0.13', 940, 300, 'lg', 3);
      const cur = [2], draw = () => { const [z] = cur; h.style.transform = `translate(${g.X(z)}px,${g.Y(lnLoss(z))}px)`; v.textContent = `loss ${lnLoss(z).toFixed(2)}`; }; s.on((n, instant) => glide(s, cur, [n > 1 ? -2 : 2], 1500, draw, instant));
    },
  });

  S.push({
    id: 'hinge-loss', title: 'Hinge loss: a corner at the two lines', steps: 5,
    say: ['Take the log loss of a happy alien.', 'Make it straight, with a corner at score 1. This is the hinge loss, like the hinge of a door.', 'For a sad alien, the corner is at −1.', 'These corners are our two lines! After its line, a point pays exactly 0.', 'In one formula: max(0, 1 − y z). Here the labels are 1 and −1, not 1 and 0.'],
    notes: 'Many students ask how the classification error is really computed. Here it is. A hinge is the metal part that lets a door turn: one flat plate, a corner, and another flat plate. The happy loss is zero from score one, and before that it grows as a straight line. The sad loss is zero until minus one. So all happy points try to pass plus one, and all sad points try to stay below minus one, and the street between them becomes empty. If you know the ReLU function, this is the same shape. Check the formula with a happy point at score zero: one minus zero, so the loss is one.',
    draw(s) {
      const g = Plot.axes(s, { ...GR, x: 130, y: 130, w: 700, h: 420 }), a = g.curve('sa', { 0: {} }, 'stroke-width:7'), b = g.curve('sb', { 2: {} }, 'stroke-width:7'), old = g.curve('sa dash', { 1: { o: .5 }, 2: { o: 0 } }, 'stroke-width:3'); old.set(lnLoss); b.set((z) => hinge(-z)); s.t('score', 830, 592, 'sm e dim');
      s.g(`<path class="s n sa dash" d="M${g.X(1)},200V550"/><path class="s n sb dash" d="M${g.X(-1)},200V550"/><text class="lg m ta" x="${g.X(1)}" y="186">L+</text><text class="lg m tb" x="${g.X(-1)}" y="186">L−</text>`, { 3: {} });
      s.t('loss = max(0, 1 − y z)', 880, 300, 'bold', 4); s.t('happy: y = 1', 880, 370, 'ta bold', 4); s.t('sad: y = −1', 880, 415, 'tb bold', 4);
      s.g('<path class="s n" style="stroke-width:12" d="M-90,-60L0,0H100"/><circle class="s" style="stroke-width:6" r="15"/><circle class="ink" cx="-62" cy="-42" r="5"/><circle class="ink" cx="62" r="5"/><text class="m bold" x="6" y="62">a hinge</text>', { 1: { x: 1030, y: 270 }, 2: { o: 0 } });
      const cur = [0], draw = () => a.set((z) => lnLoss(z) + (hinge(z) - lnLoss(z)) * cur[0]); s.on((n, instant) => glide(s, cur, [n ? 1 : 0], 1500, draw, instant));
    },
  });

  S.push({
    id: 'hinge-or-log', title: 'Hinge or log loss: what is different?', steps: 5,
    say: ['Both losses for a happy alien. Look at the right side first.', 'The hinge loss is 0 after the line, so safe points have no voice. This is how it makes a margin.', 'The log loss listens to every point. So logistic regression is better when we need a probability.', 'At the corner the slope is not defined. So the SVM uses sub-gradient descent: it takes one of the possible slopes.', 'Move the score, and compare the two losses.'],
    notes: 'Each loss has its strength. If you need to know how sure the model is, choose logistic regression, because its score comes from all the data and becomes a probability in a natural way. We can also push the score of an SVM through a sigmoid, but the result is not as reliable. If you want a clear margin, the hinge loss is better. The corner is a small problem for calculus. On the left the slope is minus one, and on the right it is zero. At the corner we simply use one of them, and this works well in practice.',
    draw(s) {
      const g = Plot.axes(s, { ...GR, x: 130, y: 130, w: 700, h: 420 }), a = g.curve('sc', { 0: {} }, 'stroke-width:6'), b = g.curve('sa', { 0: {} }, 'stroke-width:7'); a.set(lnLoss); b.set(hinge); s.t('score', 830, 592, 'sm e dim');
      s.g('<path class="s n sa" style="stroke-width:7" d="M0,0H60"/><text class="bold ta" x="76" y="9">hinge loss</text><path class="s n sc" style="stroke-width:6" d="M0,46H60"/><text class="bold tc" x="76" y="55">log loss</text>', { 0: { x: 890, y: 190 } });
      s.g(`<rect style="fill:var(--af)" x="${g.X(1)}" y="${g.Y(4.2)}" width="${g.X(3.5) - g.X(1)}" height="${g.Y(0) - g.Y(4.2)}"/><text class="bold m ta" x="${g.X(2.25)}" y="${g.Y(2.6)}">silent</text>`, { 1: { o: .8 }, 2: { o: 0 } }); s.g('<circle class="s n sb" style="stroke-width:6" r="26"/>', { 3: { x: g.X(1), y: g.Y(0) }, 4: { o: 0 } });
      const d1 = s.g('<circle class="solid-a" r="13"/>', { 4: {} }), d2 = s.g('<circle class="solid-c" r="13"/>', { 4: {} }), t1 = s.g('<text class="lg ta"></text>', { 4: { x: 890, y: 330 } }).firstElementChild, t2 = s.g('<text class="lg tc"></text>', { 4: { x: 890, y: 385 } }).firstElementChild, ctl = s.html(`<p class="ctl" style="left:890px;top:440px">${range('z', 'Score', -3, 3, 0, .1, 220)}</p>`), input = ctl.querySelector('input'); free(input);
      const draw = () => { const z = +input.value; [[d1, t1, hinge(z), 'hinge'], [d2, t2, lnLoss(z), 'log']].forEach(([e, t, v, n]) => { e.style.transition = 'opacity .5s'; e.style.transform = `translate(${g.X(z)}px,${g.Y(v)}px)`; t.textContent = `${n} ${v.toFixed(2)}`; }); }; input.addEventListener('input', draw); s.on((n) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; if (n < 4) input.value = 0; draw(); });
    },
  });
})();
