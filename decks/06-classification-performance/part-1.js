/* Welcome, accuracy, the four results and the confusion matrix. */
(() => {
  const S = (window.SCENES = []), { range, free, glide, choice } = Plot;
  const mini = (v, n = 1) => v.toFixed(n).replace('-', '−'), pct = (v, n = 0) => `${(v * 100).toFixed(n)}%`, col = (c, t) => `<span style="color:var(--${c})">${t}</span>`, fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const lines = (s, rows) => { const box = s.html(`<div class="fill math">${rows.map(([t, , , note]) => `<p><span>${t}</span>${note ? `<small>${note}</small>` : ''}</p>`).join('')}</div>`); s.on((n) => rows.forEach(([, from, dim = 99], i) => { box.children[i].style.opacity = n < from ? 0 : n >= dim ? .4 : 1; })); };
  /* Positive is a blue circle and negative is an orange square, in the whole lecture. */
  const cell = (l, r = 14) => (l ? `<circle class="s a" r="${r}"/>` : `<rect class="s b" x="${-r + 1}" y="${-r + 1}" width="${2 * r - 2}" height="${2 * r - 2}"/>`);
  /* The ten predictions of the original example: a prediction from 0 to 1, and the true label. */
  const TEN = [[.03, 0], [.08, 1], [.13, 0], [.175, 0], [.32, 1], [.43, 0], [.57, 1], [.7, 0], [.86, 1], [.95, 1]], JIT = [60, 118, 150, 70, 100, 60, 125, 70, 115, 60];
  const count = (pts, t) => { const r = { tp: 0, tn: 0, fp: 0, fn: 0 }; pts.forEach(([v, l]) => { r[v >= t ? (l ? 'tp' : 'fp') : l ? 'fn' : 'tn']++; }); return r; };
  /* A line from 0 to 1 with predictions above it, and a threshold that splits it. */
  const scoreLine = (s, { x = 90, y = 470, w = 1100, h = 210, pts = TEN, jit = JIT, r = 17, keys = { 0: {} }, at = { 0: {} }, ticks = [0, .5, 1], names } = {}) => {
    const X = (v) => x + v * w, zone = s.g(`<rect style="fill:var(--bf);opacity:.55" x="${x}" y="${y - h}" height="${h}"/><rect style="fill:var(--af);opacity:.55" y="${y - h}" height="${h}"/>`, at).children;
    s.g(`<path class="s n sl" d="M${x},${y}H${x + w}"/>${ticks.map((t) => `<text class="m dim" x="${X(t)}" y="${y + 40}">${t}</text>`).join('')}`, keys);
    const E = pts.map(([v, l], i) => s.g(cell(l, r), Object.fromEntries(Object.entries(keys).map(([k, o]) => [k, { x: X(v), y: y - jit[i % jit.length], ...o }])), { d: i * 50 })), cut = s.g(`<rect x="-26" y="${-h - 20}" width="52" height="${h + 40}" fill="transparent"/><path class="s n" style="stroke-width:6" d="M0,${-h - 14}V12"/>`, at);
    const L = names ? names.map((t, i) => s.g(`<text class="bold ${i ? '' : 'e'} ${i ? 'ta' : 'tb'}">${t}</text>`, at)) : [];
    let last = null; const me = { X, E, cut, y, set(t) { last = t; zone[0].setAttribute('width', t * w); zone[1].setAttribute('x', X(t)); zone[1].setAttribute('width', (1 - t) * w); for (const [e, dx] of [[cut, 0], [L[0], -22], [L[1], 22]]) if (e) { e.style.transition = 'opacity .5s'; e.style.transform = `translate(${X(t) + dx}px,${e === cut ? y : y - h - 18}px)`; }
      // At the ends, one side is empty and its name has no room.
      if (L.length) { L[0].firstElementChild.style.opacity = X(t) < 165 ? 0 : 1; L[1].firstElementChild.style.opacity = X(t) > 1115 ? 0 : 1; } } }; s.on(() => { if (last !== null) me.set(last); }); return me;
  };
  /* A 2 × 2 table without a frame. The order of the values is TP, FN, FP, TN. */
  const matrix = (s, { x = 330, y = 250, w = 250, h = 130, rows = ['positive', 'negative'], cols = ['positive', 'negative'], from = [0, 0, 0, 0], heads = 0, big = 'xl', say = true } = {}) => {
    s.g(`<path class="s n sl" d="M${x - 10},${y}H${x + 2 * w}M${x},${y - 10}V${y + 2 * h}M${x + w},${y}V${y + 2 * h}M${x},${y + h}H${x + 2 * w}"/>${rows.map((t, i) => `<text class="e bold ${i ? 'tb' : 'ta'}" x="${x - 26}" y="${y + h * (i + .5) + 10}">${t}</text>`).join('')}${cols.map((t, i) => `<text class="m bold ${i ? 'tb' : 'ta'}" x="${x + w * (i + .5)}" y="${y - 22}">${t}</text>`).join('')}${say ? `<text class="m dim" x="${x + w}" y="${y - 66}">prediction</text>` : ''}`, { [heads]: {} });
    const at = [0, 1, 2, 3].map((i) => [x + w * (i % 2 + .5), y + h * ((i >> 1) + .5)]), T = at.map(([a, b], i) => s.g(`<text class="${big} m ${i === 0 || i === 3 ? '' : 'tc'}"></text>`, { [from[i]]: { x: a, y: b + (big === 'xl' ? 30 : 14) } }).firstElementChild);
    return { at, T, set(v) { T.forEach((e, i) => { e.textContent = v[i]; }); } };
  };
  /* A crowd of many small people in one drawing. The first n are positive. */
  const crowd = (s, keys, { x = 60, y = 150, per = 50, rows = 20, d = 15, r = 5 } = {}) => { const e = s.g('<path style="fill:var(--b)"/><path style="fill:var(--a)"/>', keys), [a, b] = e.children, at = Array.from({ length: per * rows }, (_, i) => [x + (i % per) * d, y + Math.floor(i / per) * d]), sq = ([p, q]) => `M${p - r},${q - r}h${2 * r}v${2 * r}h${-2 * r}z`, ci = ([p, q]) => `M${p - r - 1},${q}a${r + 1},${r + 1} 0 1 0 ${2 * r + 2},0a${r + 1},${r + 1} 0 1 0 ${-2 * r - 2},0z`, r0 = Deck.random(7), order = at.map((_, i) => [r0(), i]).sort((p, q) => p[0] - q[0]).map((p) => p[1]); return { at, order, set(n) { const on = new Set(order.slice(0, n)); a.setAttribute('d', at.filter((_, i) => !on.has(i)).map(sq).join('')); b.setAttribute('d', at.filter((_, i) => on.has(i)).map(ci).join('')); } }; };
  window.CP = { mini, pct, col, fr, lines, cell, TEN, JIT, count, scoreLine, matrix, crowd };

  S.push({
    part: 'Welcome', intro: true, id: 'welcome', title: 'Classification Model Performance', big: true, steps: 3,
    say: ['Lecture 6', 'We have a trained classifier. Is it a good one?', 'It depends on which mistakes it makes, and how expensive they are.'],
    notes: 'In regression we measured how bad a model is with the error, and how good it is with R squared. For classification it is a little more complicated, and today we will see why. We do not train a new model in this lecture. We take the predictions of any classifier and ask how good they are.',
    draw(s) {
      const f = scoreLine(s, { y: 560, h: 315, r: 22, jit: JIT.map((j) => j * 1.7), at: { 1: {} }, ticks: [] }); f.set(.5); TEN.forEach(([v, l], i) => { if ((v >= .5 ? 1 : 0) !== l) s.g('<circle class="s n" style="stroke-width:5" r="38"/>', { 2: { x: f.X(v), y: 560 - JIT[i] * 1.7 } }, { d: i * 60 }); });
    },
  });

  /* ---- Accuracy ---- */
  S.push({
    part: 'Accuracy', icon: '<path class="s n sa" style="stroke-width:9" d="M-40,2L-26,18L0,-16"/><path class="s n sb" style="stroke-width:9" d="M14,-12L38,14M38,-12L14,14"/>', next: 'Today has seven topics', lead: 'First: the number that everybody knows.',
    id: 'what-is-accuracy', title: 'Accuracy: how many are correct?', steps: 3,
    say: ['A test set with 1000 examples. Each small square is one prediction.', '875 predictions are correct, and 125 are wrong.', 'Accuracy = correct predictions / all predictions = 87.5%.'],
    notes: 'Accuracy is the first idea that comes to mind. Count the correct predictions and divide by the number of all examples, not by the wrong ones. Here it is 875 out of 1000. The definition is simple, and it is a useful number. The question today is whether it is enough.',
    draw(s) {
      const N = Array.from({ length: 1000 }, (_, i) => [70 + (i % 40) * 18, 150 + Math.floor(i / 40) * 18]), r = Deck.random(3), bad = new Set(); while (bad.size < 125) bad.add(Math.floor(r() * 1000)); const d = (f) => N.filter((_, i) => f(i)).map(([x, y]) => `M${x - 6},${y - 6}h12v12h-12z`).join('');
      s.g(`<path style="fill:var(--line)" d="${d(() => true)}"/>`, { 0: {}, 1: { o: 0 } }); s.g(`<path style="fill:var(--a)" d="${d((i) => !bad.has(i))}"/><path class="s n sb" style="stroke-width:3" d="${N.filter((_, i) => bad.has(i)).map(([x, y]) => `M${x - 5},${y - 5}l10,10m0,-10l-10,10`).join('')}"/>`, { 1: {} });
      s.t('875 correct', 850, 270, 'lg ta', 1); s.t('125 wrong', 850, 325, 'lg tb', 1); s.t('87.5%', 850, 460, 'xl', 2);
    },
  });

  S.push({
    id: 'order-three-models', title: 'Accuracy: order three models', steps: 4,
    say: ['Two classes of the same size, and three models. Which one is the best, and which one is the worst?', '50% is like throwing a coin. This model knows nothing.', '15% is wrong almost always. So do the opposite of what it says!', 'Now it is correct 85% of the time. The coin is the worst one.'],
    notes: 'Let them answer first. Most students say 70, 50, 15. Now think of a friend who always lies. I ask if somebody is upstairs, and he says no. Then I know that she is upstairs, and I am one hundred percent correct. A model that is always wrong has learned something. The one with fifty percent has learned nothing. This works only with two classes, because then the opposite answer is one answer.',
    draw(s) {
      const R = [[.7, 'Model A'], [.5, 'Model B'], [.15, 'Model C']], W = 690, bars = R.map(([v, t], i) => { const e = s.g(`<path class="s n sl" style="stroke-width:44" d="M290,0H${290 + W}"/><path class="s n" style="stroke-width:44"/><text class="lg" x="60" y="14">${t}</text><text class="lg" x="${W + 330}" y="14"></text>`, { 0: { y: 220 + i * 120 }, 3: { y: 220 + [1, 2, 0][i] * 120 } }); return e.querySelectorAll('path, text'); });
      s.g(`<path class="s n dash" style="stroke-width:4" d="M${290 + W / 2},165V515"/>`, { 1: {} }); const cur = [.15], draw = () => R.forEach(([v], i) => { const p = i === 2 ? cur[0] : v; bars[i][1].setAttribute('d', `M290,0H${290 + W * p}`); bars[i][1].style.stroke = `var(--${i === 1 ? 'b' : i === 2 ? 'c' : 'a'})`; bars[i][3].textContent = pct(p); bars[i][0].style.opacity = .35; }); s.on((n, instant) => glide(s, cur, [n > 1 ? .85 : .15], 1600, draw, instant));
    },
  });

  S.push({
    id: 'patients-and-emails', title: 'Two examples: patients and emails', steps: 3,
    say: ['We use two datasets today.', 'Patients: 1000 people. 10 have coronavirus, and 990 are healthy.', 'Emails: 100 messages. 40 are spam, and 60 are ham. What we want to detect is called the positive class.'],
    notes: 'The word positive does not mean good. It is the class that we try to detect. For the patients, positive means that the person has the virus, like a positive test result. For the emails, positive means spam. Remember this, because all the words of today depend on it. In all the pictures, positive is a blue circle and negative is an orange square.',
    draw(s) {
      s.g(Pic.person('a'), { 0: { x: 200, y: 330, k: 2.4 }, 1: { x: 110, y: 200, k: 1.3 } }); s.g(Pic.mail(40, 28, 'b'), { 0: { x: 820, y: 330, k: 2 }, 2: { x: 790, y: 200, k: 1.2 } });
      const c = crowd(s, { 1: {} }, { x: 65, y: 280, per: 40, rows: 25, d: 11, r: 3.6 }); c.set(10); s.t('patients', 190, 212, 'lg', 1); s.t('10 sick', 375, 212, 'lg ta', 1); s.g('<path style="fill:var(--b)"/><path style="fill:var(--a)"/>', { 9: {} }); const m = crowd(s, { 2: {} }, { x: 755, y: 290, per: 10, rows: 10, d: 27, r: 8 }); m.order.length = 100; m.set(40); s.t('emails', 865, 212, 'lg', 2); s.t('40 spam', 1025, 212, 'lg ta', 2);
      s.t('990 healthy', 520, 420, 'bold tb', 1); s.t('60 ham', 1050, 420, 'bold tb', 2);
    },
  });

  S.push({
    id: 'the-fast-test', title: 'Accuracy: a new test with 99%!', steps: 4,
    say: ['“My coronavirus test needs 10 seconds, no examination, and its accuracy is 99%!” Do you like it?', 'Here is how it works. It tells everybody: you are healthy.', '990 people really are healthy. So the accuracy is 990 / 1000 = 99%.', 'But the 10 sick people go home. The test did not find one of them.'],
    notes: 'Ask the students if this is good news. The honest answer is that we do not know yet. The number alone does not tell us. Then show how the test works. It is one line of code that returns healthy. It is correct 99 percent of the time, and it is useless. There is a well-known joke about this. A person is happy about 99 percent accuracy, and then sees that 99 percent of the data belongs to one class.',
    draw(s) {
      const c = crowd(s, { 0: {} }, { x: 70, y: 160, per: 40, rows: 25, d: 16, r: 5 }); c.set(10); s.t('99%', 800, 270, 'xl', 0); s.t('accuracy', 800, 325, 'lg', 0); s.t('everybody is healthy', 800, 400, 'bold tb', 1); s.t('990 correct', 800, 445, 'bold', 2); s.t('10 sick people missed', 800, 490, 'bold ta', 3);
      c.order.slice(0, 10).forEach((i, k) => s.g('<circle class="s n" style="stroke-width:4" r="17"/>', { 3: { x: c.at[i][0], y: c.at[i][1] } }, { d: k * 70 }));
    },
  });

  S.push({
    id: 'two-problems', title: 'Accuracy: two problems', steps: 4,
    say: ['First problem: the classes do not have the same size. The large class hides the small one.', 'Second problem: accuracy counts all mistakes as equal.', 'But some mistakes are much more expensive than others.', 'Change the number of sick people. The model still says “healthy” to everybody.'],
    notes: 'When the data is unbalanced, a model can get a high accuracy by repeating the larger class. The second problem is about the meaning. If I tell a sick person that they are healthy, they go home and infect other people. If I tell a healthy person that they are sick, they do another test. Accuracy counts one mistake in both cases. To solve these problems we go step by step, first with names for the mistakes.',
    draw(s) {
      const c = crowd(s, { 0: {}, 1: { o: 0 }, 3: { o: 1 } }, { x: 70, y: 150, per: 40, rows: 25, d: 16, r: 5 }), v = s.g('<text class="xl"></text>', { 0: { x: 800, y: 260 }, 1: { o: 0 }, 3: { o: 1 } }).firstElementChild; s.g('<text class="bold">accuracy</text><text class="lg tb" y="80">0 sick people found</text>', { 0: { x: 800, y: 305 }, 1: { o: 0 }, 3: { o: 1 } });
      s.g(Pic.person('a'), { 1: { x: 170, y: 250, k: 1.8 }, 3: { o: 0 } }); s.t('sick, but “healthy”', 280, 235, 'lg', 1, 3); s.t('goes home and infects others', 280, 285, 'bold tb', 2, 3); s.g(Pic.person('b'), { 1: { x: 170, y: 440, k: 1.8 }, 3: { o: 0 } }); s.t('healthy, but “sick”', 280, 425, 'lg', 1, 3); s.t('takes one more test', 280, 475, 'bold', 2, 3); s.t('1 mistake', 1000, 260, 'lg', 1, 3); s.t('1 mistake', 1000, 450, 'lg', 1, 3);
      const ctl = s.html(`<p class="ctl" style="left:800px;top:450px">${range('n', 'Sick', 10, 500, 10, 10, 280)}</p>`), input = ctl.querySelector('input'); free(input); const go = () => { c.set(+input.value); v.textContent = pct(1 - input.value / 1000); }; input.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; input.value = 10; go(); });
    },
  });

  /* ---- The four results ---- */
  S.push({
    part: 'Four results', icon: '<circle class="s a" cx="-20" cy="-18" r="13"/><rect class="s b" x="8" y="-30" width="24" height="24"/><rect class="s b" x="-32" y="8" width="24" height="24"/><circle class="s a" cx="20" cy="20" r="13"/>', lead: 'Not all mistakes are equal. So first, give every kind of result a name.',
    id: 'read-the-names', title: 'False positive: how to read the name', steps: 4,
    say: ['Every prediction gets a name with two words.', 'The second word is what the model said: positive or negative.', 'The first word tells if the model was right: true or false.', 'So a false positive is a healthy person that the model called sick. The model said positive, and it was wrong.'],
    notes: 'Students mix these names up all the time, so give them one rule. Read the name from the end. Positive or negative is my prediction, not the real condition. True or false says if my prediction was correct. So a false negative: I said negative, and I was wrong. The person is sick, and I said healthy. A true positive: I said positive, and I was right.',
    draw(s) {
      s.t('false', 420, 270, 'xl m', 0); s.t('positive', 800, 270, 'xl m', 0); s.g('<path class="s n sc" style="stroke-width:6" d="M-170,0H170"/><text class="lg m tc" y="60">what the model said</text>', { 1: { x: 800, y: 300 } }); s.g('<path class="s n" style="stroke-width:6" d="M-110,0H110"/><text class="lg m" y="60">was it right?</text>', { 2: { x: 420, y: 300 } });
      s.g(Pic.person('b'), { 3: { x: 420, y: 490, k: 1.8 } }); s.t('healthy', 540, 500, 'lg tb', 3); s.t('“sick!”', 800, 500, 'lg ta m', 3);
    },
  });

  S.push({
    id: 'count-the-results', title: 'Score line: count the four results', steps: 6,
    say: ['Ten people. Each one has a prediction from 0 to 1. Blue circles are really sick, and orange squares are healthy.', 'The threshold is 0.5. On the right the model says “sick”, and on the left it says “healthy”.', 'True positives: sick people on the right. There are 3.', 'True negatives: healthy people on the left. There are 4.', 'False positive: a healthy person on the right. There is 1.', 'False negatives: sick people on the left. There are 2.'],
    notes: 'This picture is important, because we use it until the end of the lecture. It is not the data. It is the output of the model. Every point went into the model and came out with a number between zero and one. In a perfect model, all the orange squares are on the left and all the blue circles are on the right. After counting, ask the students for the same four names in the spam example. A false positive there is a good email in the spam folder.',
    draw(s) {
      const f = scoreLine(s, { y: 420, h: 220, at: { 1: {} }, names: ['“healthy”', '“sick”'] }); f.set(.5); const G = { tp: 2, tn: 3, fp: 4, fn: 5 }; TEN.forEach(([v, l], i) => { const k = v >= .5 ? (l ? 'tp' : 'fp') : l ? 'fn' : 'tn', n = G[k]; s.g(`<circle class="s n ${l === (v >= .5 ? 1 : 0) ? '' : 'sc'}" style="stroke-width:5" r="29"/>`, { [n]: { x: f.X(v), y: 420 - JIT[i] }, ...(n < 5 ? { [n + 1]: { o: 0 } } : {}) }, { d: i * 40 }); });
      [['true positives', 3, 2, 640, ''], ['true negatives', 4, 3, 90, ''], ['false positive', 1, 4, 930, 'tc'], ['false negatives', 2, 5, 360, 'tc']].forEach(([t, v, n, x, c]) => s.g(`<text class="xl ${c}" style="font-size:64px">${v}</text><text class="bold ${c}" y="38">${t}</text>`, { [n]: { x, y: 545 } }));
    },
  });

  S.push({
    id: 'which-mistake-is-worse', title: 'Worst mistake: patients and emails', steps: 4,
    say: ['Which mistake is worse for the patients, and which one for the emails?', 'Patients: a false negative. A sick person goes home without treatment and infects others.', 'Emails: a false positive. An important message disappears in the spam folder.', 'So the answer depends on the problem, not on the model.'],
    notes: 'Let them discuss it for a minute. In the coronavirus model we are most afraid of the false negatives. A false positive is not nice, but the person only takes another test. In the spam model it is the opposite. If one spam message arrives in the inbox, I delete it. But if a real message goes to the spam folder, I may lose important information. No algorithm can decide this for us. We decide it, and then we choose the metric.',
    draw(s) {
      s.g(Pic.person('a'), { 0: { x: 250, y: 280, k: 2.4 } }); s.t('patients', 250, 415, 'lg m', 0); s.g(Pic.mail(40, 28, 'b'), { 0: { x: 880, y: 290, k: 2.4 } }); s.t('emails', 880, 415, 'lg m', 0); s.t('false negative', 250, 480, 'lg m tc', 1); s.t('sick, sent home', 250, 525, 'm bold', 1); s.t('false positive', 880, 480, 'lg m tc', 2); s.t('ham, sent to spam', 880, 525, 'm bold', 2);
    },
  });

  /* ---- The confusion matrix ---- */
  S.push({
    part: 'Matrix', icon: '<path class="s n sl" style="stroke-width:4" d="M-36,-36H36V36H-36ZM0,-36V36M-36,0H36"/><circle class="solid-a" cx="-18" cy="-18" r="9"/><rect class="solid-b" x="10" y="10" width="17" height="17"/>', lead: 'Four numbers. We need one good place to keep them.',
    id: 'confusion-matrix', title: 'Confusion matrix: four results in a table', steps: 4,
    say: ['The rows are the truth: positive or negative.', 'The columns are the prediction. The table shows how much the model confuses the classes.', 'Put every point in its cell.', 'Correct predictions are on the diagonal. All the mistakes are outside it.'],
    notes: 'The name tells us what it does. It shows how much the model is confused between the two classes. The rows are the labels and the columns are the predictions. The first cell has a positive label and a positive prediction, so these are the true positives. Go through the other cells with the students. Be careful with other books and tools. Some put the predictions in the rows, and scikit-learn puts the negative class first, so its first cell holds the true negatives.',
    draw(s) {
      const x = 330, y = 255, w = 330, h = 145; s.g(`<path class="s n sl" d="M${x - 10},${y}H${x + 2 * w}M${x},${y + h}H${x + 2 * w}"/><text class="e lg ta" x="${x - 30}" y="${y + 88}">sick</text><text class="e lg tb" x="${x - 30}" y="${y + h + 88}">healthy</text>`); s.g(`<path class="s n sl" d="M${x},${y - 10}V${y + 2 * h}M${x + w},${y}V${y + 2 * h}"/><text class="m lg ta" x="${x + w / 2}" y="${y - 24}">“sick”</text><text class="m lg tb" x="${x + 1.5 * w}" y="${y - 24}">“healthy”</text>`, { 1: {} });
      const n = [0, 0, 0, 0]; TEN.forEach(([v, l], i) => { const c = (l ? 0 : 2) + (v >= .5 ? 0 : 1), k = n[c]++; s.g(cell(l, 17), { 0: { x: 1035 + (i % 4) * 55, y: 300 + Math.floor(i / 4) * 62 }, 2: { x: x + (c % 2) * w + 40 + (k % 2) * 44, y: y + (c >> 1) * h + 48 + (k >> 1) * 48 } }, { d: i * 90 }); });
      ['true positives', 'false negatives', 'false positives', 'true negatives'].forEach((t, i) => { const cx = x + (i % 2) * w, cy = y + (i >> 1) * h; s.t([3, 2, 1, 4][i], cx + w - 40, cy + 80, `e xl ${i % 3 ? 'tc' : ''}`, 2); s.t(t, cx + w - 26, cy + 118, `e sm ${i % 3 ? 'tc' : ''}`, 1); });
      s.g(`<path class="s n" style="stroke-width:6" d="M${x + 14},${y + 12}H${x + w - 14}V${y + h - 10}H${x + 14}ZM${x + w + 14},${y + h + 12}H${x + 2 * w - 14}V${y + 2 * h - 6}H${x + w + 14}Z"/>`, { 3: {} });
    },
  });

  S.push({
    id: 'read-two-matrices', title: 'Confusion matrix: read two models', steps: 4,
    say: ['The fast test for coronavirus: it tells everybody that they are healthy. Fill in the table.', 'Nobody is called sick, so the first column is 0. The 10 sick people are all false negatives.', 'A spam model on 100 emails: it catches 30 spam messages and misses 10.', 'It also puts 5 good emails in the spam folder. Its accuracy is (30 + 55) / 100 = 85%.'],
    notes: 'Do the first table together. How many true positives? Zero, because the model never says sick. How many false positives? Also zero, for the same reason. False negatives, ten. True negatives, 990. The accuracy was 99 percent, but the table shows the problem immediately. The second table is the spam model, and we use its numbers in the next slides.',
    draw(s) {
      const a = matrix(s, { x: 200, y: 280, w: 185, h: 115, rows: ['sick', 'healthy'], cols: ['“sick”', '“healthy”'], from: [1, 1, 1, 1], big: 'lg', say: false }); a.set([0, 10, 0, 990]); s.t('patients', 385, 195, 'lg m'); const b = matrix(s, { x: 780, y: 280, w: 185, h: 115, rows: ['spam', 'ham'], cols: ['“spam”', '“ham”'], from: [2, 2, 3, 3], heads: 2, big: 'lg', say: false }); b.set([30, 10, 5, 55]); s.t('emails', 965, 195, 'lg m', 2); s.t('accuracy 99%', 385, 570, 'bold m', 1); s.t('accuracy 85%', 965, 570, 'bold m', 3);
    },
  });

  S.push({
    id: 'more-than-two-classes', title: 'Confusion matrix: more than two classes', steps: 3,
    say: ['With three classes, the table has three rows and three columns.', 'The diagonal still holds the correct predictions.', 'And now it shows which classes the model confuses. Here: cats and dogs.'],
    notes: 'The number of rows and columns is always the number of classes. This is the best use of the confusion matrix in practice. Accuracy says that something is wrong, and the matrix says where. Here the model often takes a cat for a dog and a dog for a cat, but it has almost no problem with birds. So we know what kind of new data we need. The numbers are invented for this slide.',
    draw(s) {
      const N = ['cat', 'dog', 'bird'], V = [[38, 11, 1], [9, 40, 1], [1, 0, 49]], X = (j) => 480 + j * 190, Y = (i) => 285 + i * 105; N.forEach((t, i) => { s.t(t, 330, Y(i) + 12, 'lg e'); s.t(`“${t}”`, X(i), 195, 'lg m'); }); s.g('<path class="s n sl" d="M370,222H950M370,222V550"/>');
      V.forEach((r, i) => r.forEach((v, j) => { s.g(`<circle class="${i === j ? 'fa' : 'fc'}" r="${v < 5 ? 0 : Math.max(32, Math.sqrt(v) * 6.6)}" cy="-12"/>`, { [i === j ? 1 : 2]: { x: X(j), y: Y(i) + 12 } }); s.t(v, X(j), Y(i) + 12, 'lg m'); }));
    },
  });
})();
