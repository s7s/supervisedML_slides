/* Sensitivity and specificity, the threshold, ROC and AUC, then the review. */
(() => {
  const S = window.SCENES, { mini, pct, col, fr, cell, TEN, JIT, count, scoreLine, matrix } = CP, { range, free, glide, choice } = Plot;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  S.push({
    part: 'ROC', icon: '<path class="s n sl" style="stroke-width:4" d="M-38,-36V36H40"/><path class="s n sa" style="stroke-width:7" d="M-38,-30H-10V-12H12V8H28V36"/>', lead: 'There is a second way. It looks at each class alone, and it can change the model without training.',
    id: 'sensitivity-specificity', title: 'Sensitivity and specificity: one per class', steps: 5,
    say: ['Our ten people again, with the threshold at 0.5.', 'Sensitivity looks only at the sick people. How many of them are on the correct side? 3 of 5.', 'You know this number already. Sensitivity is the recall!', 'Specificity looks only at the healthy people. How many of them are on the correct side? 4 of 5.', 'Patients need a high sensitivity. For the emails, a high specificity protects the good messages.'],
    notes: 'Sensitivity is also called the true positive rate. It is exactly the recall, with another name, which comes from medicine. Specificity is the true negative rate. It is the same question for the other class. The important thing is that each one works with one class only. For the patients the positive class is important, so we want a high sensitivity. For the emails we want to protect the ham, which is the negative class, so we want a high specificity.',
    draw(s) {
      const f = scoreLine(s, { y: 400, h: 205, names: ['“healthy”', '“sick”'] }); f.set(.5); s.on((n) => f.E.forEach((e, i) => { e.style.opacity = (n === 1 || n === 2) && !TEN[i][1] ? .15 : n === 3 && TEN[i][1] ? .15 : 1; }));
      TEN.forEach(([v, l], i) => { if ((v >= .5 ? 1 : 0) === l) s.g('<circle class="s n" style="stroke-width:5" r="29"/>', l ? { 1: { x: f.X(v), y: 400 - JIT[i] }, 3: { o: 0 } } : { 3: { x: f.X(v), y: 400 - JIT[i] }, 4: { o: 0 } }, { d: i * 50 }); });
      s.t('sensitivity  3 / 5 = 0.6', 90, 520, 'lg ta', 1); s.t('= recall', 90, 568, 'bold ta', 2); s.t('specificity  4 / 5 = 0.8', 680, 520, 'lg tb', 3);
    },
  });

  S.push({
    id: 'one-table-for-all', title: 'Confusion matrix: where each score lives', steps: 4,
    say: ['All these scores come from the same table.', 'The first row gives recall, which is the same as sensitivity.', 'The first column gives precision.', 'The second row gives specificity: true negatives / (true negatives + false positives).'],
    notes: 'This is the picture to remember before an exam or an interview. Two rows and one column. The diagram in my old slide has a mistake in the specificity. It shows the false positives on top, but it must be the true negatives. The false positives divided by the same row give the opposite, which is one minus the specificity. We will meet this number again in a few minutes.',
    draw(s) {
      const m = matrix(s, { x: 230, y: 250, w: 190, h: 125, big: 'lg' }); m.set(['TP', 'FN', 'FP', 'TN']); const R = (x, y, w, h, c, n) => s.g(`<path class="s n ${c}" style="stroke-width:7" d="M${x},${y}h${w}v${h}h${-w}z"/>`, { [n]: {}, [n + 1]: { o: .25 } }); R(238, 258, 364, 109, 'sa', 1); R(238, 258, 174, 234, 'sc', 2); s.g('<path class="s n sb" style="stroke-width:7" d="M238,383h364v109h-364z"/>', { 3: {} });
      const f = s.html(`<div class="fill both math" style="position:absolute;left:690px;top:160px;width:560px"><p><span>${col('a', 'recall')} = ${fr('TP', 'TP + FN')}</span></p><p><span>${col('c', 'precision')} = ${fr('TP', 'TP + FP')}</span></p><p><span>${col('b', 'specificity')} = ${fr('TN', 'TN + FP')}</span></p></div>`); s.on((n) => [...f.children].forEach((e, i) => { e.style.opacity = n > i ? 1 : 0; }));
    },
  });

  S.push({
    id: 'move-the-threshold', title: 'Threshold: change the model, no training', steps: 5,
    say: ['The threshold is normally 0.5. But this is only a choice.', 'Move it to 0.2: a suspicion of 20% is enough to send a person to the doctor. The sensitivity goes up.', 'Move it to 0.8: an email goes to spam only if the model is very sure. The specificity goes up.', 'When one goes up, the other goes down or stays. The model did not change at all.', 'Drag the threshold.'],
    notes: 'This is a cheap and strong tool. I did not train anything again. I only changed the point where I say positive. With 0.2 the meaning is: if I suspect even twenty percent that this person has the virus, I send them to the doctor. With 0.8 the meaning is: I do not put a message in the spam folder unless I am more than eighty percent sure. So the same model can serve both problems.',
    draw(s) {
      const f = scoreLine(s, { y: 420, h: 215, ticks: [0, .2, .5, .8, 1], names: ['“negative”', '“positive”'] }), a = s.g('<text class="lg ta"></text>', { 0: { x: 90, y: 545 } }).firstElementChild, b = s.g('<text class="lg tb"></text>', { 0: { x: 680, y: 545 } }).firstElementChild, cur = [.5], draw = () => { const t = cur[0], c = count(TEN, t); f.set(t); a.textContent = `sensitivity ${c.tp} / 5 = ${(c.tp / 5).toFixed(1)}`; b.textContent = `specificity ${c.tn} / 5 = ${(c.tn / 5).toFixed(1)}`; };
      s.drag(f.cut, (x) => { if (s.step < 4) return; cur[0] = clamp((x - 90) / 1100); draw(); }); s.on((n, instant) => { f.cut.classList.toggle('grab', n === 4); glide(s, cur, [[.5, .2, .8, .8, .5][n]], 1500, draw, instant); });
    },
  });

  /* The path of the ROC curve: sensitivity and specificity after every point. */
  const path = (pts) => { const q = [...pts].sort((a, b) => a[0] - b[0]), P = q.filter((p) => p[1]).length, N = q.length - P, R = [[1, 0]]; let tp = P, tn = 0; q.forEach(([, l]) => { if (l) tp--; else tn++; R.push([tp / P, tn / N]); }); return R; }, area = (R) => { let t = 0; for (let i = 1; i < R.length; i++) t += (R[i - 1][0] - R[i][0]) * R[i][1]; return t; };
  const BOX = { xs: [0, 1.06], ys: [0, 1.06], xt: [0, .5, 1], yt: [.5, 1], xl: '', yl: '' }, dstr = (g, P) => P.map(([x, y], i) => `${i ? 'L' : 'M'}${g.X(x).toFixed(1)},${g.Y(y).toFixed(1)}`).join('');
  S.push({
    id: 'draw-the-roc', title: 'ROC curve: one point for each threshold', steps: 5,
    say: ['Start with the threshold at 0. The model says “positive” to everybody: sensitivity 1, specificity 0.', 'Move the threshold to the right, over one point at a time. Each time, mark the two numbers.', 'At the end it says “negative” to everybody: sensitivity 0, specificity 1.', 'This path is the ROC curve. It shows every model that we can get by moving the threshold.', 'Drag the threshold, and watch the point on the curve.'],
    notes: 'ROC means receiver operating characteristic. The name comes from radar in the Second World War. Go slowly through the first steps. At zero, all the points are on the right, so all the sick people are found, five of five, and no healthy person is on the correct side. When the line passes a square, the specificity goes up. When it passes a circle, the sensitivity goes down. So the curve is a stair. In my old slide the list of thresholds beside the table does not match the example. The rows are steps from point to point, not values such as 0.1 and 0.2.',
    draw(s) {
      const f = scoreLine(s, { x: 60, y: 400, w: 560, h: 205, r: 14, ticks: [0, .5, 1] }), g = Plot.axes(s, { ...BOX, x: 770, y: 130, w: 420, h: 400 }), R = path(TEN), V = TEN.map((p) => p[0]), line = s.g('<path class="s n sa" style="stroke-width:6"/>').firstElementChild, dots = R.map(([x, y]) => s.g('<circle class="solid-a" r="7"/>', { 0: { x: g.X(x), y: g.Y(y) } }).firstElementChild), me = s.g('<circle class="s c" style="stroke-width:5" r="16"/>'); s.t('sensitivity', 980, 600, 'm bold ta'); s.g('<text class="m bold tb" transform="rotate(-90)">specificity</text>', { 0: { x: 712, y: 330 } }); const a = s.g('<text class="bold ta"></text>', { 0: { x: 60, y: 510 } }).firstElementChild, b = s.g('<text class="bold tb"></text>', { 0: { x: 60, y: 556 } }).firstElementChild;
      const cur = [0], draw = () => { const t = cur[0], k = V.filter((v) => v < t).length, [x, y] = R[k]; f.set(t); line.setAttribute('d', dstr(g, s.step === 4 ? R : R.slice(0, k + 1))); dots.forEach((e, i) => { e.style.opacity = i <= k || s.step === 4 ? 1 : 0; }); me.style.transition = 'none'; me.style.transform = `translate(${g.X(x)}px,${g.Y(y)}px)`; a.textContent = `sensitivity ${x.toFixed(1)}`; b.textContent = `specificity ${y.toFixed(1)}`; };
      s.drag(f.cut, (x) => { if (s.step < 4) return; cur[0] = clamp((x - 60) / 560); draw(); }); s.on((n, instant) => { f.cut.classList.toggle('grab', n === 4); glide(s, cur, [[0, .5, 1, 1, .5][n]], n < 3 ? 3800 : 900, draw, instant); });
    },
  });

  S.push({
    id: 'two-ways-to-draw', title: 'ROC curve: two ways to draw it', steps: 3,
    say: ['We put sensitivity on the horizontal axis and specificity on the vertical axis.', 'Most tools turn the picture: sensitivity goes up, 1 − specificity goes right.', 'It is the same curve with the same area. The best corner is now at the top left.'],
    notes: 'When you draw the curve in the lab, scikit-learn gives you the second picture. One minus the specificity is the false positive rate, the part of the healthy people that we called sick. Nothing else changes. The curve is only turned by ninety degrees. On my old slide the words were exchanged. It must be sensitivity against one minus specificity.',
    draw(s) {
      const g = Plot.axes(s, { ...BOX, x: 170, y: 130, w: 440, h: 420 }), R = path(TEN), fill = s.g('<path class="fa"/>').firstElementChild, line = s.g('<path class="s n sa" style="stroke-width:7"/>').firstElementChild, best = s.g('<circle class="s n sc" style="stroke-width:6" r="24"/>'), names = [['sensitivity', 'ta', 0, 1], ['1 − specificity', 'tb', 1, 99]]; names.forEach(([t, c, a, b]) => s.t(t, 390, 618, `m bold ${c}`, a, b)); [['specificity', 'tb', 0], ['sensitivity', 'ta', 1]].forEach(([t, c, n]) => s.g(`<text class="m bold ${c}" transform="rotate(-90)">${t}</text>`, n ? { 1: { x: 100, y: 340 } } : { 0: { x: 100, y: 340 }, 1: { o: 0 } }));
      s.t('the best corner', 720, 250, 'lg tc'); s.t('area 0.72', 720, 320, 'lg ta'); s.say.style.paddingTop = ''; const cur = [0], rot = ([x, y]) => { const t = cur[0] * Math.PI / 2, a = x - .5, b = y - .5; return [.5 + a * Math.cos(t) - b * Math.sin(t), .5 + a * Math.sin(t) + b * Math.cos(t)]; }, draw = () => { const P = R.map(rot); line.setAttribute('d', dstr(g, P)); fill.setAttribute('d', `${dstr(g, [...P, rot([0, 0])])}Z`); const [x, y] = rot([1, 1]); best.style.transition = 'none'; best.style.transform = `translate(${g.X(x)}px,${g.Y(y)}px)`; }; s.on((n, instant) => glide(s, cur, [n ? 1 : 0], 1800, draw, instant));
    },
  });

  const LAB = [0, 1, 0, 0, 1, 0, 1, 0, 1, 1], GOOD = [.08, .62, .14, .2, .7, .27, .78, .35, .86, .94], MID = TEN.map((p) => p[0]), WEAK = (() => { const at = [.05, .14, .23, .32, .41, .52, .61, .7, .82, .93], neg = [0, 3, 4, 7, 8], pos = [1, 2, 5, 6, 9]; let a = 0, b = 0; return LAB.map((l) => at[l ? pos[a++] : neg[b++]]); })();
  S.push({
    id: 'area-under-the-curve', title: 'AUC: how well are the classes separated?', steps: 5,
    say: ['AUC is the area under the ROC curve. This model separates the classes completely: the area is 1.', 'Here the classes are a little mixed. The area is 0.72.', 'Here they are mixed almost completely. The area is 0.52, close to 0.5, which is a coin.', 'Why? Take one blue and one orange point by chance. The AUC is the chance that the blue one is on the right.', 'Drag the points and watch the area.'],
    notes: 'AUC does not depend on the threshold. It tells us how well the model understood the data. The points went in mixed, and the good model gives them back with all the squares on one side and all the circles on the other. Then there is a threshold with one hundred percent. In the middle picture there are twenty-five pairs of one circle and one square. In eighteen of them the circle has the higher prediction, and eighteen divided by twenty-five is 0.72. An area below 0.5 means that the model is turned around, like our model with fifteen percent.',
    draw(s) {
      const f = scoreLine(s, { x: 60, y: 420, w: 560, h: 1, r: 17, pts: LAB.map((l, i) => [MID[i], l]), ticks: [0, 1], at: { 99: {} } }), g = Plot.axes(s, { ...BOX, x: 770, y: 130, w: 420, h: 400 }), fill = s.g('<path class="fa"/>').firstElementChild, line = s.g('<path class="s n sa" style="stroke-width:7"/>').firstElementChild, v = s.g('<text class="xl ta"></text>', { 0: { x: 60, y: 225 } }).firstElementChild; s.t('sensitivity', 980, 600, 'm bold ta'); s.g('<text class="m bold tb" transform="rotate(-90)">specificity</text>', { 0: { x: 712, y: 330 } }); const pairs = s.g('<text class="lg"></text>', { 3: { x: 60, y: 530 } }).firstElementChild;
      const cur = [...GOOD], draw = () => { const pts = LAB.map((l, i) => [cur[i], l]), R = path(pts), A = area(R); line.setAttribute('d', dstr(g, R)); fill.setAttribute('d', `${dstr(g, [...R, [0, 0]])}Z`); v.textContent = `AUC ${A.toFixed(2).replace('1.00', '1')}`; pairs.textContent = `${Math.round(A * 25)} of 25 pairs in order`; f.E.forEach((e, i) => { e.style.transition = 'none'; e.style.transform = `translate(${f.X(cur[i])}px,${420 - JIT[i]}px)`; }); };
      f.E.forEach((e, i) => s.drag(e, (x) => { if (s.step < 4) return; cur[i] = clamp((x - 60) / 560); draw(); })); s.on((n, instant) => { f.E.forEach((e) => e.classList.toggle('grab', n === 4)); glide(s, cur, [GOOD, MID, WEAK, MID, MID][n], 1500, draw, instant); });
    },
  });

  const MANY = (() => { const r = Deck.random(12); return Array.from({ length: 600 }, (_, i) => { const l = i % 2, z = (l ? 1.15 : -1.15) + 1.25 * Deck.normal(r); return [1 / (1 + Math.exp(-z)), l]; }); })();
  S.push({
    id: 'choose-a-point', title: 'ROC curve: choose the best threshold', steps: 5,
    say: ['With 600 predictions the stair becomes almost a curve.', 'Near this end the specificity is high. Choose a point here for the spam model.', 'Near this end the sensitivity is high. Choose a point here for the coronavirus model.', 'If both classes matter equally, take a point in the middle.', 'Move the threshold and choose.'],
    notes: 'So the ROC curve has two uses. The area tells us how good the model is, and the points help us to choose the threshold. Decide first which number you need, for example a sensitivity of at least 95 percent. Then find that point on the curve and read its threshold. Choose it with the validation data and not with the test data, because the threshold is also a hyperparameter. The predictions here are simulated.',
    draw(s) {
      const g = Plot.axes(s, { ...BOX, x: 170, y: 130, w: 500, h: 415 }), R = path(MANY), V = MANY.map((p) => p[0]).sort((a, b) => a - b), at = (t) => { const c = count(MANY, t); return [c.tp / 300, c.tn / 300]; }; s.g(`<path class="s n sa" style="stroke-width:6" d="${dstr(g, R)}"/>`); void V; s.t('sensitivity', 420, 612, 'm bold ta'); s.g('<text class="m bold tb" transform="rotate(-90)">specificity</text>', { 0: { x: 100, y: 340 } });
      const me = s.g('<circle class="s c" style="stroke-width:6" r="19"/>', { 1: {} }), T = ['', 'ta', 'tb'].map((c, i) => s.g(`<text class="lg ${c}"></text>`, { 1: { x: 760, y: 240 + i * 62 } }).firstElementChild), who = s.g('<text class="lg tc"></text>', { 1: { x: 760, y: 450 } }).firstElementChild, ctl = s.html(`<p class="ctl" style="left:760px;top:500px">${range('t', 'Threshold', .02, .98, .5, .01, 220)}</p>`), input = ctl.querySelector('input'); free(input);
      const cur = [.5], draw = () => { const [a, b] = at(cur[0]); me.style.transition = 'opacity .5s'; me.style.transform = `translate(${g.X(a)}px,${g.Y(b)}px)`; T[0].textContent = `threshold ${cur[0].toFixed(2)}`; T[1].textContent = `sensitivity ${a.toFixed(2)}`; T[2].textContent = `specificity ${b.toFixed(2)}`; who.textContent = b > .945 ? 'good for the emails' : a > .945 ? 'good for the patients' : Math.abs(a - b) < .06 ? 'a balance' : ''; }; input.addEventListener('input', () => { cur[0] = +input.value; draw(); }); s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; const t = [.78, .78, .22, .5, .5][n]; input.value = t; glide(s, cur, [t], 1500, draw, instant); });
    },
  });

  /* ---- Review ---- */
  S.push({
    part: 'Review', lead: 'That was the last new idea. Let us practise, then see what stays with us.', icon: '<path class="s n sa" style="stroke-width:10" d="M-26,0L-8,20L28,-22"/>',
    id: 'practice-notebook', title: 'Practice: who survived the Titanic?', steps: 1,
    notes: 'Open the notebook. The data is about the passengers of the Titanic, and the label is who survived. The logistic regression is already trained. You fill in the evaluation. First print the accuracy. Then draw the confusion matrix, and remember that scikit-learn puts class zero first. Then print recall, precision and F1, and compare them with the numbers that you compute by hand from the matrix. At the end draw the ROC curve with its area. Use the validation set, not the training set.',
    draw(s) {
      s.say.remove(); const code = (t) => `<span style="font-family:Consolas,monospace;font-weight:700;color:var(--a)">${t}</span>`;
      s.html(`<ul class="fill" style="position:absolute;left:60px;right:60px;top:135px"><li style="margin-bottom:34px"><a href="https://colab.research.google.com/github/s7s/machine_learning_1/blob/master/classification_model_performance/classification_model_performance.ipynb" target="_blank" rel="noopener" style="font-size:44px;font-weight:700;letter-spacing:-.02em">Open the notebook in Colab</a></li>${[`<b>1. Accuracy.</b> ${code('model.score')}`, `<b>2. Confusion matrix.</b> ${code('ConfusionMatrixDisplay')}`, `<b>3. Scores.</b> ${code('recall_score')}, ${code('precision_score')}, ${code('f1_score')}`, `<b>4. ROC and AUC.</b> ${code('RocCurveDisplay')}`, '<b>5. By hand:</b> compute recall and precision from the matrix.'].map((t) => `<li style="margin-bottom:22px;font-size:33px">${t}</li>`).join('')}</ul>`);
    },
  });

  const QUIZ = [
    ['A sick person gets the result “healthy”. What is this?', ['A false positive', 'A false negative'], [1], 'The model said negative, and it was wrong.'],
    ['99% accuracy, and 99% of the data is one class. Is the model good?', ['Yes', 'We do not know'], [1], 'A model that always says the larger class also gets 99%. Look at the recall.'],
    ['A model says “positive” to everybody. Which score is 100%?', ['Recall', 'Precision'], [0], 'It finds all the positives, but most of its alarms can be false.'],
    ['Recall 100% and precision 2%. What is F1, more or less?', ['About 51%', 'About 4%'], [1], 'The harmonic mean stays near the smaller number: 2 · 1 · 0.02 / 1.02 = 0.04.'],
    ['You move the threshold from 0.5 to 0.2. What goes up?', ['Sensitivity', 'Specificity'], [0], 'More people are called positive, so we miss fewer sick people.'],
    ['Two models have AUC 0.50 and AUC 0.05. Which one learned something?', ['AUC 0.50', 'AUC 0.05'], [1], '0.50 is a coin. 0.05 is almost always wrong, so turn its answers around.'],
  ];
  S.push({
    id: 'check-yourself', title: 'Quiz: check yourself', steps: QUIZ.length,
    notes: 'Let the room answer before you click a choice. The clicker moves to the next question. For the first question, ask also for the name of the opposite mistake.',
    draw(s) {
      const box = s.html('<div class="fill" style="position:absolute;left:60px;top:150px;width:1120px"><p class="q" style="font-size:54px;line-height:1.15;font-weight:700;letter-spacing:-.025em;min-height:190px;text-wrap:balance"></p><p class="ctl" style="position:static;gap:60px;font-size:40px"><button type="button"></button><button type="button"></button></p><p class="f" aria-live="polite" style="margin-top:44px;font-size:32px;min-height:90px;max-width:1000px"></p></div>');
      const [q, f, bs] = [box.querySelector('.q'), box.querySelector('.f'), [...box.querySelectorAll('button')]], num = s.html('<p class="count" style="position:absolute;right:60px;top:48px;color:var(--dim)"></p>');
      s.say.remove();
      bs.forEach((b, i) => b.addEventListener('click', () => { const [, , right, why] = QUIZ[s.step], ok = right.includes(i); bs.forEach((c, j) => c.setAttribute('aria-pressed', j === i)); f.innerHTML = `<b style="color:var(${ok ? '--a' : '--b'})">${right.length > 1 ? 'Both.' : ok ? 'Yes.' : 'Not quite.'}</b> `; f.append(why); }));
      s.on((n) => { q.textContent = QUIZ[n][0]; f.textContent = ''; num.textContent = `${n + 1} of ${QUIZ.length}`; bs.forEach((b, i) => { b.textContent = QUIZ[n][1][i]; b.setAttribute('aria-pressed', 'false'); }); });
    },
  });

  S.push({
    id: 'summary', title: 'Summary: what to take with you', steps: 6,
    say: ['Accuracy is not enough when the classes have different sizes, or when mistakes have different prices.', 'The confusion matrix shows what kind of mistakes the model makes.', 'Recall: how many positives did we find? Precision: can we trust a “positive”?', 'F1 joins them and stays near the smaller one. β says which one matters more.', 'The threshold changes sensitivity and specificity without new training.', 'The ROC curve shows all thresholds, and its area tells how well the classes are separated.'],
    notes: 'Let us collect what we have. We started with accuracy and saw a useless test with 99 percent. We gave names to the four results and put them in a table. From the table we took two paths. The first one is recall, precision and the F-score. The second one is sensitivity, specificity, the ROC curve and the AUC. Before you choose a metric, ask one question: which mistake is more expensive in my problem? In the next lecture we go back to models, with decision trees. Please tell me what was too fast and what was clear.',
    draw(s) {
      const X = (i) => 230 + (i % 3) * 410, Y = (i) => (i < 3 ? 215 : 440), d = (x, y, l) => `<g transform="translate(${x},${y})">${cell(l, 10)}</g>`;
      const art = [
        '<text class="xl m tb" y="26" style="font-size:84px">99%</text>',
        `<path class="s n sl" style="stroke-width:4" d="M-70,-58H70V58H-70ZM0,-58V58M-70,0H70"/>${d(-46, -29, 1)}${d(-20, -29, 1)}${d(34, -29, 1)}${d(-34, 29, 0)}${d(22, 29, 0)}${d(48, 29, 0)}`,
        '<path class="s n sl" style="stroke-width:4" d="M-70,-58H70V58H-70ZM0,-58V58M-70,0H70"/><path class="s n sa" style="stroke-width:7" d="M-70,-58H70V0H-70Z"/><path class="s n sc" style="stroke-width:7" d="M-62,-50H-6V52H-62Z"/>',
        '<path class="s n sl" style="stroke-width:5" d="M-100,10H100"/><circle class="solid-a" cx="-84" cy="10" r="12"/><circle class="solid-a" cx="84" cy="10" r="12"/><circle class="solid-c" cx="-46" cy="10" r="14"/><text class="m lg tc" x="-46" y="-22">F1</text>',
        `<path class="s n sl" style="stroke-width:4" d="M-105,44H105"/>${d(-80, 16, 0)}${d(-46, -8, 0)}${d(-14, 14, 1)}${d(46, -10, 1)}${d(82, 14, 1)}<path class="s n" style="stroke-width:7" d="M16,-60V58"/>`,
        '<path class="fa" d="M-70,-56H-20V-30H24V6H56V56H-70Z"/><path class="s n sl" style="stroke-width:4" d="M-70,-62V56H76"/><path class="s n sa" style="stroke-width:7" d="M-70,-56H-20V-30H24V6H56V56"/>',
      ];
      ['Accuracy', 'Confusion matrix', 'Recall and precision', 'F-score', 'Threshold', 'ROC and AUC'].forEach((t, i) => s.g(`${art[i]}<text class="m bold" y="108">${t}</text>`, { [i]: { x: X(i), y: Y(i) } }));
    },
  });
})();
