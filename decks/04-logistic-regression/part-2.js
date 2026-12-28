/* Training the perceptron, then logistic regression and its log loss. */
(() => {
  const S = window.SCENES, { mini, step, sigma, score, col, fr, aliens, says, lines, PLANET, wrong, M1, M2 } = LG, { range, free, glide } = Plot;

  /* One small move for one point: used by both models, only the prediction differs. */
  const move = (w, [x, y, l], eta, f) => { const d = eta * (l - f(score(w, [x, y]))); return [w[0] + d * x, w[1] + d * y, w[2] + d]; };

  const BADP = [3, 2, 0], OKP = [1, 3, 1], TRICK = [M1]; for (let i = 0; i < 4; i++) TRICK.push(move(TRICK[i], BADP, .1, step));
  S.push({
    part: 'Perceptron training', icon: '<path class="s n sl" style="stroke-width:5" d="M-42,10L30,-34"/><path class="s n" style="stroke-width:5" d="M-34,34L42,-12"/><path class="s n sc" d="M-6,-8L4,8m-1,-10l1,10l-9,-4"/>', lead: 'We have a model and an error. Next: how does the line move to the right place?',
    id: 'stay-or-come', title: 'Perceptron trick: stay, or come closer', steps: 4,
    say: ['Take one point at a time, and ask what it wants from the line.', 'This point is on the correct side. It says: stay where you are.', 'This point is on the wrong side. It says: come closer to me.', 'So the line makes small moves toward it, until the point is on the correct side.'],
    notes: 'The trick receives a line and one point, and returns a new line. It does not see the rest of the data. If the point is correct, the line stays. If the point is wrong, the line moves a little toward it, because we want the point to cross to the other side. The moves must be small. The point may be an outlier, and every other point will also have its turn to pull. The line at the end comes from all of them together.',
    draw(s) {
      const g = Plot.axes(s, { xs: [0, 4.6], ys: [0, 4], xl: '', yl: '', x: 140, y: 130, w: 1000, h: 440 }), z = g.zones(), c = g.cut(), ghosts = TRICK.slice(0, 4).map((w, i) => { const e = g.cut('dash', { 3: { o: .5 } }, 'stroke-width:3'); e.set(...w); return e; }); void ghosts;
      aliens(s, g, [OKP, BADP], undefined, 1.35); s.t('happy side', g.X(4.5), g.Y(3.6), 'e bold ta'); s.t('sad side', g.X(.1), g.Y(.2), 'bold tb');
      says(s, 'Stay!', g.X(1), g.Y(3) + 14, { 1: {} }, true); says(s, 'Come closer!', g.X(3), g.Y(2) - 14, { 2: {}, 3: { o: 0 } }); says(s, 'Thank you!', g.X(3), g.Y(2) - 14, { 3: {} });
      const cur = [0], draw = () => { const i = Math.min(3, Math.floor(cur[0])), q = cur[0] - i, w = TRICK[i].map((v, k) => v + (TRICK[i + 1][k] - v) * q); z.set(...w); c.set(...w); };
      s.on((n, instant) => glide(s, cur, [n > 2 ? 4 : 0], 2600, draw, instant));
    },
  });

  S.push({
    id: 'change-the-score', title: 'Perceptron update: push the score', steps: 5,
    say: ['This alien is sad, but the model says happy. So its score is positive, and it should be negative.', 'Make the score smaller: take a little from a, from b and from c.', 'How much? Multiply by the feature. If x₁ is negative, a must grow to make the score smaller, and the sign of x₁ does this for us.', 'η (“eta”) is the learning rate. It keeps every move small.', 'The other mistake is the opposite: the score is negative and should be positive. So we add.'],
    notes: 'Take it slowly, because students lose the thread here. We have one point, with y equal to zero and a prediction of one. The score came out positive by mistake. The score is a times x one, plus b times x two, plus c. To make it smaller, we make each part smaller. For c this is easy, we subtract. For a we must look at the sign of x one, so we multiply by x one and the sign takes care of itself. Someone always asks whether the line goes up or down. Do not think of up and down. Think of the positive side and the negative side.',
    draw(s) {
      lines(s, [
        [`${col('b', 'y = 0,  ŷ = 1')}`, 0, 4, 'the score is too high'],
        [`${col('a', 'a′')} = a − <span class="eta">η</span><span class="fx"> x₁</span>,   ${col('a', 'b′')} = b − <span class="eta">η</span><span class="fx"> x₂</span>,   <span class="wrap">${col('c', 'c′')} = c − <span class="eta">η</span></span>`, 1, 4],
        [`${col('b', 'y = 1,  ŷ = 0')}`, 4, 99, 'the score is too low'],
        [`${col('a', 'a′')} = a + η x₁,   ${col('a', 'b′')} = b + η x₂,   <span class="wrap">${col('c', 'c′')} = c + η</span>`, 4],
      ]);
      s.on((n) => { s.section.querySelectorAll('.fx').forEach((e) => { e.style.opacity = n > 1 ? 1 : .15; e.style.transition = 'opacity .5s'; }); s.section.querySelectorAll('.eta').forEach((e) => { e.style.color = n > 2 ? 'var(--b)' : ''; }); });
    },
  });

  S.push({
    id: 'one-rule', title: 'Perceptron update: one rule for all cases', steps: 5,
    say: ['We have three cases: correct, score too high, and score too low.', 'Look at y − ŷ. For a correct point it is 0, so nothing moves.', 'When the score is too high, y − ŷ is −1, so we subtract.', 'When the score is too low, y − ŷ is 1, so we add.', 'One rule does everything, with no “if”. You will write exactly this in the notebook.'],
    notes: 'In code we could write three conditions. But the difference between the label and the prediction already knows which case we are in. Put the numbers in and check. Correct points give zero, and the weights stay the same. The other two cases give minus one and plus one, exactly the sign that we need.',
    draw(s) {
      const Y = (i) => 235 + i * 75, X = [320, 500, 700, 960]; ['y', 'ŷ', 'y − ŷ', ''].forEach((t, j) => s.t(t, X[j], 165, 'lg m', j === 2 ? 1 : 0)); s.g('<path class="s n sl" d="M60,190H1190"/>');
      [['correct', '1', '1', '0', 'stay', ''], ['too high', '0', '1', '−1', 'subtract', 'tb'], ['too low', '1', '0', '1', 'add', 'ta']].forEach((r, i) => { s.t(r[0], 60, Y(i), 'bold'); s.t(r[1], X[0], Y(i), 'lg m'); s.t(r[2], X[1], Y(i), 'lg m'); s.t(r[3], X[2], Y(i), `lg m ${r[5]}`, i + 1); s.t(r[4], X[3], Y(i), `lg m ${r[5]}`, i + 1); });
      s.g('<text class="lg"><tspan style="fill:var(--a)">a′</tspan> = a + η <tspan style="fill:var(--c)">(y − ŷ)</tspan> x₁</text>', { 4: { x: 60, y: 478 } }); s.g('<text class="lg"><tspan style="fill:var(--a)">b′</tspan> = b + η <tspan style="fill:var(--c)">(y − ŷ)</tspan> x₂</text>', { 4: { x: 640, y: 478 } }, { d: 150 }); s.g('<text class="lg"><tspan style="fill:var(--a)">c′</tspan> = c + η <tspan style="fill:var(--c)">(y − ŷ)</tspan></text>', { 4: { x: 60, y: 556 } }, { d: 300 });
    },
  });

  S.push({
    id: 'the-same-by-calculus', title: 'Perceptron update: calculus agrees', steps: 5,
    say: ['We found the rule by thinking. Does gradient descent give the same one?', 'The error of a wrong point is the size of its score.', 'The slope of a size is the sign of what is inside. Then multiply by the slope of the score, which is x₁.', 'If the score is positive by mistake, we subtract η x₁.', 'If it is negative by mistake, we add η x₁. It is exactly our rule.'],
    notes: 'We did the same in the linear regression lecture. First we find the rule with common sense, and then we check it with calculus. The derivative of the absolute value is the sign, plus one or minus one. Then the chain rule gives x one for a, x two for b, and one for c. So the mathematics gives the same answer as our own thinking, and this means that we can trust gradient descent when the model is too complicated for common sense.',
    draw(s) {
      lines(s, [
        [`${col('a', 'a′')} = a − η ${fr('dE', 'da')}`, 0, 99, 'gradient descent'],
        ['E = |a x₁ + b x₂ + c|', 1, 99, 'the error of a wrong point'],
        [`${fr('dE', 'da')} = ${col('c', 'sign(score)')} · x₁`, 2],
        [`score > 0:   ${col('a', 'a′')} = a ${col('b', '− η x₁')}`, 3, 99, 'too high'],
        [`score &lt; 0:   ${col('a', 'a′')} = a ${col('b', '+ η x₁')}`, 4, 99, 'too low'],
      ]);
    },
  });

  /* A real training run that can go on when someone presses the buttons. */
  const run = (seed, eta, f) => { const r = Deck.random(seed), all = [[1, 1, 0]], picks = [0]; return { all, picks, to(n) { while (all.length <= n) { const i = Math.floor(r() * PLANET.length); picks.push(i); all.push(move(all[all.length - 1], PLANET[i], eta, f)); } return all[n]; } }; };
  const lab = (s, { seed, eta, f, at, error, name, after, stops }) => {
    const g = Plot.axes(s, { xs: [-.3, 4.3], ys: [-.4, 4], xl: '', yl: 'doink', x: 90, y: 130, w: 690, h: 440 }); s.t('crack', 780, 602, 'sm e dim'); const z = g.zones(), c = g.cut(), extra = after?.(g); aliens(s, g, PLANET, undefined, 1); const ring = PLANET.map(([x, y]) => s.g('<circle class="s n sc" style="stroke-width:5" r="40"/>', { 0: { x: g.X(x), y: g.Y(y) } }));
    const cnt = s.g('<text class="xl"></text>', { 0: { x: 850, y: 235 } }).firstElementChild; s.t('small moves', 850, 278, 'bold'); s.t(name, 850, 345, ''); const val = s.g('<text class="lg"></text>', { 0: { x: 850, y: 392 } }).firstElementChild; s.t('mistakes', 1080, 345, ''); const bad = s.g('<text class="lg"></text>', { 0: { x: 1080, y: 392 } }).firstElementChild;
    let R = run(seed, eta, f), n = 0, next = seed; const cur = [1, 1, 0];
    const draw = () => { z.set(...cur); c.set(...cur); extra?.(cur); val.textContent = error(cur).toFixed(2); const m = wrong(cur, PLANET).length; bad.textContent = m; bad.style.fill = m ? 'var(--b)' : 'var(--a)'; };
    const go = (k, instant) => { R.to(k); const from = n; n = k; const single = Math.abs(k - from) === 1; ring.forEach((e, i) => { e.firstElementChild.style.opacity = (single || k === 1) && k > 0 && R.picks[k] === i ? 1 : 0; }); s.tween(single ? 700 : 1800, (q) => { const v = Math.round(from + (k - from) * q), w = R.all[Math.max(0, v)]; w.forEach((x, i) => { cur[i] = x; }); cnt.textContent = v.toLocaleString('en'); draw(); }, instant); };
    const ctl = s.html(`<p class="ctl" style="left:850px;top:425px;flex-wrap:wrap;gap:14px 30px;width:380px">${stops.map((k) => `<button type="button">+${k.toLocaleString('en')}</button>`).join('')}<button type="button">Start again</button></p>`), bs = [...ctl.querySelectorAll('button')];
    stops.forEach((k, i) => bs[i].addEventListener('click', () => { go(n + k); if (!bs[i].matches(':focus-visible')) bs[i].blur(); })); bs[stops.length].addEventListener('click', (e) => { R = run(++next, eta, f); n = 0; go(0, true); if (!e.target.matches(':focus-visible')) e.target.blur(); });
    s.on((k, instant) => { ctl.style.visibility = k === at.length - 1 ? '' : 'hidden'; if (next !== seed) { next = seed; R = run(seed, eta, f); n = 0; } go(at[k], instant); });
  };

  S.push({
    id: 'watch-the-perceptron', title: 'Perceptron training: watch it learn', steps: 5,
    say: ['Start with any line. This one calls everybody happy.', 'Pick one point by chance. If it is wrong, the line moves a tiny bit.', 'After 50 small moves, the line is on its way.', 'After 200, only one mistake is left.', 'After 400, there are no mistakes. Now every point says “stay”, and the line stops. Try another run.'],
    notes: 'This is the whole algorithm: pick a random point, call the trick, repeat. Most of the time nothing moves, because the point is already correct. When all points are correct, the error is zero and the line does not move any more, even if it passes very close to one of them. Remember this, because logistic regression will do better. If the data cannot be separated by a line, the perceptron never stops moving. You will write this loop in the notebook. The numbers are from a real run with a learning rate of 0.01.',
    draw(s) { lab(s, { seed: 2, eta: .01, f: step, at: [0, 1, 50, 200, 400], error: (w) => LG.scoreError(w, PLANET), name: 'mean error', stops: [1, 10, 100] }); },
  });

  S.push({
    id: 'what-is-missing', title: 'Perceptron: what can it not tell us?', steps: 4,
    say: ['Two happy sentences. Which alien is happier?', 'The perceptron gives both of them a 1. It cannot say how sure it is.', 'With more classes, several models may all answer 1. Which one wins? The answers do not say.', 'And the step function is flat, with a jump at zero. It has no slope to learn from. We need something smooth.'],
    notes: 'The step function is the source of all these problems. It throws away the size of the score and keeps only the sign. So I am happy, and this is the best day of my life, get exactly the same answer. My slide said that the perceptron works for two classes and not more. More exactly, with zero and one alone we cannot choose between several classes. If we compare the scores before the step, we can, and this is what scikit-learn does in the example with the ten digits. We will see it at the end of the lecture.',
    draw(s) {
      [['“I am happy.”', 185, .9], ['“This is the best day of my life!”', 285, 1.25]].forEach(([t, y, k]) => { s.g(Pic.alien(1), { 0: { x: 130, y, k } }); s.t(t, 200, y + 12, 'lg'); s.t('1', 1080, y + 14, 'lg m ta', 1); });
      ['dog 1', 'cat 1', 'bird 0'].forEach((t, i) => s.t(t, 200 + i * 190, 400, `lg ${i < 2 ? 'ta' : 'dim'}`, 2)); s.t('?', 800, 404, 'lg tb', 2);
      s.pen('M200,560H420', 3, 'sb').style.strokeWidth = 7; s.pen('M420,470H640', 3, 'sa').style.strokeWidth = 7; s.t('no slope', 700, 526, 'lg', 3);
    },
  });

  /* ---- Logistic regression ---- */
  S.push({
    part: 'Logistic regression', icon: '<path class="s n sa" style="stroke-width:6" d="M-46,24C-6,24 6,-26 46,-26"/><path class="s n sl dash" d="M-46,-32H46M-46,30H46"/>', lead: 'The perceptron learned to say yes or no. Now we want a model that also says how sure it is.',
    id: 'the-sigmoid', title: 'Sigmoid: from a score to a probability', steps: 6,
    say: ['The step function jumps from 0 to 1.', 'Make it smooth. This is the sigmoid function, σ (“sigma”).', 'Any score goes in, and a number between 0 and 1 comes out.', 'We read this number as a probability: how likely is it that the alien is happy?', 'A score of 0 is on the line, so the model says 0.5. It has no idea.', 'And its slope is simple: σ times (1 − σ). We will need it soon.'],
    notes: 'The sigmoid is just the smooth version of the step function, so it is nothing strange. On the far left it is almost zero, and on the far right it is almost one. In the middle it changes quickly. The formula looks heavy, but its derivative is very simple, and this makes our life easy when we train. Move the slider with the students, and ask for the answer before you move. Which score gives a half?',
    draw(s) {
      const g = Plot.axes(s, { xs: [-6, 6], ys: [0, 1.12], xt: [-4, -2, 0, 2, 4], yt: [.5, 1], x: 130, y: 130, w: 660, h: 430 }); s.t('score', 790, 546, 'sm e dim'); const cur = [0, 2], c = g.curve('sa', { 0: {} }, 'stroke-width:7'), tan = s.g('<path class="s n sc" style="stroke-width:6"/>', { 5: {} }).firstElementChild, dot = s.g('<circle class="solid-c" r="15"/>', { 2: {} });
      s.g(`<g><text class="lg" style="font-size:42px">σ(z) =</text><g transform="translate(145,-14)"><text class="m lg" style="font-size:36px" x="80" y="-12">1</text><path class="s n" d="M5,0H155"/><text class="m lg" style="font-size:36px" x="80" y="42">1 + e<tspan style="font-size:26px" dy="-13">−z</tspan></text></g></g>`, { 1: { x: 860, y: 215 } });
      const zt = s.g('<text class="lg"></text>', { 2: { x: 860, y: 330 } }).firstElementChild, pt = s.g('<text class="lg tc"></text>', { 2: { x: 860, y: 385 } }).firstElementChild; s.t('chance of happy', 860, 422, '', 3); s.t('slope = σ (1 − σ)', 860, 480, 'bold tc', 5);
      const ctl = s.html(`<p class="ctl" style="left:860px;top:520px">${range('z', 'Score', -6, 6, 2, .1, 230)}</p>`), input = ctl.querySelector('input'); free(input);
      const draw = () => { const [q, z] = cur, p = sigma(z); c.set((v) => step(v) + (sigma(v) - step(v)) * q); dot.style.transition = 'opacity .5s'; dot.style.transform = `translate(${g.X(z)}px,${g.Y(p)}px)`; zt.textContent = `z = ${mini(z)}`; pt.textContent = `σ(z) = ${p.toFixed(2)}`; const m = p * (1 - p); tan.setAttribute('d', `M${g.X(z - 1.3)},${g.Y(p - 1.3 * m)}L${g.X(z + 1.3)},${g.Y(p + 1.3 * m)}`); };
      input.addEventListener('input', () => { cur[1] = +input.value; draw(); });
      s.on((n, instant) => { ctl.style.visibility = n > 1 ? '' : 'hidden'; const z = n === 4 ? 0 : n === 5 ? 1 : 2; input.value = z; glide(s, cur, [n ? 1 : 0, z], 1400, draw, instant); });
    },
  });

  S.push({
    id: 'why-regression', title: 'Logistic regression: why this name?', steps: 3,
    say: ['We use it to choose a class. So why is it called regression?', 'Because the model itself answers with a continuous number, a probability between 0 and 1.', 'It becomes a classifier when we cut this number, often at 0.5.'],
    notes: 'Someone asks this question in every group. The model predicts a number, and predicting numbers is regression. Then we compare the number with a limit and get a class. The limit is our own choice. One half is common, but it is not a law, and we will come back to this at the end of the lecture.',
    draw(s) {
      const X = (p) => 180 + p * 920; s.g(`<path class="s n" style="stroke-width:5" d="M${X(0)},350H${X(1)}M${X(0)},332v36M${X(1)},332v36"/><text class="lg m" x="${X(0)}" y="420">0</text><text class="lg m" x="${X(1)}" y="420">1</text>`, { 1: {} });
      s.g(`<rect style="fill:var(--bf)" x="${X(0)}" y="318" width="460" height="64"/><rect style="fill:var(--af)" x="${X(.5)}" y="318" width="460" height="64"/>`, { 2: { o: .6 } }); s.g(`<path class="s n sc" style="stroke-width:6" d="M${X(.5)},290V410"/><text class="lg m tc" x="${X(.5)}" y="460">0.5</text>`, { 2: {} });
      [[.07, 0], [.31, 0], [.62, 1], [.93, 1]].forEach(([p, l], i) => { s.g(Pic.alien(l), { 0: { x: 420 + i * 150, y: 270, k: 1.2 }, 1: { x: X(p), y: 262 } }, { d: i * 120 }); s.t(p.toFixed(2), X(p), 206, 'm bold', 1); }); s.t('sad', X(.2), 525, 'lg m tb', 2); s.t('happy', X(.8), 525, 'lg m ta', 2);
    },
  });

  /* Four sentences for logistic regression. The left model again is x₁ + 2x₂ − 4. */
  const FOUR = [[3, 2, 0], [1, 2, 1], [0, 1, 1], [2, 0, 0]], prob = (w, p) => sigma(score(w, p)), truth = (w, p) => (p[2] ? prob(w, p) : 1 - prob(w, p)), VIEW = { xs: [-.5, 4.6], ys: [-.55, 3], xl: '', yl: '' };
  LG.FOUR = FOUR;
  S.push({
    id: 'how-sure', title: 'Prediction: how sure is the model?', steps: 4,
    say: ['Four sentences, and the model σ(x₁ + 2x₂ − 4).', 'Every prediction is a probability: how happy does this alien look to the model?', 'The deeper a point is on the happy side, the closer its probability is to 1.', 'This one is sad, but the model is 95% sure that it is happy. It is a mistake, and a confident one.'],
    notes: 'Compute one of them on the board. Three aack and two beep: three plus four minus four is three, and the sigmoid of three is 0.95. The number does not tell us the class directly. It tells us how strongly the model believes that the point belongs to the positive class, and for us positive means happy. The dashed lines join points with the same probability.',
    draw(s) {
      const g = Plot.axes(s, { ...VIEW, x: 110, y: 130, w: 800, h: 410 }); g.zones().set(...M1); g.cut().set(...M1);
      [.1, .3, .7, .9].forEach((p) => { const l = Math.log(p / (1 - p)); g.cut(p > .5 ? 'sa dash' : 'sb dash', { 2: {} }, 'stroke-width:3').set(1, 2, -4 - l); const right = (4 + l - 4.6) / 2, low = right < -.55; s.t(`${Math.round(p * 100)}%`, low ? g.X(4 + l + 1.1) : 925, low ? 572 : g.Y(right) + 8, `sm ${low ? 'm' : ''} ${p > .5 ? 'ta' : 'tb'}`, 2); });
      aliens(s, g, FOUR, undefined, 1.2); FOUR.forEach((p, i) => s.t(`${Math.round(prob(M1, p) * 100)}%`, g.X(p[0]) + 62, g.Y(p[1]) + 14, 'lg', 1)); s.g('<circle class="s n sb" style="stroke-width:6" r="52"/>', { 3: { x: g.X(3), y: g.Y(2) } });
      s.t('chance of', 1030, 220, 'bold', 1); s.t('happy', 1030, 256, 'bold ta', 1);
    },
  });

  S.push({
    id: 'probability-of-the-truth', title: 'Good or bad? The probability of the truth', steps: 4,
    say: ['How good is the model for each point? Ask how much probability it gave to the true label.', 'For a happy alien, take the prediction itself.', 'For a sad alien, take 1 minus the prediction.', 'Now every point has a number that says how good we are. Near 1 is good, and near 0 is bad.'],
    notes: 'Until now an error function said how bad we are. Here we turn it around. We first ask how good we are, and later we put a minus in front. For the happy ones, the prediction says how good we are: 0.73 for this one, and only 0.12 for that one. For the sad ones, the prediction is the chance of happy, so the chance of sad is one minus that. The first point gets only 0.05, and that makes sense, because the model was so sure of the wrong answer.',
    draw(s) {
      const Y = (i) => 245 + i * 90; s.t('truth', 200, 165, 'm dim'); s.t('prediction ŷ', 510, 165, 'm dim'); s.t('probability of the truth', 940, 165, 'm dim', 1); s.g('<path class="s n sl" d="M60,186H1190"/>');
      FOUR.forEach((p, i) => { const q = prob(M1, p), at = p[2] ? 1 : 2, v = truth(M1, p); s.g(Pic.alien(p[2]), { 0: { x: 120, y: Y(i) - 12, k: 1 } }); s.t(p[2] ? 'happy' : 'sad', 180, Y(i), `lg ${p[2] ? 'ta' : 'tb'}`); s.t(q.toFixed(3), 510, Y(i), 'lg m'); s.t(p[2] ? '' : `1 − ${q.toFixed(3)} =`, 880, Y(i), 'e', at); s.t(v.toFixed(3), 960, Y(i), 'lg m', at); s.g(`<rect class="s ${v > .5 ? 'a' : 'b'}" style="stroke-width:2.5" x="0" y="-26" width="${150 * v}" height="30"/>`, { 3: { x: 1045, y: Y(i) } }, { d: i * 120 }); });
    },
  });

  S.push({
    id: 'multiply-then-ln', title: 'Log loss: multiply, then take ln', steps: 5,
    say: ['One number for all four points? They are probabilities, so multiply them.', 'But a product of many small numbers becomes too small to use. Think of a million points!', 'The logarithm turns a product into a sum. We use ln, the logarithm with base e.', 'ln of a number between 0 and 1 is never positive. So put a minus in front.', 'This is the log loss. It is small when the model is good, and large when it is bad.'],
    notes: 'Why do we multiply? The chance that all four answers are right is the product, if the points are independent. We could take the average, but for probabilities the product is the natural choice. With a big dataset the product is so close to zero that a computer cannot store it well. The logarithm saves us, because the log of a product is the sum of the logs. And ln keeps the order: the better model still wins. Because ln gives negative numbers here, we add a minus to get an error, and an error should never be negative.',
    draw(s) {
      const v = FOUR.map((p) => truth(M1, p)), P = v.reduce((a, b) => a * b, 1), L = v.map(Math.log);
      lines(s, [
        [v.map((q) => q.toFixed(3)).join(' × '), 0, 2], [`= ${P.toFixed(4)}`, 1, 2, 'very small, and only four points'],
        [`ln(…) = ${L.map((q) => mini(q, 2)).join(' ').replace(/ −/g, ' − ')}`, 2, 4], [`= ${mini(L.reduce((a, b) => a + b, 0), 3)}`, 2, 3],
        [`log loss = ${col('b', '−')} ln(…) = ${col('b', (-L.reduce((a, b) => a + b, 0)).toFixed(3))}`, 3],
      ]);
    },
  });

  S.push({
    id: 'the-loss-curve', title: 'Log loss: the price of being wrong', steps: 5,
    say: ['Draw −ln. Going in: the probability that we gave to the truth. Coming out: the loss.', 'When we give the truth a probability near 1, the loss is almost 0.', 'When we give it a probability near 0, the loss is huge. A confident mistake is very expensive.', 'Here are our four points. The first one pays the most.', 'Move the probability yourself.'],
    notes: 'Look only at the part between zero and one, because a probability cannot be outside. On the right side we are good, and the loss goes to zero. On the left side we are bad, and the loss grows without a limit. So the loss goes from zero to infinity, and it is never negative, as we want from an error function. This shape is the reason that logistic regression hates to be sure and wrong at the same time.',
    draw(s) {
      const f = (p) => -Math.log(Math.max(p, 1e-4)), g = Plot.axes(s, { xs: [0, 1.04], ys: [0, 4.6], xt: [0, .5, 1], yt: [1, 2, 3, 4], yl: 'loss', x: 130, y: 130, w: 680, h: 395 }); s.t('probability of the truth', 810, 590, 'sm e dim'); const c = g.curve('sa', { 0: {} }, 'stroke-width:7'); c.set((x) => (x > 1 ? NaN : f(x)));
      c.e.setAttribute('d', 'M' + Array.from({ length: 200 }, (_, i) => { const p = .009 + i * .991 / 199; return `${g.X(p).toFixed(1)},${g.Y(f(p)).toFixed(1)}`; }).join('L'));
      const dot = s.g('<circle class="solid-c" r="15"/>', { 1: {}, 3: { o: 0 }, 4: { o: 1 } }), big = s.g('<text class="lg"></text>', { 1: { x: 870, y: 250 }, 3: { o: 0 }, 4: { o: 1 } }).firstElementChild, val = s.g('<text class="lg tc"></text>', { 1: { x: 870, y: 310 }, 3: { o: 0 }, 4: { o: 1 } }).firstElementChild;
      FOUR.forEach((p, i) => { const v = truth(M1, p); s.g(Pic.alien(p[2]), { 3: { x: g.X(v), y: g.Y(f(v)), k: .85 }, 4: { o: 0 } }, { d: i * 200 }); s.g(`<text class="bold">${f(v).toFixed(2)}</text>`, { 3: { x: g.X(v) + 30, y: g.Y(f(v)) - 20 }, 4: { o: 0 } }, { d: i * 200 }); }); s.t(`sum = ${FOUR.reduce((t, p) => t + f(truth(M1, p)), 0).toFixed(3)}`, 870, 300, 'lg tb', 3, 4);
      const ctl = s.html(`<p class="ctl" style="left:870px;top:380px">${range('p', '', 1, 100, 95, 1, 300)}</p>`), input = ctl.querySelector('input'); input.setAttribute('aria-label', 'Probability of the truth'); free(input);
      const cur = [.95], draw = () => { const [p] = cur; dot.style.transition = 'opacity .5s'; dot.style.transform = `translate(${g.X(p)}px,${g.Y(f(p))}px)`; big.textContent = `probability ${p.toFixed(2)}`; val.textContent = `loss ${f(p).toFixed(2)}`; };
      input.addEventListener('input', () => { cur[0] = input.value / 100; draw(); }); s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; const p = [.95, .95, .02, .02, .5][n]; input.value = p * 100; glide(s, cur, [p], 1500, draw, instant); });
    },
  });

  S.push({
    id: 'one-loss-formula', title: 'Cross entropy: one formula for both labels', steps: 5,
    say: ['We have two cases. If the label is 1, the loss is −ln(ŷ).', 'If the label is 0, the loss is −ln(1 − ŷ).', 'We can write both in one line.', 'Put y = 1: the second part becomes 0. Put y = 0: the first part becomes 0.', 'This error has two names: log loss and cross entropy.'],
    notes: 'This is the same trick that we used for the perceptron: one formula with no condition. The label works like a switch. When it is one, it turns the second part off. When it is zero, it turns the first part off. The name cross entropy comes from information theory. It compares two sets of probabilities, the true ones and the predicted ones. We will meet entropy itself in the lecture about decision trees. For many points we take the sum, or the average.',
    draw(s) {
      lines(s, [
        [`y = 1:   loss = ${col('a', '−ln(ŷ)')}`, 0], [`y = 0:   loss = ${col('b', '−ln(1 − ŷ)')}`, 1],
        [`loss = <span class="p1">${col('a', '− y ln(ŷ)')}</span> <span class="p0">${col('b', '− (1 − y) ln(1 − ŷ)')}</span>`, 2],
        [`y = 1:   ${col('a', '− 1 · ln(ŷ)')} ${col('b', '− 0')}`, 3], [`y = 0:   ${col('a', '− 0')} ${col('b', '− 1 · ln(1 − ŷ)')}`, 3],
      ]);
    },
  });

  S.push({
    id: 'compare-with-log-loss', title: 'Log loss: compare two models', steps: 3,
    say: ['Two models for the same four aliens. The left one makes two mistakes, and the right one makes none.', 'Take the loss of every point, −ln of the probability of the truth.', 'Add them. The left model has 5.616, and the right model has 1.067. The right one is better.'],
    notes: 'The model with the smaller log loss is better. Notice that the right model has no mistakes, but its loss is not zero. It is right, but it is not completely sure, only 73 percent for three of the points. With log loss there is always something left to improve, and this is the big difference from the perceptron.',
    draw(s) {
      [[M1, 100], [M2, 700]].forEach(([w, x]) => { const g = Plot.axes(s, { ...VIEW, x, y: 135, w: 480, h: 360 }); g.zones().set(...w); g.cut().set(...w); aliens(s, g, FOUR, undefined, .95); FOUR.forEach((p) => { const l = -Math.log(truth(w, p)), up = w === M2 && !p[0]; s.g(`<text class="bold ${l > 1 ? 'tb' : ''}">${l.toFixed(2)}</text>`, { 1: { x: g.X(p[0]) + (up ? -28 : 32), y: g.Y(p[1]) + (up ? -48 : 9) } }); }); const L = FOUR.reduce((t, p) => t - Math.log(truth(w, p)), 0); s.t(`log loss ${L.toFixed(3)}`, x + 240, 558, `lg m ${L > 2 ? 'tb' : 'ta'}`, 2); });
    },
  });

  LG.move = move; LG.lab = lab; LG.prob = prob; LG.truth = truth; LG.VIEW = VIEW;
})();
