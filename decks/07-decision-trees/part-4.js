/* Regression trees, then the review. */
(() => {
  const S = window.SCENES, { cell } = DT, { range, free, glide } = Plot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* Age, and how many days a week the person uses YouTube. */
  const AGE = [10, 20, 30, 40, 50, 60, 70, 80], DAYS = [7, 5, 6, 0, 1, 0, 4, 3], X1 = AGE.map((a) => [a]), PTS = AGE.map((a, i) => [a, DAYS[i]]);
  const BOX = { xs: [0, 90], ys: [0, 8], xt: AGE, yt: [2, 4, 6, 8], xl: 'age', yl: 'days a week' }, dots = (s, g, r = 13) => PTS.forEach(([x, y], i) => s.g(`<circle class="s a" r="${r}"/>`, { 0: { x: g.X(x), y: g.Y(y) } }, { d: i * 50 }));
  /* The prediction of every group as a flat line, and the errors as dotted lines. */
  const steps = (s, g, cls = 'sb') => { const gap = s.g('<path class="s n sc" style="stroke-width:4;stroke-dasharray:2 8"/>').firstElementChild, line = s.g(`<path class="s n ${cls}" style="stroke-width:7"/>`).firstElementChild; return { gap, line, set(cuts, pts = PTS, x0 = 0, x1 = 90) { const at = [x0, ...cuts, x1], m = at.slice(1).map((b, i) => { const q = pts.filter(([x]) => x > at[i] && x <= b).map((p) => p[1]); return q.length ? Tree.mean(q) : 0; }), of = (x) => m[at.slice(1).findIndex((b) => x <= b)]; line.setAttribute('d', m.map((v, i) => `M${g.X(at[i])},${g.Y(v)}H${g.X(at[i + 1])}`).join('')); gap.setAttribute('d', pts.map(([x, y]) => `M${g.X(x)},${g.Y(y)}V${g.Y(of(x))}`).join('')); return m; } }; };

  S.push({
    part: 'Regression', icon: '<path class="s n sl" style="stroke-width:4" d="M-38,-36V36H40"/><path class="s n sb" style="stroke-width:7" d="M-32,-20H-12M-8,22H12M16,0H36"/><circle class="solid-a" cx="-22" cy="-30" r="6"/><circle class="solid-a" cx="2" cy="13" r="6"/><circle class="solid-a" cx="26" cy="9" r="6"/>', lead: 'The label can also be a number. Only two things change.',
    id: 'predict-the-average', title: 'Regression tree: predict the average', steps: 4,
    say: ['Eight people: their age, and how many days a week they use YouTube.', 'A leaf cannot vote for a number. So it predicts the average, here 3.25.', 'We measure how bad it is with the total squared error, TSE.', 'Square each distance to the average and add them all: 51.5.'],
    notes: 'The algorithm is the same: try all the questions and take the best one. Only two things change. In classification a leaf predicts the majority class, and in regression it predicts the average. In classification we measure the impurity, and in regression we measure the total squared error. It is the sum of the label minus the prediction, squared. You know this error from linear regression.',
    draw(s) {
      const g = Plot.axes(s, { x: 110, y: 130, w: 740, h: 430, ...BOX }), f = steps(s, g); f.set([]); f.line.style.transition = f.gap.style.transition = 'opacity .5s'; dots(s, g); s.on((n) => { f.line.style.opacity = n ? 1 : 0; f.gap.style.opacity = n > 1 ? 1 : 0; }); s.t('average 3.25', 910, g.Y(3.25) + 14, 'lg tb', 1); s.t('TSE', 910, 235, 'lg tc', 2); s.t('= 51.5', 1010, 235, 'lg tc', 3);
    },
  });

  S.push({
    id: 'try-every-cut', title: 'Regression tree: try every cut', steps: 4,
    say: ['Try “age ≤ 25”. The two averages are 6 and 2.33.', 'The errors are 2 + 29.33 = 31.33. The gain is 51.5 − 31.33 = 20.17.', 'The best cut is at 35. Its gain is 36.3, the largest one.', 'Drag the cut and look for the largest gain.'],
    notes: 'First ask the students which questions are possible. The ages are 10, 20, 30, and so on, so the cuts are at 15, 25, 35 until 75. That makes seven questions. Take 25 as an example. The two people on the left have 7 and 5, so the average is 6, and the error is one plus one. On the right the average is 2.33. We add the two errors and compare the result with the error before the split. In regression we add the errors, so no weights are needed.',
    draw(s) {
      const g = Plot.axes(s, { x: 110, y: 130, w: 700, h: 430, ...BOX }), f = steps(s, g); dots(s, g); const cut = s.g('<rect x="-30" y="-440" width="60" height="450" fill="transparent"/><path class="s n" style="stroke-width:6" d="M0,-430V0"/>'), T = [['bold', 215], ['lg tc', 285], ['bold', 385], ['lg ta', 455]].map(([c, y], i) => s.g(`<text class="${c}"></text>`, { [i === 0 ? 0 : 1]: { x: 870, y } }).firstElementChild), cur = [25];
      const place = () => { const t = cur[0], m = f.set([t]), l = DAYS.filter((_, i) => AGE[i] <= t), r = DAYS.filter((_, i) => AGE[i] > t), a = Tree.error(l), b = Tree.error(r), n = (v) => +v.toFixed(2); cut.style.transition = 'none'; cut.style.transform = `translate(${g.X(t)}px,560px)`; T[0].textContent = `averages ${n(m[0])} and ${n(m[1])}`; T[1].textContent = `TSE ${n(a + b)}`; T[2].textContent = `${n(a)} + ${n(b)}`; T[3].textContent = `gain ${n(51.5 - a - b)}`; T[2].parentNode.style.transform = 'translate(870px,335px)'; };
      s.drag(cut, (x) => { if (s.step < 3) return; cur[0] = clamp((x - 110) / 700 * 90, 11, 79); place(); }); s.on((n, instant) => { cut.classList.toggle('grab', n === 3); glide(s, cur, [n < 2 ? 25 : 35], 1300, place, instant); });
    },
  });

  S.push({
    id: 'three-averages', title: 'Regression tree: three groups, three averages', steps: 4,
    say: ['After the cut at 35, the left side is good. The right side still has a large error.', 'So ask again on the right side: “age ≤ 65”.', 'Now the tree has three leaves: 6, 0.33 and 3.5.', 'A person of 53: not under 35, but under 65. The prediction is 0.33 days.'],
    notes: 'The right side has the values 0, 1, 0, 4 and 3, so one average is not good for all of them. The best cut there is at 65. We stop here, because the next gains are very small. If you train with a depth of two in scikit-learn, you get one more split on the left side, because no limit for the gain is set. Go through the example of the person who is 53 with the students.',
    draw(s) {
      const g = Plot.axes(s, { x: 90, y: 130, w: 600, h: 430, ...BOX, xt: [10, 30, 50, 70] }), f = steps(s, g); dots(s, g, 12); f.gap.style.opacity = 0; s.on((n) => f.set(n ? [35, 65] : [35])); s.pen(`M${g.X(35)},560V130`, 0, 'dash sl'); s.g(`<path class="s n sl dash" d="M${g.X(65)},560V130"/>`, { 1: {} });
      Tree.draw(s, { a: { x: 940, y: 190, t: 'age ≤ 35?', kids: ['b', 'c'] }, b: { x: 790, y: 360, t: '6', c: 'tb' }, c: { x: 1070, y: 360, t: 'age ≤ 65?', kids: ['d', 'e'], at: 1 }, d: { x: 950, y: 530, t: '0.33', c: 'tb', at: 2 }, e: { x: 1180, y: 530, t: '3.5', c: 'tb', at: 2 } }); s.g('<path class="s c" style="stroke-width:5" d="M0,-22L20,0L0,22L-20,0Z"/>', { 3: { x: g.X(53), y: g.Y(.33) } }); s.t('53', g.X(53), g.Y(.33) - 98, 'bold m tc', 3); s.g('<circle class="s n sc" style="stroke-width:6" r="60"/>', { 3: { x: 950, y: 530 } });
    },
  });

  const WAVE = (() => { const r = Deck.random(5); return Array.from({ length: 70 }, () => { const x = r() * 8; return [x, 5 + 2.6 * Math.sin(x * 1.05) + .75 * Deck.normal(r)]; }).sort((a, b) => a[0] - b[0]); })();
  S.push({
    id: 'a-stair', title: 'Regression tree: a stair, not a curve', steps: 4,
    say: ['More data. With one question, the model has two flat steps.', 'With three levels, the stair follows the shape.', 'With no limit, there is a step for almost every point. This is overfitting.', 'Choose the depth. Look also at the right side, where there is no data.'],
    notes: 'A regression tree always makes flat steps, because each leaf gives one number. The depth works the same as in classification. A small depth is too simple, and a large depth follows the noise. Look at the right side of the picture. After the last point, the tree gives the same number forever. A tree cannot continue a trend outside the training data, but a line can. The data here is simulated.',
    draw(s) {
      const g = Plot.axes(s, { x: 90, y: 130, w: 780, h: 440, xs: [0, 11], ys: [0, 10.5], xt: [2, 4, 6, 8, 10], yt: [5, 10] }); s.g(`<path class="s n sl dash" d="M${g.X(8)},570V150"/>`); s.t('no data', g.X(9.5), 200, 'sm m dim'); WAVE.forEach(([x, y]) => s.g('<circle class="s a" r="8"/>', { 0: { x: g.X(x), y: g.Y(y) } })); const line = s.g('<path class="s n sb" style="stroke-width:7;stroke-linejoin:miter"/>').firstElementChild, T = ['lg', 'lg tb'].map((c, i) => s.g(`<text class="${c}"></text>`, { 0: { x: 930, y: 270 + i * 75 } }).firstElementChild), ctl = s.html(`<p class="ctl" style="left:930px;top:430px">${range('d', 'Depth', 1, 12, 3, 1, 190)}</p>`), d = ctl.querySelector('input'); free(d);
      const go = () => { const t = Tree.grow(WAVE.map((p) => [p[0]]), WAVE.map((p) => p[1]), { depth: +d.value, kind: 'error' }), B = Tree.boxes(t, [[0, 11]]).sort((a, b) => a.b[0][0] - b.b[0][0]); line.setAttribute('d', B.map(({ b: [[a, c]], value }, i) => `${i ? 'V' : `M${g.X(a)},`}${g.Y(value).toFixed(1)}H${g.X(c).toFixed(1)}`).join('')); T[0].textContent = `depth ${d.value}`; T[1].textContent = `${B.length} leaves`; }; d.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; d.value = [1, 3, 12, 3][n]; go(); });
    },
  });

  /* ---- Review ---- */
  S.push({
    part: 'Review', lead: 'That was the last new idea. Let us practise, then see what stays with us.', icon: '<path class="s n sa" style="stroke-width:10" d="M-26,0L-8,20L28,-22"/>',
    id: 'practice-notebook', title: 'Practice: train the trees of today', steps: 1,
    notes: 'Open the notebook. It uses the same data as the lecture. First train a tree with the encoded features and draw it. Then train it with the age as a number and compare the first question with ours. Predict the three people. After that train the regression tree with a depth of two. You will see four leaves and not three, because the left side is split too. At the end calculate the Gini gain of the first split by hand and compare it with 0.389.',
    draw(s) {
      s.say.remove(); const code = (t) => `<span style="font-family:Consolas,monospace;font-weight:700;color:var(--a)">${t}</span>`;
      s.html(`<ul class="fill" style="position:absolute;left:60px;right:60px;top:135px"><li style="margin-bottom:34px"><a href="https://colab.research.google.com/github/s7s/machine_learning_1/blob/master/decision_trees/decision_trees.ipynb" target="_blank" rel="noopener" style="font-size:44px;font-weight:700;letter-spacing:-.02em">Open the notebook in Colab</a></li>${[`<b>1. One-hot features.</b> ${code('DecisionTreeClassifier')}`, '<b>2. Age as a number.</b> What is the first question now?', `<b>3. Three new people.</b> ${code('predict')}`, `<b>4. Regression.</b> ${code('DecisionTreeRegressor')}, two levels`, '<b>5. By hand:</b> the Gini gain of the first question.'].map((t) => `<li style="margin-bottom:22px;font-size:33px">${t}</li>`).join('')}</ul>`);
    },
  });

  const QUIZ = [
    ['Which group has a Gini impurity of 0?', ['Four circles', 'Two circles and two squares'], [0], 'All the balls are the same, so two picks are never different.'],
    ['After a split, one side has 90 points and the other has 10. Which average do we use?', ['The normal average', 'The weighted average'], [1], 'The side with 90 points must count nine times more.'],
    ['The ages 20 and 30 are neighbours in the data. Where is the cut?', ['At 25', 'At 30'], [0], 'We cut between two points, in the middle.'],
    ['Training accuracy 100%, validation accuracy 70%. What do you try?', ['A smaller depth', 'A larger depth'], [0], 'The tree learned the noise. Fewer levels or larger leaves can help.'],
    ['What does a leaf of a regression tree predict?', ['The majority', 'The average'], [1], 'The label is a number, so the leaf gives the average of its points.'],
    ['Do I need to scale the features before I train a tree?', ['Yes', 'No'], [1], 'Only the order of the values is important, and scaling does not change it.'],
  ];
  S.push({
    id: 'check-yourself', title: 'Quiz: check yourself', steps: QUIZ.length,
    notes: 'Let the room answer before you click a choice. The clicker moves to the next question. For the first question, ask also for the impurity of the other group. It is 0.5.',
    draw(s) {
      const box = s.html('<div class="fill" style="position:absolute;left:60px;top:150px;width:1120px"><p class="q" style="font-size:54px;line-height:1.15;font-weight:700;letter-spacing:-.025em;min-height:190px;text-wrap:balance"></p><p class="ctl" style="position:static;gap:60px;font-size:40px"><button type="button"></button><button type="button"></button></p><p class="f" aria-live="polite" style="margin-top:44px;font-size:32px;min-height:90px;max-width:1000px"></p></div>');
      const [q, f, bs] = [box.querySelector('.q'), box.querySelector('.f'), [...box.querySelectorAll('button')]], num = s.html('<p class="count" style="position:absolute;right:60px;top:48px;color:var(--dim)"></p>');
      s.say.remove();
      bs.forEach((b, i) => b.addEventListener('click', () => { const [, , right, why] = QUIZ[s.step], ok = right.includes(i); bs.forEach((c, j) => c.setAttribute('aria-pressed', j === i)); f.innerHTML = `<b style="color:var(${ok ? '--a' : '--b'})">${ok ? 'Yes.' : 'Not quite.'}</b> `; f.append(why); }));
      s.on((n) => { q.textContent = QUIZ[n][0]; f.textContent = ''; num.textContent = `${n + 1} of ${QUIZ.length}`; bs.forEach((b, i) => { b.textContent = QUIZ[n][1][i]; b.setAttribute('aria-pressed', 'false'); }); });
    },
  });

  S.push({
    id: 'summary', title: 'Summary: what to take with you', steps: 6,
    say: ['A tree asks the best question, splits the data, and repeats on each side.', 'Gini impurity: the chance that two picks are different. We want the largest gain.', 'Entropy measures the same thing in another way, and it nearly always agrees.', 'Categories become yes or no questions, and numbers are cut between two neighbours.', 'Without a limit a tree learns the noise. Use the depth, the leaf size or the gain.', 'For regression, a leaf predicts the average, and we reduce the squared error.'],
    notes: 'Let us collect what we have. A tree is easy to explain, it is very fast when it predicts, it needs no scaling, and it can make nonlinear boundaries. Its weakness is overfitting. Training can also be slow with a lot of data, because every node tries every question. Soon we put many trees together to solve the first problem. In the next lecture we see a model that does not train at all, k-nearest neighbors. Please tell me what was too fast and what was clear.',
    draw(s) {
      const X = (i) => 230 + (i % 3) * 410, Y = (i) => (i < 3 ? 215 : 440), d = (x, y, l, r = 11) => `<g transform="translate(${x},${y})">${cell(l, r)}</g>`;
      const art = [
        `<path class="s n sl" style="stroke-width:5" d="M-8,-36L-50,30M8,-36L50,30"/><circle class="solid-a" cy="-44" r="16"/>${d(-68, 44, 1)}${d(-40, 44, 1)}${d(40, 44, 0)}${d(68, 44, 0)}`,
        `<path class="s n sl" style="stroke-width:5" d="M-62,-22Q-68,58 0,58Q68,58 62,-22M-32,-22Q-32,-62 0,-62Q32,-62 32,-22"/>${d(-22, 2, 1)}${d(20, 0, 0)}${d(-18, 34, 0)}${d(22, 34, 1)}`,
        '<path class="s n sl" style="stroke-width:4" d="M-80,54H80"/><path class="s n sa" style="stroke-width:7" d="M-74,52Q0,-38 74,52"/><path class="s n sc" style="stroke-width:7" d="M-74,52C-54,-92 54,-92 74,52"/>',
        `<path class="s n sl" style="stroke-width:5" d="M-105,14H105"/>${d(-84, 14, 1)}${d(-48, 14, 1)}${d(-20, 14, 1)}${d(40, 14, 0)}${d(80, 14, 0)}<path class="s n sc" style="stroke-width:7" d="M10,-42V56"/>`,
        '<path class="s n sl" style="stroke-width:5" d="M0,-52L-46,-10M0,-52L46,-10M-46,-10L-72,30M-46,-10L-20,30M46,-10L20,30M46,-10L72,30"/><path class="s n sb" style="stroke-width:7" d="M-96,54H96"/><circle class="solid-a" cy="-52" r="12"/><circle class="solid-a" cx="-46" cy="-10" r="12"/><circle class="solid-a" cx="46" cy="-10" r="12"/>',
        `<path class="s n sl" style="stroke-width:4" d="M-90,-58V58H96"/><path class="s n sb" style="stroke-width:7" d="M-80,-32H-32M-26,42H30M36,4H88"/>${d(-68, -46, 1, 8)}${d(-44, -18, 1, 8)}${d(-10, 28, 1, 8)}${d(50, -10, 1, 8)}${d(76, 18, 1, 8)}`,
      ];
      ['Questions', 'Gini impurity', 'Entropy', 'Features', 'Stopping', 'Regression'].forEach((t, i) => s.g(`${art[i]}<text class="m bold" y="108">${t}</text>`, { [i]: { x: X(i), y: Y(i) } }));
    },
  });
})();
