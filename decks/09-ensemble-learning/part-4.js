/* Gradient boosting and XGBoost. */
(() => {
  const S = window.SCENES, { cell, at, word, MODEL } = EN, { range, free, choice } = Plot, num = (v, n = 2) => v.toFixed(n).replace('-', '−'), sum = (a) => a.reduce((t, v) => t + v, 0);
  /* The example of the lecture: the age of a person, and the days per week that they use an app. */
  const AGE = [10, 20, 30, 40, 50, 60, 70, 80], DAYS = [7, 5, 6, 0, 1, 0, 4, 3], RATE = .8, RES = DAYS.map((v) => v - .5), sim = (a, l = 0) => (a.length ? sum(a) ** 2 / (a.length + l) : 0);
  const T1 = (a) => (a <= 35 ? 5.5 : a <= 65 ? -1 / 6 : 3), P1 = AGE.map((a) => .5 + RATE * T1(a)), RES2 = DAYS.map((v, i) => v - P1[i]), REST = sum(RES2.slice(1)) / 7, T2 = (a) => (a <= 15 ? RES2[0] : REST), P2 = AGE.map((a, i) => P1[i] + RATE * T2(a));
  const gains = [15, 25, 35, 45, 55, 65, 75].map((t) => sim(RES.filter((_, i) => AGE[i] < t)) + sim(RES.filter((_, i) => AGE[i] > t)) - sim(RES));
  const plot = (s, o = {}) => Plot.axes(s, { x: 90, y: 135, w: 720, h: 420, xs: [0, 90], ys: [-1.6, 9], xt: AGE, yt: [0, 2, 4, 6], xl: 'age', yl: 'days per week', ...o });
  const dot = '<circle class="s a" r="12"/>', stairs = (g, f) => { let d = ''; for (let a = 0; a <= 90; a += .5) { const y = g.Y(f(a)).toFixed(1); d += `${a ? 'L' : 'M'}${g.X(a).toFixed(1)},${y}`; } return d; };

  S.push({
    part: 'XGBoost', icon: '<path class="s n sl" style="stroke-width:4" d="M-38,-36V36H40"/><path class="s n sa" style="stroke-width:8" d="M-30,24H-10V4H10V-14H34"/>', lead: 'AdaBoost changes the weights. There is another way to use the mistakes.',
    id: 'guess-the-weight', title: 'Gradient boosting: predict the mistake', steps: 5,
    say: ['A bag weighs 20 kg, but nobody knows it. Ahmed says 15.', 'Mona does not guess the weight. Mona guesses the mistake of Ahmed: 3 more.', 'Omar guesses the mistake that is left: 1 more.', 'Add the three numbers: 19. It is very close.', 'Each person predicts what is still missing. It is called the residual.'],
    notes: 'I did this with the students in the class. Nobody after the first person says the weight of the bag. They only say how much the people before are wrong. When we add all the numbers, we get near the real weight. XGBoost works exactly like this. Every new model predicts the residual, the difference between the real value and the prediction until now. So the final prediction is a sum.',
    draw(s) {
      s.g(`<g transform="scale(2)">${Pic.box}</g><text class="lg m" y="26">20 kg</text>`, { 0: { x: 190, y: 300 } }); [['Ahmed', 15, 'a'], ['Mona', 3, 'b'], ['Omar', 1, 'c']].forEach(([n, v, c], i) => { const x = 470 + i * 260; s.g(Pic.person(c), { [i]: { x, y: 260, k: 1.4 } }); s.t(n, x, 350, 'bold m', i); s.t(`${i ? '+ ' : ''}${v}`, x, 180, `lg m t${c}`, i); });
      const X = (v) => 150 + v * 49; s.g(`<path class="s n sl" d="M150,500H1180"/><path class="s n dash" d="M${X(20)},400V520"/><text class="bold m" x="${X(20)}" y="560">20</text><text class="bold m dim" x="150" y="560">0</text>`); [[0, 15, 'a'], [15, 18, 'b'], [18, 19, 'c']].forEach(([a, b, c], i) => { s.g(`<rect style="fill:var(--${c})" width="${X(b) - X(a) - 3}" height="56" rx="4"/>`, { [i]: { x: X(a), y: 440 } }); }); s.t('15 + 3 + 1 = 19', 620, 562, 'lg m', 3); s.t('1 is left', X(19.5), 420, 'bold e tc', 4);
    },
  });

  S.push({
    id: 'start-with-half', title: 'XGBoost: start with one simple number', steps: 4,
    say: ['The example of the last lecture: age, and days per week in an app.', 'The first prediction is the same number for everybody: 0.5.', 'The distances to the points are the residuals. They are very large.', 'The next tree does not learn the days. It learns these residuals.'],
    notes: 'XGBoost is a fast and strong library for gradient boosting, and it often wins competitions with tables of data. The first step looks strange. It predicts one half for everybody, whatever the data is. We do not count it as a real model. The next model gets the same feature, the age, but the label is now the residual. For the first person it is seven minus one half, so six and a half. In the versions since 2.0, XGBoost estimates a better first number from the labels, near their average. We continue with one half, because it is easier to follow.',
    draw(s) {
      const g = plot(s); s.g(`<path class="s n sc" style="stroke-width:7" d="M90,${g.Y(.5)}H810"/>`, { 1: {} }); AGE.forEach((a, i) => { s.pen(`M${g.X(a)},${g.Y(.5)}V${g.Y(DAYS[i])}`, 2, 'sb'); s.g(dot, { 0: { x: g.X(a), y: g.Y(DAYS[i]) } }, { d: i * 50 }); s.t(num(RES[i], 1), g.X(a), g.Y(DAYS[i]) + (RES[i] < 0 ? 38 : -22), 'sm bold m tb', 2); });
      s.t('prediction', 860, 250, 'lg tc', 1); s.t('0.5', 860, 335, 'xl tc', 1); s.t('new label', 860, 430, 'lg tb', 3); s.t('real − 0.5', 860, 480, 'lg', 3);
    },
  });

  const SETS = [[10, -10, 4], [7, 7, 7], [7]];
  S.push({
    id: 'similarity-score', title: 'XGBoost: the similarity score', steps: 5,
    say: ['Which residuals should be together? XGBoost gives each group a score.', '10, −10 and 4 cancel each other. The score is low: 5.33.', '7, 7 and 7 agree. The score is high: 147.', 'One 7 alone gets only 49. A larger group that agrees is better.', 'λ (lambda) makes the scores smaller, mostly for small groups. Move it.'],
    notes: 'In a normal regression tree we used the total squared error. XGBoost uses this score: add the residuals, take the square, and divide by their number plus lambda. Be careful, the square is after the sum. The name similarity is not perfect. Three tens get a higher score than three sevens, although both groups are equally similar. But this helps us, because large residuals are the large mistakes, and we want to fix them first. Lambda is zero here in the beginning, but in the library its default is one.',
    draw(s) {
      s.t('score = (sum)² / (count + λ)', 640, 175, 'lg m tc'); const T = SETS.map((a, i) => { const y = 280 + i * 100; a.forEach((v, j) => s.g(`<circle class="s ${v < 0 ? 'b' : 'a'}" r="34"/><text class="bold m" y="10">${num(v, 0)}</text>`, { 0: { x: 110 + j * 90, y } }, { d: j * 60 })); s.t(`${num(sum(a), 0)}²`, 440, y + 15, 'lg m', i + 1); const div = word(s, 520, y + 15, 'lg', { [i + 1]: {} }), v = word(s, 800, y + 15, 'lg', { [i + 1]: {} }), bar = s.g('<rect class="solid-a" height="40" rx="5"/>', { [i + 1]: { x: 930, y: y - 20 } }).firstElementChild; return [div, v, bar]; });
      const ctl = s.html(`<p class="ctl" style="left:60px;top:550px">${range('l', 'λ', 0, 10, 0, 1, 320)}</p>`), d = ctl.querySelector('input'); free(d); const go = () => { const l = +d.value; T.forEach(([a, b, bar], i) => { const v = sim(SETS[i], l); a.textContent = `/ (${SETS[i].length} + ${l})`; b.textContent = `= ${num(v, v < 10 ? 2 : v % 1 ? 1 : 0)}`; bar.setAttribute('width', Math.max(3, v * 1.75)); }); }; d.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; d.value = 0; go(); });
    },
  });

  S.push({
    id: 'find-the-best-cut', title: 'XGBoost: find the best cut', steps: 4,
    say: ['These are the residuals. All together, their score is 60.5.', 'Try a cut at 15. The scores of the two sides are 76.6 together. The gain is 16.1.', 'The best cut is at 35, with a gain of 36.3.', 'Move the cut and compare the gain.'],
    notes: 'This is the same method as in decision trees. Calculate the score before the cut, calculate the score of both sides after the cut, and take the difference. We called it information gain before, and now it is the similarity gain. We try every cut and keep the one with the largest gain. The cut at 35 separates the large residuals of the young people from the rest. Lambda is still zero here.',
    draw(s) {
      const g = plot(s, { h: 270, ys: [-2.4, 10], yl: 'residual' }), z = s.g('<rect class="fa"/><rect class="fb"/>', { 1: {} }); z.parentNode.prepend(z); AGE.forEach((a, i) => { s.g(dot, { 0: { x: g.X(a), y: g.Y(RES[i]) } }); s.t(num(RES[i], 1), g.X(a), g.Y(RES[i]) + (RES[i] < 0 ? 38 : -22), 'sm bold m'); }); s.g(`<path class="s n sl dash" d="M90,${g.Y(0)}H810"/>`); const line = s.g('<path class="s n sc" style="stroke-width:7" d="M0,135V405"/>', { 1: {} });
      const bars = gains.map((v, i) => { const e = s.g(`<rect style="fill:var(--c)" x="-24" y="${-Math.max(3, v * 2.6)}" width="48" height="${Math.max(3, v * 2.6)}" rx="4"/>`, { 1: { x: g.X(15 + i * 10), y: 575 } }); e.style.transition = 'opacity .4s'; return e.firstElementChild; }); s.t('gain', g.X(81), 572, 'sm tc', 1);
      const N = [0, 1, 2, 3].map((i) => word(s, [870, 870, 870, 870][i], [190, 250, 310, 430][i], i === 3 ? 'xl tc' : 'lg', i ? { 1: {} } : { 0: {} })), ctl = s.html(`<p class="ctl" style="left:870px;top:485px">${range('c', 'Cut', 15, 75, 35, 10, 220)}</p>`), d = ctl.querySelector('input'); free(d); N[0].textContent = 'before: 60.5'; s.t('gain', 1060, 430, 'lg tc', 1);
      const go = () => { const t = +d.value, l = sim(RES.filter((_, i) => AGE[i] < t)), r = sim(RES.filter((_, i) => AGE[i] > t)), x = g.X(t); line.style.transition = 'opacity .4s'; line.style.transform = `translate(${x}px,0)`; [[90, x - 90], [x, 810 - x]].forEach(([a, w], i) => { const e = z.children[i]; e.setAttribute('x', a); e.setAttribute('y', 135); e.setAttribute('width', w); e.setAttribute('height', 270); }); N[1].textContent = `left: ${num(l, 1)}`; N[2].textContent = `right: ${num(r, 1)}`; N[3].textContent = num(l + r - sim(RES), 1); bars.forEach((b, i) => { b.style.opacity = 15 + i * 10 === t ? 1 : .35; }); }; d.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; d.value = [15, 15, 35, 55][n]; go(); });
    },
  });

  S.push({
    id: 'cut-with-gamma', title: 'XGBoost: cut the weak branches', tight: true, steps: 5,
    say: ['Continue on both sides. Every question has its own gain.', 'Choose a limit called gamma. Here it is 2.', 'The question at 15 has a gain of only 1.5, so we remove it.', 'Each leaf predicts the average of its residuals.', 'Change gamma. A large value removes more questions.'],
    notes: 'This is pruning, as we saw in decision trees. Gamma is the smallest gain that we accept. When the gain is smaller, the question is not useful enough, and it only makes the tree more complex. In my old slide gamma was five. I use two here, because with five the next tree would lose its only question, as its gain is 2.7. XGBoost first builds the tree to the maximum depth, and then removes the weak questions from the bottom to the top.',
    draw(s) {
      const Q = [['age ≤ 35?', 640, 175, 36.3], ['age ≤ 15?', 330, 330, 1.5], ['age ≤ 65?', 950, 330, 12.0]], L = [['6.5', 175, 500], ['4.5, 5.5', 485, 500], ['−0.5, 0.5, −0.5', 800, 500], ['3.5, 2.5', 1105, 500]], line = (a, b, c, d) => { const e = s.pen(`M${a},${b}L${c},${d}`, 0, 'sl'); return e; };
      const E = [line(560, 200, 370, 285), line(720, 200, 910, 285), line(300, 386, 200, 455), line(360, 386, 460, 455), line(920, 386, 825, 455), line(980, 386, 1080, 455)], q = Q.map(([t, x, y, v], i) => { const e = s.g(`<text class="lg m">${t}</text><text class="bold m tc" y="38">gain ${num(v, 1)}</text>`, { 0: { x, y } }); void i; return e; }), leaf = (vals, x, y) => s.g(`<text class="bold m">${vals}</text><text class="lg m ta" y="52"></text>`, { 0: { x, y } });
      const F = L.map(([t, x, y]) => leaf(t, x, y)), M = [leaf('6.5, 4.5, 5.5', 330, 330), leaf('the other five', 950, 330), leaf('all eight', 640, 175)], ANS = [6.5, 5, -1 / 6, 3], G = word(s, 60, 170, 'lg tc', { 1: {} }); F.forEach((e, i) => { e.lastElementChild.textContent = num(ANS[i], i === 2 ? 2 : 1); }); M.forEach((e, i) => { e.lastElementChild.textContent = num([5.5, sum(RES.slice(3)) / 5, sum(RES) / 8][i], 1); });
      const ctl = s.html(`<p class="ctl" style="left:60px;top:200px">${range('g', 'γ', 0, 40, 2, 1, 240)}</p>`), d = ctl.querySelector('input'); free(d); const see = (e, v) => { e.style.visibility = v ? '' : 'hidden'; };
      const go = () => { const n = s.step, g = n < 2 ? 0 : +d.value, c = g > 12.03, l = g > 1.5, a = g > 36.3; G.textContent = `gamma = ${n === 4 ? d.value : 2}`; see(q[0], !a); see(q[1], !l); see(q[2], !c); [0, 1].forEach((i) => see(E[i], !a)); [2, 3].forEach((i) => see(E[i], !l)); [4, 5].forEach((i) => see(E[i], !c)); F.forEach((e, i) => see(e, i < 2 ? !l : !c)); see(M[0], l && !a); see(M[1], c && !a); see(M[2], a); [...F, ...M].forEach((e) => { e.lastElementChild.style.opacity = n > 2 ? 1 : 0; }); q[1].style.opacity = n === 1 ? .35 : ''; }; d.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; d.value = 2; go(); });
    },
  });

  S.push({
    id: 'small-steps', title: 'Learning rate: why do we take small steps?', steps: 4,
    say: ['You play golf, and you are far from the hole.', 'One very strong shot: a small mistake in the angle takes you far away.', 'Small shots: after each one, you look again and correct the direction.', 'So we multiply every tree by a small number: the learning rate.'],
    notes: 'The first models know very little about the data. If I take their full prediction, I move a long way in the direction of a simple model. If this model has learned noise, the noise stays. With a small learning rate, many trees share the solution, and no single tree dominates. This is also called shrinkage. The price is time, because we need more trees. In our example it is 0.8, which is large, so that we can see the steps. In practice people often use values between 0.01 and 0.3.',
    draw(s) {
      s.g('<ellipse class="fa" rx="90" ry="34"/><ellipse class="ink" rx="16" ry="6"/><path class="s n" d="M0,0V-120"/><path class="s b" d="M0,-120L56,-98L0,-76Z"/>', { 0: { x: 1080, y: 330 } }); s.g('<circle class="s" r="13"/>', { 0: { x: 110, y: 430 } }); s.g(`<path class="s n sb" style="stroke-width:6" d="M110,430C420,130 840,120 1180,170"/><circle class="s" cx="1180" cy="170" r="13"/>`, { 1: {}, 2: { o: .25 } }); s.t('one strong shot', 600, 280, 'lg tb m', 1, 2);
      const P = [[110, 430], [340, 480], [560, 400], [760, 410], [930, 340], [1060, 330]]; P.slice(1).forEach(([x, y], i) => { const [a, b] = P[i]; s.pen(`M${a},${b}Q${(a + x) / 2},${Math.min(b, y) - 85} ${x},${y}`, 2, 'sa').style.transitionDelay = `${i * 260}ms`; s.g('<circle class="s a" r="11"/>', { 2: { x, y } }, { d: 200 + i * 260 }); }); s.t('prediction = 0.5 + 0.8 × tree 1 + 0.8 × tree 2 + …', 640, 580, 'lg m tc', 3);
    },
  });

  S.push({
    id: 'add-the-first-tree', title: 'XGBoost: add the first tree', steps: 5,
    say: ['We have one prediction for everybody: 0.5.', 'Add the first tree, multiplied by 0.8.', 'The youngest person: 0.5 + 0.8 × 5.5 = 4.9. The real value is 7.', 'So 2.1 is still missing. These are the new residuals.', 'They are much smaller, and they are the labels of the next tree.'],
    notes: 'The first tree predicts 5.5 for the young people, almost zero for the middle, and three for the old people. We multiply by the learning rate and add the first half. Then we compare with the real values again. For the first person, seven minus 4.9 is 2.1. For the second person, five minus 4.9 is only 0.1. The next tree gets the age as the feature and these numbers as the label. It does not see the old residuals.',
    draw(s) {
      const g = plot(s), line = s.g('<path class="s n sc" style="stroke-width:7"/>').firstElementChild, gap = s.g('<path class="s n sb" style="stroke-width:5"/>').firstElementChild, cur = [0]; const draw = () => { line.setAttribute('d', stairs(g, (a) => .5 + cur[0] * RATE * T1(a))); gap.setAttribute('d', AGE.map((a, i) => `M${g.X(a)},${g.Y(DAYS[i])}V${g.Y(.5 + cur[0] * RATE * T1(a))}`).join('')); }; s.on((n, instant) => Plot.glide(s, cur, [n ? 1 : 0], 1500, draw, instant)); AGE.forEach((a, i) => { s.g(dot, { 0: { x: g.X(a), y: g.Y(DAYS[i]) } }); s.t(num(RES2[i], 1), g.X(a), g.Y(DAYS[i]) + (RES2[i] < 0 ? 38 : -22), 'sm bold m tb', 3); });
      s.t('age 10', 860, 220, 'lg', 2); s.t('0.5 + 0.8 × 5.5', 860, 285, 'lg', 2); s.t('= 4.9', 860, 345, 'lg tc', 2); s.t('7 − 4.9 = 2.1', 860, 430, 'lg tb', 3); s.t('new labels', 860, 480, 'bold tb', 4);
    },
  });

  S.push({
    id: 'add-the-second-tree', title: 'XGBoost: add the second tree', steps: 4,
    say: ['The new residuals. The largest one is the youngest person.', 'The best cut is at 15. The leaves predict 2.1 and 0.33.', 'Add this tree too, multiplied by 0.8.', 'Someone is 43 years old. Go through both trees and add: 0.63.'],
    notes: 'We repeat the same steps. The best gain is 2.7, at the age of 15. In the old slide, the right leaf predicted 0.457, but the average of these seven residuals is 0.33, so I corrected it. For the person who is 43, the first tree says minus 0.17, and the second tree says 0.33. So the prediction is 0.5, minus 0.13, plus 0.26, and this is 0.63. The result is not perfect because we have only two trees. In a real model there are hundreds.',
    draw(s) {
      const g = plot(s), line = s.g('<path class="s n sc" style="stroke-width:7"/>').firstElementChild, cur = [0], draw = () => line.setAttribute('d', stairs(g, (a) => .5 + RATE * T1(a) + cur[0] * RATE * T2(a))); s.on((n, instant) => Plot.glide(s, cur, [n > 1 ? 1 : 0], 1500, draw, instant)); AGE.forEach((a, i) => { s.g(dot, { 0: { x: g.X(a), y: g.Y(DAYS[i]) }, 3: { o: .3 } }); s.t(num(RES2[i], 1), g.X(a), g.Y(DAYS[i]) + (RES2[i] < 0 ? 38 : -22), 'sm bold m tb', 0, 2); }); s.g(`<path class="s n sa dash" d="M${g.X(15)},150V555"/>`, { 1: {}, 2: { o: 0 } }); s.g('<path class="s c" d="M0,-20L19,0L0,20L-19,0Z"/>', { 3: { x: g.X(43), y: g.Y(P2[3]) } });
      s.t('tree 2', 860, 200, 'lg', 1); s.t('age ≤ 15?', 1010, 270, 'lg m', 1); s.pen('M980,290L920,335', 1, 'sl'); s.pen('M1040,290L1100,335', 1, 'sl'); s.t('2.1', 910, 380, 'lg m ta', 1); s.t(num(REST), 1115, 380, 'lg m ta', 1); s.t('age 43', 860, 460, 'lg tc', 3); s.t('0.5 − 0.13 + 0.26', 860, 510, 'lg', 3); s.t(`= ${num(P2[3])}`, 860, 562, 'lg tc', 3);
    },
  });

  const wave = (seed, n) => { const r = Deck.random(seed); return Array.from({ length: n }, () => { const x = r() * 8; return [x, 5 + 2.6 * Math.sin(x * 1.05) + .75 * Deck.normal(r)]; }); }, WAVE = wave(5, 70), TEST = wave(77, 400), GRID = Array.from({ length: 401 }, (_, i) => [i / 50]);
  S.push({
    id: 'too-many-trees', title: 'Boosting: too many trees overfit', steps: 5,
    say: ['A learning rate of 0.3, and no tree yet: the prediction is 0.5.', 'Five trees. The steps already follow the data.', 'Twenty trees: the validation error is small.', '200 trees: the training error is almost zero, but the validation error is larger.', 'Move the trees and choose the learning rate.'],
    notes: 'The model is really trained in the page, with trees of depth two. Compare this with the random forest slide. There, more trees never brought the overfitting back. Here every new tree fixes what is left, and at the end only noise is left, so the model learns the noise. This is why we watch the validation error and stop when it does not improve. It is called early stopping. Try a learning rate of one: it is fast, but the best validation result needs very few trees, and after that it becomes worse. Try 0.1: it is slower and safer.',
    draw(s) {
      const g = Plot.axes(s, { x: 80, y: 130, w: 660, h: 440, xs: [0, 8], ys: [0, 10] }); WAVE.forEach(([x, y]) => s.g('<circle class="s a" r="7"/>', { 0: { x: g.X(x), y: g.Y(y) } })); const line = s.g('<path class="s n sb" style="stroke-width:6"/>').firstElementChild, N = word(s, 800, 215, 'xl tb'), U = word(s, 800, 262, 'lg'), T = [['training', 335], ['validation', 395]].map(([t, y], i) => { s.t(t, 800, y, `lg ${i ? 'ta' : ''}`); return word(s, 1200, y, `lg e ${i ? 'ta' : ''}`); }); s.t('mean squared error', 800, 435, 'sm dim');
      const rates = [.1, .3, 1], C = {}, ctl = s.html(`<div class="ctl" style="left:800px;top:455px;flex-direction:column;align-items:flex-start;gap:12px">${range('k', 'Trees', 0, 200, 20, 1, 290)}<span>Learning rate &nbsp;<button type="button">0.1</button>&nbsp; &nbsp;<button type="button">0.3</button>&nbsp; &nbsp;<button type="button">1</button></span></div>`), d = ctl.querySelector('input'); free(d); let r = 1;
      const go = () => { const c = C[r] = C[r] || (() => { const b = Ens.boost(WAVE.map((p) => [p[0]]), WAVE.map((p) => p[1]), { trees: 200, rate: rates[r], depth: 2 }); return [GRID, WAVE, TEST].map((D) => Ens.sums(b.list, D.map((p) => [p[0]]))); })(), k = +d.value, v = (q) => .5 + (k ? rates[r] * q[k - 1] : 0); line.setAttribute('d', GRID.map(([x], i) => `${i ? 'L' : 'M'}${g.X(x).toFixed(1)},${g.Y(v(c[0][i])).toFixed(1)}`).join('')); N.textContent = k; U.textContent = k === 1 ? 'tree' : 'trees'; [WAVE, TEST].forEach((D, j) => { T[j].textContent = num(D.reduce((t, p, i) => t + (p[1] - v(c[j + 1][i])) ** 2, 0) / D.length); }); }, mark = choice(ctl, (i) => { r = i; go(); }); d.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; r = 1; mark(1); d.value = [0, 5, 20, 200, 20][n]; go(); });
    },
  });

  S.push({
    id: 'stop-overfitting', title: 'XGBoost: six ways to stop overfitting', steps: 6,
    say: ['A smaller maximum depth: fewer questions in each tree.', 'Fewer trees: stop when the validation error stops improving.', 'More points in each leaf: no leaf for one strange point.', 'A larger gamma: a question must have a larger gain.', 'A larger lambda: the scores and the predictions of small leaves get smaller.', 'A smaller learning rate: each tree has less power, but you need more trees.'],
    notes: 'XGBoost fits the training data very strongly, so the library has many hyperparameters against overfitting. The names in the library are max_depth, n_estimators, min_child_weight, gamma, reg_lambda and learning_rate. The third one is a sum of weights, and for squared error it is the number of points in the leaf. Start with the learning rate and the number of trees, and then the depth. Use the validation data, and not the test data.',
    draw(s) { [['maximum depth', 0], ['number of trees', 0], ['points in a leaf', 1], ['gamma, γ', 1], ['lambda, λ', 1], ['learning rate', 0]].forEach(([t, up], i) => { const x = i < 3 ? 60 : 680, y = 230 + (i % 3) * 135; s.g(`<path class="s n ${up ? 'sa' : 'sb'}" style="stroke-width:10" d="${up ? 'M22,24V-24M2,-4L22,-26L42,-4' : 'M22,-24V24M2,4L22,26L42,4'}"/><text style="font-size:50px;font-weight:700;letter-spacing:-.02em" x="75" y="18">${t}</text>`, { [i]: { x, y } }); }); },
  });

  S.push({
    id: 'classes-with-boosting', title: 'XGBoost for classes: from a sum to a probability', steps: 4,
    say: ['Can the same method answer spam or not spam? Yes.', 'Every tree is still a regression tree. It adds a positive or negative number.', 'The sum goes into the sigmoid of logistic regression.', 'The result is a probability. Change the numbers of the trees.'],
    notes: 'Inside XGBoost, even classification is done with regression trees. The trees add numbers to a score, and the sigmoid changes the score to a probability. The residual is the label, zero or one, minus this probability. For more than two classes, XGBoost trains one tree for each class in every round, and uses the softmax to get probabilities that sum to one. In the recording I called it one versus all. The idea is similar, but the classes are trained together.',
    draw(s) {
      const g = Plot.axes(s, { x: 640, y: 140, w: 560, h: 330, xs: [-5, 5], ys: [0, 1], xt: [-4, -2, 0, 2, 4], yt: [0, .5, 1], xl: 'sum', yl: 'probability', keys: { 2: {} } }), sg = (v) => 1 / (1 + Math.exp(-v)), c = g.curve('sa', { 2: {} }); c.set(sg); const V = [1.2, -.4, .9], T = V.map((_, i) => { s.g(MODEL.tree, { 0: { x: 120, y: 190 + i * 110, k: .9 } }); return word(s, 330, 205 + i * 110, 'xl e', { 1: {} }); }), U = word(s, 60, 530, 'lg', { 1: {} }), P = word(s, 640, 570, 'lg', { 2: {} }), me = s.g('<circle class="solid-c" style="fill:var(--c)" r="15"/>', { 2: {} });
      const ctl = s.html(`<div class="ctl" style="left:352px;top:160px;flex-direction:column;align-items:flex-start;gap:75px">${V.map((v, i) => range('t' + i, `Tree ${i + 1}`, -2, 2, v, .1, 130)).join('')}</div>`), I = [...ctl.querySelectorAll('input')]; I.forEach(free); const go = () => { const v = I.map((e) => +e.value), t = sum(v), p = sg(t); v.forEach((q, i) => { T[i].textContent = `${q < 0 ? '−' : '+'}${Math.abs(q).toFixed(1)}`; T[i].style.fontSize = '56px'; }); U.textContent = `sum = ${num(t, 1)}`; me.style.transition = 'opacity .5s'; me.style.transform = `translate(${g.X(Math.max(-5, Math.min(5, t)))}px,${g.Y(p)}px)`; P.textContent = `${Math.round(p * 100)}% spam`; P.style.fill = `var(--${p > .5 ? 'a' : 'b'})`; }; I.forEach((e) => e.addEventListener('input', go)); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; I.forEach((e, i) => { e.value = V[i]; }); go(); });
    },
  });
  void cell; void at;
})();
