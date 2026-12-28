/* Welcome, the idea of a group of models, and voting. */
(() => {
  const S = (window.SCENES = []), { choice, range, free } = Plot;
  const col = (c, t) => `<span style="color:var(--${c})">${t}</span>`;
  /* Class 1 is a blue circle, class 0 is an orange square. */
  const cell = (l, r = 14) => (l ? `<circle class="s a" r="${r}"/>` : `<rect class="s b" x="${-r + 1}" y="${-r + 1}" width="${2 * r - 2}" height="${2 * r - 2}"/>`);
  const at = (x, y, m, k = 1) => `<g transform="translate(${x},${y}) scale(${k})">${m}</g>`;
  const lines = (s, rows, style = '', from = 1) => { const box = s.html(`<div class="fill both math" style="${style}">${rows.map((t) => `<p><span>${t}</span></p>`).join('')}</div>`); s.on((n) => rows.forEach((_, i) => { box.children[i].style.opacity = n >= from + i ? 1 : 0; })); };
  const word = (s, x, y, cls, k = { 0: {} }) => s.g(`<text class="${cls}"></text>`, Object.fromEntries(Object.entries(k).map(([n, v], i) => [n, i ? v : { x, y, ...v }]))).firstElementChild;
  /* Small pictures of four models. */
  const MODEL = {
    line: '<path class="s n sl" style="stroke-width:4" d="M-40,-36V36H42"/><path class="s n sa" style="stroke-width:7" d="M-32,28L36,-28"/>',
    svm: '<path class="s n sl" style="stroke-width:4" d="M-40,-36V36H42"/><path class="s n sc" style="stroke-width:7" d="M-24,30L26,-32"/><path class="s n sc dash" style="stroke-width:3" d="M-38,14L8,-38M-4,34L42,-20"/>',
    tree: `<path class="s n sl" style="stroke-width:5" d="M-4,-24L-28,18M4,-24L28,18"/><circle class="ink" cy="-30" r="9"/>${at(-30, 26, cell(1, 12))}${at(30, 26, cell(0, 12))}`,
    knn: `<circle class="s n sc" style="stroke-width:4" r="36"/><path class="s c" d="M0,-12L11,0L0,12L-11,0Z"/>${at(-20, -16, cell(1, 8))}${at(20, -12, cell(1, 8))}${at(2, 24, cell(0, 8))}`,
  };
  window.EN = { col, cell, at, lines, word, MODEL };

  S.push({
    part: 'Welcome', intro: true, id: 'welcome', title: 'Ensemble Learning', big: true, steps: 3,
    say: ['Lecture 9', 'Five simple models answer the same question. Two of them are wrong.', 'We take the vote, and the group is right. This is ensemble learning.'],
    notes: 'The idea is simple. You have several models from this course, and you let them work together. In the whole course we looked for one good model. Today we take many models, sometimes very weak ones, and combine them. This is what people use for tables of data today, and it often wins the competitions.',
    draw(s) {
      [1, 0, 1, 1, 0].forEach((l, i) => { const x = 240 + i * 200; s.g(Pic.robot, { 0: { x, y: 270, k: 1.25 } }, { d: i * 80 }); s.g(cell(l, 26), { 1: { x, y: 395 }, 2: { x: 640, y: 520, o: l ? 1 : 0 } }, { d: i * 60 }); });
      s.g(cell(1, 54), { 2: { x: 640, y: 520 } }, { d: 300 });
    },
  });

  /* ---- The idea ---- */
  S.push({
    part: 'Idea', icon: `${at(-26, -8, Pic.person('a'), .55)}${at(26, -8, Pic.person('b'), .55)}${at(0, 14, Pic.person('c'), .7)}`, next: 'Today has seven topics', lead: 'First: why is a group better than one person?',
    id: 'ask-a-room', title: 'Ensemble learning: ask a room, not a person', steps: 3,
    say: ['You are on a quiz show, and you can call a friend. But one friend can be wrong.', 'So before the show, you put many friends in one room.', 'They vote, and you get one answer. It is usually better than one opinion.'],
    notes: 'Imagine that you are on Who Wants to Be a Millionaire, and you want to use the phone call in the best way. You can call only one number. So before the show you put a group of people in a room. When you call, they discuss the question, vote, and give you one answer. This is an ensemble. The question now is who you put in the room.',
    draw(s) {
      s.g(Pic.person('c'), { 0: { x: 220, y: 330, k: 2 } }); s.t('you', 220, 460, 'lg m tc'); s.t('?', 330, 250, 'xl tc', 0, 2);
      const P = [[900, 330], [780, 260], [1020, 260], [720, 400], [1080, 400], [840, 450], [970, 450], [660, 300], [1140, 310]]; P.forEach(([x, y], i) => s.g(Pic.person(''), i ? { 1: { x, y, k: 1.05 } } : { 0: { x, y, k: 1.5 }, 1: { x, y, k: 1.05 } }, { d: i * 60 }));
      s.pen('M340,330C450,300 500,300 590,330', 0, 'dash sl').style.strokeWidth = 5; const A = [1, 1, 0, 1, 1, 0, 1, 1, 0]; P.forEach(([x, y], i) => s.g(cell(A[i], 13), { 2: { x, y: y - 72 } }, { d: i * 40 })); s.g(cell(1, 40), { 2: { x: 380, y: 240 } }, { d: 500 });
    },
  });

  S.push({
    id: 'friends-or-experts', title: 'Ensemble learning: friends or experts?', steps: 4,
    say: ['Who do we put in the room? There are two ways.', 'Take friends at random. Everybody knows a little.', 'Or choose smartly: each new person knows what the others do not know.', 'The random way is bagging. The smart way is boosting.'],
    notes: 'In the first way, I take whoever I find. In the second way, I ask the first person what they know. They say history, but not geography. So the second person must know geography. The third must know chemistry. Every person covers what is missing from the people before. The first way is called bagging, and the second way is called boosting. These two are the largest part of this lecture.',
    draw(s) {
      s.t('at random', 60, 250, 'lg', 1); s.t('one by one', 60, 470, 'lg', 2); [0, 1, 2, 3].forEach((i) => { s.g(Pic.person(''), { 1: { x: 460 + i * 170, y: 230, k: 1.25 } }, { d: i * 60 }); s.g(Pic.person('abca'[i]), { 2: { x: 460 + i * 170, y: 440, k: 1.25 } }, { d: i * 220 }); s.t(['history', 'geography', 'chemistry', 'sport'][i], 460 + i * 170, 530, `bold m t${'abca'[i]}`, 2); if (i) s.pen(`M${340 + i * 170},440H${374 + i * 170}`, 2, 'sl'); });
      s.t('bagging', 60, 300, 'bold tc', 3); s.t('boosting', 60, 520, 'bold tc', 3); s.g(`${Pic.person('')}<text class="xl m tc" y="22" x="90"></text>`, { 0: { x: 640, y: 330, k: 2 }, 1: { o: 0 } }); s.t('?', 760, 350, 'xl tc', 0, 1);
    },
  });

  const C = (n, p) => { let v = (1 - p) ** n, t = 0; for (let k = 0; k <= n; k++) { if (k * 2 > n) t += v; v = v * (n - k) / (k + 1) * p / (1 - p); } return t; };
  S.push({
    id: 'wisdom-of-the-crowd', title: 'Wisdom of the crowd: why does a vote help?', steps: 4,
    say: ['One person is right 60% of the time. We call this a weak learner.', 'Eleven such people vote, and the group is right 75% of the time.', 'With 101 people, the group is right 98% of the time.', 'This works only if their mistakes are different. Try “copy one friend”.'],
    notes: 'A weak learner is a model that is only a little better than guessing. A group of weak learners can make a strong learner. The mistakes go in different directions, so they cancel, and the right answer collects the most votes. These numbers are exact, for people who decide alone. In real life the models see similar data, so their mistakes are similar and the gain is smaller. This is why every method today tries to make the models different from each other. If everybody copies one friend, one hundred people are only one opinion.',
    draw(s) {
      const r = Deck.random(12), U = Array.from({ length: 101 }, () => r()), D = U.map((_, i) => { const x = 95 + (i % 13) * 52, y = 165 + Math.floor(i / 13) * 52; const pair = s.g(`<g>${cell(1, 17)}</g><g>${cell(0, 17)}</g>`, { 0: { x, y } }); pair.style.transition = 'none'; return pair; }), N = word(s, 830, 215, 'lg'), P = word(s, 830, 275, 'lg dim'), R = word(s, 830, 400, 'xl ta'); s.t('the group is right', 830, 455, 'bold');
      const ctl = s.html(`<div class="ctl" style="left:830px;top:490px;flex-direction:column;align-items:flex-start;gap:12px">${range('n', 'People', 1, 101, 11, 2, 240)}${range('p', 'Each is right', 50, 90, 60, 1, 180)}<span><button type="button">own opinion</button>&nbsp; &nbsp;<button type="button">copy one friend</button></span></div>`), [n, p] = ctl.querySelectorAll('input'); [n, p].forEach(free); let copy = 0;
      const go = () => { const q = p.value / 100; D.forEach((e, i) => { const ok = U[copy ? 0 : i] < q; e.style.visibility = i < n.value ? '' : 'hidden'; e.children[0].style.display = ok ? '' : 'none'; e.children[1].style.display = ok ? 'none' : ''; }); N.textContent = n.value === '1' ? '1 person' : `${n.value} people`; P.textContent = `${p.value}% each`; R.textContent = `${Math.round((copy ? q : C(+n.value, q)) * 100)}%`; }, mark = choice(ctl, (i) => { copy = i; go(); }); [n, p].forEach((e) => e.addEventListener('input', go));
      s.on((k) => { ctl.style.visibility = k === 3 ? '' : 'hidden'; copy = 0; mark(0); n.value = [1, 11, 101, 101][k]; p.value = 60; go(); });
    },
  });

  S.push({
    id: 'four-ways', title: 'Ensemble learning: four ways to combine', steps: 4,
    say: ['Voting: train different models on the same data, and take the vote.', 'Bagging: train the same model many times, on different samples.', 'Boosting: train the models one after the other. Each one fixes the mistakes before it.', 'Stacking: another model learns how to mix the answers.'],
    notes: 'These are the four topics of today. The models inside the group are called learners or estimators, and they can be any model of this course. We spend most of the time on bagging, because of random forest, and on boosting, because of AdaBoost and XGBoost. Voting and stacking are simpler ideas.',
    draw(s) {
      const X = [185, 490, 795, 1100], art = [`${at(-70, -40, MODEL.line, .8)}${at(60, -40, MODEL.svm, .8)}${at(-5, 60, MODEL.tree, .8)}`, `${at(-70, -40, MODEL.tree, .8)}${at(60, -40, MODEL.tree, .8)}${at(-5, 60, MODEL.tree, .8)}`, `${at(-95, 0, MODEL.tree, .7)}${at(0, 0, MODEL.tree, .7)}${at(95, 0, MODEL.tree, .7)}<path class="s n sb" style="stroke-width:5" d="M-60,-10H-36M-44,-18L-36,-10L-44,-2M35,-10H59M51,-18L59,-10L51,-2"/>`, `${at(-85, 60, MODEL.line, .7)}${at(0, 60, MODEL.svm, .7)}${at(85, 60, MODEL.tree, .7)}<path class="s n sl" style="stroke-width:4" d="M-80,24L-20,-26M0,24V-22M80,24L20,-26"/>${at(0, -58, Pic.robot, .75)}`];
      ['Voting', 'Bagging', 'Boosting', 'Stacking'].forEach((t, i) => { s.g(art[i], { [i]: { x: X[i], y: 280 } }); s.t(t, X[i], 455, 'lg m', i); s.t(['different models', 'different samples', 'fix the mistakes', 'learn to mix'][i], X[i], 505, 'bold m tc', i); });
    },
  });

  /* ---- Voting ---- */
  const CAT = `<g transform="scale(1)">${Pic.cat}</g>`, DOG = `<g transform="scale(1)">${Pic.dog}</g>`, FOUR = [['logistic regression', MODEL.line, 1], ['SVM', MODEL.svm, 1], ['decision tree', MODEL.tree, 0], ['KNN', MODEL.knn, 1]];
  S.push({
    part: 'Voting', icon: `${at(-28, -14, cell(1, 12))}${at(0, -14, cell(1, 12))}${at(28, -14, cell(0, 12))}<path class="s n sl" style="stroke-width:4" d="M0,4V16M-8,10L0,18L8,10"/>${at(0, 32, cell(1, 13))}`, lead: 'We start with the simplest group: different models.',
    id: 'different-models', title: 'Voting: different models, the same question', steps: 4,
    say: ['Train four different models on the same data: cats and dogs.', 'Each model can solve the problem alone.', 'A new picture arrives, and every model gives its answer.', 'Three say cat and one says dog. So the group says cat.'],
    notes: 'Take a dataset with two classes, cats and dogs. Take different classification models and train each of them on the full data. Now each one can solve the problem alone. When a new sample arrives, I ask all of them. The first says cat, the second says cat, the third says dog and the fourth says cat. I take the vote, and the result is cat. The models are different, so they make different mistakes, and this is what makes the vote useful.',
    draw(s) {
      FOUR.forEach(([t, m, l], i) => { const x = 200 + i * 290; s.g(m, { 0: { x, y: 330, k: 1.4 } }, { d: i * 80 }); s.t(t, x, 435, 'bold m'); s.pen(`M640,205L${x},262`, 1, 'sl'); s.g(l ? CAT : DOG, { 2: { x, y: 510, k: 1 }, 3: { o: l ? 1 : .3 } }, { d: i * 200 }); });
      s.g(`${at(-90, 0, CAT, .8)}${at(-20, 0, DOG, .8)}${at(50, 0, CAT, .8)}${at(120, 0, DOG, .8)}`, { 0: { x: 625, y: 160 }, 2: { o: 0 } }); s.g('<text class="xl m tc" y="30">?</text>', { 2: { x: 640, y: 155 }, 3: { o: 0 } }); s.g(CAT, { 3: { x: 640, y: 158, k: 1 } });
    },
  });

  S.push({
    id: 'hard-or-soft', title: 'Voting: hard or soft?', steps: 5,
    say: ['Three models look at one picture. How sure is each one that it is a cat?', 'Hard voting takes only the class. One cat and two dogs: the answer is dog.', 'But the two dog answers are not sure, and the cat answer is very sure.', 'Soft voting takes the average of the probabilities: 58%. The answer is cat.', 'Move the probabilities and compare the two votes.'],
    notes: 'In hard voting I take the class that comes out, and I count. In soft voting I take the probabilities. The first model is 90% sure, and the other two are almost in the middle. I average the probabilities of each class, and the class with the larger average wins. We do not need a new threshold here, we take the class with the larger probability. Soft voting needs models that give good probabilities. In the original slide the example had the same answer for both, so here I use numbers where the two votes are different.',
    draw(s) {
      const V = [90, 40, 45], X0 = 330, W = 560, y = (i) => 190 + i * 90, bar = V.map((_, i) => { s.g([MODEL.line, MODEL.svm, MODEL.knn][i], { 0: { x: 110, y: y(i), k: .75 } }); s.g(`<rect class="fa" x="${X0}" y="${y(i) - 20}" width="${W}" height="40" rx="5" style="opacity:.35"/>`); return [s.g(`<rect class="solid-a" x="${X0}" y="${y(i) - 20}" height="40" rx="5"/>`).firstElementChild, word(s, 300, y(i) + 14, 'lg e'), word(s, 0, 0, '', { 0: {} })]; });
      s.g(`<path class="s n dash" d="M${X0 + W / 2},150V400"/>`); s.t('50%', X0 + W / 2, 430, 'sm m dim'); [1, 2].forEach((i) => s.g('<circle class="s n sc" style="stroke-width:6" r="36"/>', { 2: { x: X0 + W * V[i] / 100, y: y(i) }, 3: { o: 0 } })); const PETS = V.map((_, i) => [CAT, DOG].map((m) => s.g(m, { 0: { x: 970, y: y(i), k: .75 } }))), H = word(s, 60, 500, 'lg', { 1: {} }), Q = word(s, 60, 565, 'lg', { 3: {} });
      const ctl = s.html(`<div class="ctl" style="left:760px;top:455px;flex-direction:column;align-items:flex-start;gap:10px">${[0, 1, 2].map((i) => range('v' + i, `Model ${i + 1}`, 0, 100, V[i], 5, 260)).join('')}</div>`), I = [...ctl.querySelectorAll('input')]; I.forEach(free);
      const go = () => { const v = I.map((e) => +e.value), cats = v.filter((q) => q > 50).length, m = v.reduce((a, b) => a + b, 0) / 3; v.forEach((q, i) => { bar[i][0].setAttribute('width', Math.max(1, W * q / 100)); bar[i][1].textContent = `${q}%`; PETS[i][0].style.visibility = q > 50 ? '' : 'hidden'; PETS[i][1].style.visibility = q > 50 ? 'hidden' : ''; }); H.textContent = `hard: ${cats} cat${cats === 1 ? '' : 's'}, ${3 - cats} dog${cats === 2 ? '' : 's'} → ${cats > 1 ? 'cat' : 'dog'}`; Q.textContent = `soft: average ${Math.round(m)}% → ${m > 50 ? 'cat' : 'dog'}`; H.style.fill = cats > 1 ? 'var(--a)' : 'var(--b)'; Q.style.fill = m > 50 ? 'var(--a)' : 'var(--b)'; }; I.forEach((e) => e.addEventListener('input', go)); s.on((n) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; I.forEach((e, i) => { e.value = V[i]; }); go(); });
    },
  });

  S.push({
    id: 'average-the-prices', title: 'Voting for numbers: take the average', steps: 3,
    say: ['Three models predict the price of one house.', 'They say 3 million, 2 million and 2.5 million.', 'There is no vote for numbers. We take the average: 2.5 million.'],
    notes: 'For regression it is the same idea as KNN regression: take the average and not the vote. The price of the house is three million, or two million, or two and a half, so the average is two and a half million. Keep a question in your mind: is the average the best way to mix the three answers? We answer it at the end of the lecture, with stacking.',
    draw(s) {
      s.g(Pic.house('c'), { 0: { x: 640, y: 185, k: 1.6 } }); [[MODEL.line, '3'], [MODEL.tree, '2'], [MODEL.knn, '2.5']].forEach(([m, v], i) => { const x = 290 + i * 350; s.pen(`M${640 + (x - 640) * .25},255L${x + (640 - x) * .1},300`, 0, 'sl'); s.g(m, { 0: { x, y: 355, k: 1.2 } }); s.t(v, x, 480, 'lg m ta', 1); }); s.t('(3 + 2 + 2.5) / 3 = 2.5 million', 640, 575, 'lg m tc', 2);
    },
  });

  S.push({
    id: 'does-it-help', title: 'Voting: is the group really better?', steps: 2,
    say: ['Three models on the same test data. The best one has 89.6%.', 'The vote of the three has 90.4%. It is better than each one alone.'],
    notes: 'This is the result of the code in my old slide, with the VotingClassifier of scikit-learn. You give it a list of models and choose hard or soft, and then you call fit and predict as usual. The numbers are accuracy on the test data. The gain is small, but it is almost free. It is not a promise: if one model is much better than the others, the vote can also be worse than this model.',
    draw(s) {
      [['logistic regression', 86.4], ['SVM', 88.8], ['random forest', 89.6], ['voting', 90.4]].forEach(([t, v], i) => { const y = 190 + i * 105, k = i === 3 ? 1 : 0; s.t(t, 60, y + 15, `lg ${k ? 'tc' : ''}`, k); s.g(`<rect class="${k ? 'fc' : 'solid-a'}" ${k ? 'style="fill:var(--c)"' : ''} width="${(v - 80) * 50}" height="48" rx="6"/>`, { [k]: { x: 490, y: y - 24 } }, { d: k ? 0 : i * 80 }); s.t(`${v}%`, 510 + (v - 80) * 50, y + 15, `lg ${k ? 'tc' : ''}`, k); }); s.t('the bars start at 80%', 490, 595, 'sm dim');
    },
  });
})();
