/* Support vector regression, then the review. */
(() => {
  const S = window.SCENES, { cell } = SV, { range, free, glide, choice } = Plot;

  const LIN = (() => { const r = Deck.random(11); return Array.from({ length: 40 }, (_, i) => { const x = .2 + 9.6 * (i + r()) / 40; return [x, 2 + .62 * x + .75 * Deck.normal(r)]; }); })(), AX = { xs: [0, 10.2], ys: [0, 11], xl: 'x', yl: 'y' }, svr = {}, fit = (e) => (svr[e] ??= SVM.regress(LIN, { C: 10, eps: e }));
  const tube = (s, g, keys = { 0: {} }) => { const band = s.g('<path class="fc" style="opacity:.6"/>', keys), up = g.curve('sc dash', keys, 'stroke-width:4'), low = g.curve('sc dash', keys, 'stroke-width:4'), mid = g.curve('', { 0: {} }, 'stroke-width:6'); band.parentNode.prepend(band); return { band, set(f, e, xs) { mid.set(f); up.set((x) => f(x) + e); low.set((x) => f(x) - e); const N = 40, X = Array.from({ length: N + 1 }, (_, i) => xs[0] + (xs[1] - xs[0]) * i / N), p = (x, y) => `${g.X(x).toFixed(1)},${g.Y(y).toFixed(1)}`; band.firstElementChild.setAttribute('d', `M${X.map((x) => p(x, f(x) + e)).join('L')}L${X.reverse().map((x) => p(x, f(x) - e)).join('L')}Z`); } }; };
  const SIX = [[1, 3.2], [2.4, 2.6], [3.8, 6.9], [5.4, 5], [6.8, 6.9], [8.6, 4.6]], LF = (x) => 2 + .6 * x, EPS = 1.3;
  S.push({
    part: 'Regression', icon: '<path class="s c" style="stroke:none" d="M-44,24L36,-36L44,-16L-34,42Z"/><path class="s n" style="stroke-width:5" d="M-40,34L42,-26"/><circle class="solid-a" cx="-20" cy="10" r="6"/><circle class="solid-a" cx="14" cy="4" r="6"/>', lead: 'The SVM separates classes. The same idea can also predict numbers.',
    id: 'the-tube', title: 'SVR: fit a tube, not only a line', steps: 5,
    say: ['In linear regression, every point has an error: its distance to the line.', 'Support vector regression draws a tube around the line. Its half height is ε (“epsilon”), and we choose it.', 'A point inside the tube has no error at all.', 'A point outside pays only for the distance to the tube.', 'Move a point inside the tube. Linear regression would change. Here nothing changes.'],
    notes: 'SVR means support vector regression. In classification we want the street to be empty. In regression it is the opposite: we want as many points as possible inside the tube. Points inside have an error of zero, so small noise has no effect on the model. This makes it harder to overfit. The error outside grows in a straight line. It is not squared, and this is different from the mean squared error. The final prediction is still the line in the middle.',
    draw(s) {
      const g = Plot.axes(s, { ...AX, x: 130, y: 130, w: 800, h: 430 }), t = tube(s, g, { 1: {} }); t.set(LF, EPS, [0, 10.2]);
      SIX.forEach(([x, y]) => { const f = LF(x), out = Math.abs(y - f) > EPS, edge = f + Math.sign(y - f) * EPS; s.g(`<path class="s n sb" style="stroke-width:5" d="M${g.X(x)},${g.Y(y)}V${g.Y(f)}"/>`, { 0: {}, 2: { o: 0 } }); if (out) s.g(`<path class="s n sb" style="stroke-width:7" d="M${g.X(x)},${g.Y(y)}V${g.Y(edge)}"/>`, { 3: {} }); });
      SIX.forEach(([x, y], i) => s.g('<circle class="s a" r="14"/>', { 0: { x: g.X(x), y: g.Y(y) }, 4: { y: g.Y(i === 4 ? 5.3 : y) } })); const ex = 9.6; s.g(`<path class="s n sc" style="stroke-width:5" d="M0,0V${g.Y(EPS) - g.Y(0)}"/><text class="lg tc" x="16" y="${(g.Y(EPS) - g.Y(0)) / 2 + 12}">ε</text>`, { 1: { x: g.X(ex), y: g.Y(LF(ex)) } }); s.t('no error', 970, 300, 'lg ta', 2); s.t('error', 970, 360, 'lg tb', 3); s.g('<circle class="s n sc" style="stroke-width:6" r="27"/>', { 4: { x: g.X(6.8), y: g.Y(5.3) } }, { d: 500 });
    },
  });

  S.push({
    id: 'choose-epsilon', title: 'Epsilon: how wide is the tube?', steps: 4,
    say: ['ε = 0.5. The points outside the tube, or on its edge, are the support vectors.', 'ε = 1.5: a wider tube. Only a few points are left to decide.', 'ε = 0: there is no tube, so every point has a voice again.', 'Choose ε. What happens when the tube is wider than the data?'],
    notes: 'Epsilon is a hyperparameter, so we choose it before the training. A wide tube means that the data has less influence, and this helps against overfitting. But if it is too wide, almost all the points are inside, nothing pulls on the model, and the line becomes flat, because the weights want to be small. This is underfitting. With epsilon equal to zero we are close to linear regression, but not the same, because the error is the distance and not its square. The formula has C as well, with the same job as before.',
    draw(s) {
      const g = Plot.axes(s, { ...AX, x: 130, y: 130, w: 700, h: 430 }), t = tube(s, g), ring = LIN.map(([x, y]) => s.g('<circle class="s n sb" style="stroke-width:4" r="17"/>', { 0: { x: g.X(x), y: g.Y(y) } }).firstElementChild); LIN.forEach(([x, y]) => s.g('<circle class="s a" r="9"/>', { 0: { x: g.X(x), y: g.Y(y) } })); const v = s.g('<text class="xl tc"></text>', { 0: { x: 890, y: 260 } }).firstElementChild, c = s.g('<text class="lg tb"></text>', { 0: { x: 890, y: 335 } }).firstElementChild; s.t('support vectors', 890, 380, 'bold tb'); const ctl = s.html(`<p class="ctl" style="left:890px;top:440px">${range('e', 'ε', 0, 3, 1, .25, 250)}</p>`), input = ctl.querySelector('input'); free(input);
      const cur = [.6, 2, .5], go = (e, instant) => { const m = fit(e); v.textContent = `ε = ${e}`; c.textContent = m.support.length; ring.forEach((r, i) => { r.style.opacity = m.support.includes(i) ? 1 : 0; }); glide(s, cur, [m.w[0], m.b, e], 900, () => t.set((x) => cur[0] * x + cur[1], cur[2], [0, 10.2]), instant); }; input.addEventListener('input', () => go(+input.value, true)); s.on((n, instant) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; const e = [.5, 1.5, 0, 1][n]; input.value = e; go(e, instant); });
    },
  });

  const PAR = (() => { const r = Deck.random(21); return Array.from({ length: 44 }, (_, i) => { const x = -1 + 2 * (i + r()) / 44; return [x, .2 + .5 * x * x + .07 * Deck.normal(r)]; }); })(), CURVE = [100, .01].map((C) => SVM.regress(PAR, { C, eps: .1, kernel: SVM.kernels.poly(2) }));
  S.push({
    id: 'svr-with-a-kernel', title: 'SVR with a kernel: a curved tube', steps: 3,
    say: ['Kernels work here too. With a polynomial kernel of degree 2, the tube bends.', 'With C = 0.01, points outside the tube cost very little. The model stays almost flat.', 'Compare the two values of C.'],
    notes: 'Everything that we learned for classification is still true. The kernel gives the shape, C sets the price of an error, and epsilon sets the width of the tube. With an RBF kernel we also have gamma. In the notebook you will do this with a parabola and forty points. This is a real SVR, trained in the page.',
    draw(s) {
      const g = Plot.axes(s, { xs: [-1.05, 1.05], ys: [0, 1], xl: 'x', yl: 'y', x: 130, y: 130, w: 700, h: 430 }), t = tube(s, g), cur = [0, 0, 0]; PAR.forEach(([x, y]) => s.g('<circle class="s a" r="9"/>', { 0: { x: g.X(x), y: g.Y(y) } })); const v = s.g('<text class="xl tc" style="font-size:64px"></text>', { 0: { x: 880, y: 280 } }).firstElementChild, d = s.g('<text class="bold"></text>', { 0: { x: 880, y: 340 } }).firstElementChild;
      const co = CURVE.map((m) => { const [a, b, c] = [m.f(-1), m.f(0), m.f(1)]; return [(a + c) / 2 - b, (c - a) / 2, b]; }), ctl = s.html('<p class="ctl" style="left:880px;top:420px"><button type="button">C = 100</button><button type="button">C = 0.01</button></p>'), go = (i, instant) => { mark(i); v.textContent = `C = ${i ? '0.01' : '100'}`; d.textContent = i ? 'almost flat' : 'follows the data'; glide(s, cur, co[i], 1200, () => t.set((x) => cur[0] * x * x + cur[1] * x + cur[2], .1, [-1.05, 1.05]), instant); }, mark = choice(ctl, (i) => go(i)); s.on((n, instant) => { ctl.style.visibility = n === 2 ? '' : 'hidden'; go(n === 1 ? 1 : 0, instant); });
    },
  });

  /* ---- Review ---- */
  S.push({
    part: 'Review', lead: 'That was the last new idea. Let us practise, then see what stays with us.', icon: '<path class="s n sa" style="stroke-width:10" d="M-26,0L-8,20L28,-22"/>',
    id: 'practice-notebook', title: 'Practice: train every kind of SVM', steps: 1,
    notes: 'Open the notebook and fill in the empty lines. First a linear SVM, then the same with C equal to 0.01 and to 100, and compare the boundaries. Then a polynomial kernel for the circle, with degree two and four. Then the RBF kernel with four values of gamma. After that there is the breast cancer data. Try to reach at least the accuracy of logistic regression, by tuning C and gamma. Do not forget the standard scaler. At the end there is an SVR with a polynomial kernel. The score in the first parts is measured on the training data, so do not trust it too much.',
    draw(s) {
      s.say.remove(); const code = (t) => `<span style="font-family:Consolas,monospace;font-weight:700;color:var(--a)">${t}</span>`;
      s.html(`<ul class="fill" style="position:absolute;left:60px;right:60px;top:135px"><li style="margin-bottom:34px"><a href="https://colab.research.google.com/github/s7s/machine_learning_1/blob/master/support_vector_machines/SVM_coding.ipynb" target="_blank" rel="noopener" style="font-size:44px;font-weight:700;letter-spacing:-.02em">Open the notebook in Colab</a></li>${[`<b>1. Linear.</b> ${code("SVC(kernel='linear', C=0.01)")}`, `<b>2. Polynomial.</b> ${code("SVC(kernel='poly', degree=2)")}`, `<b>3. RBF.</b> ${code("SVC(kernel='rbf', gamma=0.1)")}`, '<b>4. Real data:</b> breast cancer. Can you beat logistic regression?', `<b>5. Regression.</b> ${code("SVR(kernel='poly', degree=2)")}`].map((t) => `<li style="margin-bottom:22px;font-size:33px">${t}</li>`).join('')}</ul>`);
    },
  });

  const QUIZ = [
    ['All the weights become twice as large. What happens to the street?', ['It becomes wider', 'It becomes narrower'], [1], 'The width is 2 / √(a² + b²), so it becomes half as wide. The boundary stays in its place.'],
    ['You delete a point that is not a support vector and train again.', ['The boundary moves', 'Nothing changes'], [1], 'Its hinge loss is 0 and its weight is 0, so it has no influence.'],
    ['Your SVM overfits. What do you do with C?', ['Decrease it', 'Increase it'], [0], 'A smaller C makes mistakes cheaper, so the street becomes wider. C works like 1 / λ.'],
    ['Training 100%, validation 74%, with an RBF kernel. What is wrong with γ?', ['It is too small', 'It is too large'], [1], 'Each bump covers only its own point, so the model memorises the data.'],
    ['You need a reliable probability, not only a class.', ['SVM', 'Logistic regression'], [1], 'The log loss uses all the points and gives a probability. The score of an SVM is not a probability.'],
    ['In SVR, which points have an error of 0?', ['Points inside the tube', 'Only points on the line'], [0], 'Only the distance outside the tube counts.'],
  ];
  S.push({
    id: 'check-yourself', title: 'Quiz: check yourself', steps: QUIZ.length,
    notes: 'Let the room answer before you click a choice. The clicker moves to the next question. For the fourth question, ask also what a very small gamma would do.',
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
    say: ['The SVM looks for the widest street between two classes.', 'The hinge loss is 0 after the line, so only the support vectors decide.', 'C sets the price of a mistake. A large C can overfit.', 'A kernel makes a curved boundary from a linear model.', 'The RBF kernel puts a bump on every point, and γ sets its width.', 'SVR fits a tube. Points inside it have no error.'],
    notes: 'Let us collect what we have. We wanted a line that is safe for new data, so we looked for the widest street. We built the error from two parts, the hinge loss and small weights. We met C, which is one over lambda. Then we bent the boundary with kernels, first with polynomials and then with bumps. And we used the same idea for regression. In the next lecture we stop building models for a moment and ask a different question: how do we know if a classifier is good? Accuracy is not always the answer. Please tell me what was too fast and what was clear.',
    draw(s) {
      const X = (i) => 230 + (i % 3) * 410, Y = (i) => (i < 3 ? 215 : 440), d = (x, y, l) => `<g transform="translate(${x},${y})">${cell(l, 9)}</g>`;
      const art = [
        `<path class="s n" style="stroke-width:6" d="M-70,56L70,-56"/><path class="s n sl dash" d="M-100,36L28,-66M-28,66L100,-36"/>${d(-58, -26, 1)}${d(-20, -52, 1)}${d(60, 24, 0)}${d(24, 52, 0)}`,
        '<path class="s n sl" d="M-100,50H100"/><path class="s n sa" style="stroke-width:7" d="M-80,-52L22,50H100"/>',
        '<text class="xl m tc" y="28" style="font-size:88px">C</text>',
        `<circle class="s n" style="stroke-width:6" r="38"/>${d(-10, -8, 0)}${d(14, 10, 0)}${d(-62, -30, 1)}${d(60, -34, 1)}${d(-56, 40, 1)}${d(62, 36, 1)}`,
        '<path class="s n sl" d="M-105,50H105"/><path class="s n sa" style="stroke-width:7" d="M-100,48C-40,48 -36,-50 0,-50S40,48 100,48"/>',
        '<path class="fc" d="M-100,22L100,-62V-14L-100,70Z"/><path class="s n" style="stroke-width:6" d="M-100,46L100,-38"/><circle class="solid-a" cx="-40" cy="8" r="8"/><circle class="solid-a" cx="20" cy="12" r="8"/><circle class="solid-a" cx="60" cy="-36" r="8"/>',
      ];
      ['The widest street', 'Hinge loss', 'The price of a mistake', 'Kernels', 'RBF and γ', 'SVR: a tube'].forEach((t, i) => s.g(`${art[i]}<text class="m bold" y="108">${t}</text>`, { [i]: { x: X(i), y: Y(i) } }));
    },
  });
})();
