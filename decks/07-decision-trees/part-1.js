/* Welcome, the idea of a tree, and the app example. */
(() => {
  const S = (window.SCENES = []), { choice } = Plot;
  const col = (c, t) => `<span style="color:var(--${c})">${t}</span>`, fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const lines = (s, rows) => { const box = s.html(`<div class="fill math">${rows.map(([t, , , note]) => `<p><span>${t}</span>${note ? `<small>${note}</small>` : ''}</p>`).join('')}</div>`); s.on((n) => rows.forEach(([, from, dim = 99], i) => { box.children[i].style.opacity = n < from ? 0 : n >= dim ? .4 : 1; })); };
  /* Three classes: an orange square, a blue circle and a purple triangle. */
  const cell = (l, r = 17) => [`<rect class="s b" x="${-r + 1}" y="${-r + 1}" width="${2 * r - 2}" height="${2 * r - 2}"/>`, `<circle class="s a" r="${r}"/>`, `<path class="s c" d="M0,${-r - 3}L${r + 3},${r - 2}H${-r - 3}Z"/>`][l];
  /* Places for n things in rows, around a middle point. */
  const grid = (n, x, y, per = 3, d = 44) => Array.from({ length: n }, (_, i) => { const row = Math.floor(i / per), rows = Math.ceil(n / per), k = Math.min(per, n - row * per); return { x: x + (i % per - (k - 1) / 2) * d, y: y + (row - (rows - 1) / 2) * d }; });
  const JACKET = '<path class="s a" d="M-16,-36L-46,-22L-38,30L-25,28V38H25V28L38,30L46,-22L16,-36L0,-20Z"/><path class="s n" d="M0,-20V38"/>', SHIRT = '<path class="s b" d="M-16,-34L-48,-18L-38,4L-25,-2V36H25V-2L38,4L48,-18L16,-34Q0,-18 -16,-34Z"/>';
  /* The three apps, drawn as simple signs and not as their logos: photos, clothes, football. */
  const APPS = ['Snapchat', 'Shein', 'Fantasy'];
  const SIGN = ['<circle class="s a" r="27"/><path class="s n sa" d="M-14,-8H-6L-3,-13H3L6,-8H14V11H-14Z"/><circle class="s n sa" r="5"/>', '<rect class="s b" x="-25" y="-25" width="50" height="50"/><path class="s n sb" d="M-6,-15L-14,-10L-10,-2L-7,-4V14H7V-4L10,-2L14,-10L6,-15Q0,-9 -6,-15Z"/>', '<path class="s c" d="M0,-32L31,24H-31Z"/><circle class="s n sc" cy="6" r="11"/>'];
  const app = (i, k = 1, x = 0, y = 0) => `<g transform="translate(${x},${y}) scale(${k})">${SIGN[i]}</g>`;
  const PEOPLE = [['F', 15, 0], ['F', 25, 1], ['M', 32, 2], ['F', 35, 1], ['M', 12, 0], ['M', 14, 0]];
  window.DT = { col, fr, lines, cell, grid, JACKET, SHIRT, APPS, app, PEOPLE };

  S.push({
    part: 'Welcome', intro: true, id: 'welcome', title: 'Decision Trees', big: true, steps: 3,
    say: ['Lecture 7', 'A model that asks one simple question at a time.', 'After a few questions, every group is clean. That is the whole idea.'],
    notes: 'Trees are very simple models, but they can solve complex problems. This is why they are used everywhere today, mostly in groups: random forest, AdaBoost and XGBoost are all made of trees. We talk about those in the ensemble learning lecture. Today we understand one tree.',
    draw(s) {
      const a = grid(10, 640, 230, 5, 50), l = grid(4, 330, 400, 4, 50), r = grid(6, 860, 400, 6, 50), b = grid(5, 1000, 560, 5, 50);
      [['M600,300L370,360', 1], ['M680,300L830,360', 1], ['M835,455L720,525', 2], ['M890,455L980,525', 2]].forEach(([d, n]) => s.pen(d, n, 'sl'));
      s.t('?', 640, 300, 'lg m tc', 1); s.t('?', 862, 460, 'lg m tc', 2); const c = [0, 0]; [1, 0, 1, 0, 0, 1, 0, 1, 0, 1].forEach((v, i) => { const k = c[v]++, last = v && k === 4; s.g(cell(v, 18), v && !last ? { 0: a[i], 1: l[k] } : { 0: a[i], 1: r[last ? 2 : k < 2 ? k : k + 1], 2: last ? { x: 690, y: 560 } : b[k] }, { d: i * 40 }); });
    },
  });

  /* ---- The idea ---- */
  const jacketTree = (s, { names, at = [], to } = {}) => Tree.draw(s, { a: { x: 560, y: 185, t: 'Raining?', kids: ['b', 'c'] }, b: { x: 300, y: 355, art: JACKET, name: names && 'jacket', at: at[0] }, c: { x: 820, y: 355, t: 'Hot?', kids: ['d', 'e'], at: at[1], to }, d: { x: 640, y: 530, art: SHIRT, name: names && 'no jacket', at: at[2], to }, e: { x: 1000, y: 530, art: JACKET, name: names && 'jacket', at: at[3], to } });
  S.push({
    part: 'Idea', icon: '<path class="s n sl" style="stroke-width:5" d="M-4,-16L-26,14M4,-16L26,14"/><circle class="solid-a" cy="-26" r="13"/><rect class="solid-b" x="-38" y="14" width="22" height="22"/><circle class="solid-a" cx="28" cy="26" r="12"/>', next: 'Today has seven topics', lead: 'First: how do you decide something every morning?',
    id: 'wear-a-jacket', title: 'Decision tree: do I wear a jacket today?', steps: 4,
    say: ['You look out of the window. Is it raining?', 'Yes, it is raining. Then I wear a jacket.', 'No rain? Then I ask about the temperature.', 'If it is hot, no jacket. If it is cold, a jacket.'],
    notes: 'Most of the time people do not decide with an equation. You do not give the rain a weight, multiply, and add a bias. You ask a question, and the next question depends on the answer. This way of thinking is a decision tree, and it is very close to how people think. This is also why it is easy to explain a tree to somebody who does not know machine learning.',
    draw(s) { jacketTree(s, { names: true, at: [1, 2, 3, 3] }); },
  });

  S.push({
    id: 'tree-names', title: 'Decision tree: root, node, leaf and stump', steps: 5,
    say: ['In our trees, every question has only two answers: yes or no.', 'The first question is the root.', 'Every question is a node.', 'A decision at the end is a leaf. There are no more questions after it.', 'One question with its two answers is a decision stump.'],
    notes: 'These are only names, but you will see them in every book and in scikit-learn. We use binary trees, so the answer is always yes or no. The tree is drawn upside down, with the root at the top. Remember the word stump, because AdaBoost is built from stumps. In my old slide it was written stub, and the correct word is stump.',
    draw(s) {
      jacketTree(s, { to: 4 }); s.t('root', 680, 199, 'lg ta', 1, 4); s.t('node', 900, 369, 'lg tc', 2, 4); [[300, 355], [640, 530], [1000, 530]].forEach(([x, y]) => s.t('leaf', x + 62, y + 14, 'lg tb', 3, 4));
      s.pen('M591,213L820,303', 4, 'sl'); s.g(SHIRT, { 4: { x: 820, y: 355 } }); s.t('no', 725, 252, 'bold dim', 4); s.t('a stump', 560, 480, 'lg m tc', 4);
    },
  });

  S.push({
    id: 'which-questions', title: 'Decision tree: which questions matter?', steps: 3,
    say: ['Our tree asks about the rain and the heat.', 'This tree asks about Monday, a red car, and my stomach.', 'Both trees give an answer every day. The computer needs a way to see that the first is better.'],
    notes: 'I can ask thousands of questions. Is today Monday? Am I hungry? Is there a red car outside? I can build a tree from them, and it looks like a real tree. You see at once that it is nonsense, because you know the world. The machine does not know it. So some questions are more important than others, and we need to teach the machine how to find them.',
    draw(s) {
      const leaf = (x, y, art, at = 0) => ({ x, y, art, k: .8, at }), q = (x, y, t, kids, at = 0) => ({ x, y, t, kids, at });
      Tree.draw(s, { a: q(300, 190, 'Raining?', ['b', 'c']), b: leaf(150, 340, JACKET), c: q(430, 340, 'Hot?', ['d', 'e']), d: leaf(330, 500, SHIRT), e: leaf(530, 500, JACKET) });
      Tree.draw(s, { a: q(930, 190, 'Monday?', ['b', 'c'], 1), b: q(780, 340, 'Red car?', ['d', 'e'], 1), c: q(1090, 340, 'Hungry?', ['f', 'g'], 1), d: leaf(700, 500, SHIRT, 1), e: leaf(850, 500, JACKET, 1), f: leaf(1010, 500, SHIRT, 1), g: leaf(1170, 500, JACKET, 1) });
    },
  });

  S.push({
    id: 'first-question', title: 'First question: ask the data of last year', tight: true, steps: 4,
    say: ['Five questions that we can ask. Which one is first?', 'Let us compare two of them with the 365 days of last year.', 'With only the rain, I am right on 250 days. With only the heat, on 200 days.', 'So the first question is about the rain.'],
    notes: 'How do I know which question is better? I need data. I take all the days of last year, and I decide with one question only. Then I count how many times I was right. With the rain I was right 250 times, and with the heat 200 times. So the rain is the better first question. The numbers are only an example. The idea is important: the data chooses the question, not me.',
    draw(s) {
      const W = 700; ['Raining?', 'Hot?', 'Hungry?', 'Red car?', 'Monday?'].forEach((t, i) => s.g(`<text class="lg">${t}</text>`, { 0: { x: 60, y: 200 + i * 85 }, 1: i < 2 ? { y: 270 + i * 160 } : { o: 0 } }));
      [[250, 'a'], [200, 'b']].forEach(([v, c], i) => { const y = 255 + i * 160; s.g(`<path class="s n sl" style="stroke-width:44;opacity:.35" d="M0,0H${W}"/>`, { 1: { x: 310, y } }); s.pen(`M310,${y}h${W * v / 365}`, 2, `s${c}`).style.strokeWidth = 44; s.t(`${v} days`, 1055, y + 15, 'lg', 2); });
      s.g('<path class="s n sc" style="stroke-width:6" d="M0,0H185"/>', { 3: { x: 60, y: 292 } });
    },
  });

  S.push({
    id: 'ask-split-repeat', title: 'Decision tree: ask, split and repeat', steps: 4,
    say: ['Ten days. A circle is a day with a jacket, and a square is a day without one.', 'Ask the best question and split the days.', 'The left side is clean. The right side is still mixed, so ask again there.', 'Now every group is clean. This is how a tree is trained.'],
    notes: 'This is the whole training algorithm. At every point I ask: what is the best question now? I ask it and split the data. Then I go to each side and do the same again with the data of that side only. The questions come from the features. If I have a feature for rain and a feature for heat, these are my questions. The tree always takes the best question now. It does not look ahead, so it does not promise the best possible tree, but it works well.',
    draw(s) {
      const root = grid(10, 600, 165, 10, 46), y = grid(4, 280, 385, 4, 46), n = grid(6, 860, 385, 6, 46), h = grid(4, 680, 580, 4, 46), c = grid(2, 1040, 580, 2, 46), k = [0, 0];
      [1, 0, 1, 1, 0, 1, 0, 1, 0, 1].forEach((v, i) => { const j = k[v]++; s.g(cell(v), v && j < 4 ? { 0: root[i], 1: y[j] } : { 0: root[i], 1: n[v ? [1, 4][j - 4] : [0, 2, 3, 5][j]], 3: v ? c[j - 4] : h[j] }, { d: i * 40 }); });
      s.t('Raining?', 600, 245, 'lg m'); s.t('Hot?', 860, 460, 'lg m', 2); [['M560,265L320,345', 1, 'yes', 420, 300, 'e'], ['M640,265L830,345', 1, 'no', 755, 300, ''], ['M830,480L710,545', 3, 'yes', 750, 512, 'e'], ['M890,480L1015,545', 3, 'no', 972, 512, '']].forEach(([d, a, t, x, b, e]) => { s.pen(d, a, 'sl'); s.t(t, x, b, `bold dim ${e}`, a); });
    },
  });

  /* ---- The app example ---- */
  S.push({
    part: 'Apps', icon: app(0, .62, -20, -16) + app(1, .62, 20, -14) + app(2, .62, 0, 24), lead: 'Now a real problem with data: which app do I recommend?',
    id: 'three-apps', title: 'App example: what would you recommend?', tight: true, steps: 5,
    say: ['Six people, and the app that each one uses.', 'A girl of 13. Which app do you recommend?', 'Snapchat. And a woman of 28?', 'Shein. And a man of 34?', 'Fantasy football. You found the rules by looking. How can a machine find them?'],
    notes: 'We have two features, the gender and the age, and the label is the app. Snapchat is for photos and messages, Shein sells clothes, and Fantasy Premier League is the football game that eats our time. Ask the students the three questions and let them answer. They answer correctly in one second. Then ask how they knew. The data is very small, and it is only an example.',
    draw(s) {
      PEOPLE.forEach(([g, a, l], i) => { const x = 150 + i * 195, young = a < 20; s.g(Pic.person(''), { 0: { x, y: young ? 192 : 180, k: young ? .85 : 1.2 } }, { d: i * 60 }); s.t(`${g}, ${a}`, x, 270, 'bold m'); s.g(app(l), { 0: { x, y: 330 } }, { d: i * 60 }); s.t(APPS[l], x, 396, 'sm m'); });
      [['girl, 13', 0, .85, 190], ['woman, 28', 1, 1.2, 260], ['man, 34', 2, 1.2, 212]].forEach(([t, l, k, w], i) => { const x = [110, 470, 905][i]; s.g(Pic.person('c'), { [i + 1]: { x, y: 510, k } }); s.t(t, x + 55, 524, 'lg', i + 1); s.g(app(l, 1.15), { [i + 2]: { x: x + 55 + w, y: 508 } }); });
    },
  });

  S.push({
    id: 'age-or-gender', title: 'App example: ask about gender or age?', steps: 5,
    say: ['Two features, so two possible first questions.', 'Split the six people by gender.', 'Or split them by age: young or adult.', 'A leaf predicts its majority, the app that appears most.', 'By gender we are right 4 times of 6. By age, 5 times. So we ask about the age first.'],
    notes: 'I do not know which question is better, so I try both. In classification the prediction of a leaf is the majority class of the data inside it. The young group says Snapchat, and it is right three times. The adult group says Shein. It is right for two of them and wrong for the Fantasy player. So five of six. With the gender it is two of three on each side, so four of six.',
    draw(s) {
      [{ x: 330, name: 'Gender?', side: (p) => (p[0] === 'F' ? 0 : 1), say: ['female', 'male'], best: [1, 0] }, { x: 950, name: 'Age?', side: (p) => (p[1] < 20 ? 0 : 1), say: ['young', 'adult'], best: [0, 1] }].forEach(({ x, name, side, say, best }, q) => {
        s.t(name, x, 260, 'lg m'); const n = [0, 0], root = grid(6, x, 175, 6, 66); PEOPLE.forEach((p, i) => { const k = side(p), j = n[k]++; s.g(app(p[2], .95), { 0: root[i], [q + 1]: { x: x + (k ? 150 : -150) + (j - 1) * 66, y: 415 } }, { d: i * 50 }); });
        [0, 1].forEach((k) => { const c = x + (k ? 150 : -150), m = best[k]; s.pen(`M${x + (k ? 40 : -40)},282L${c},370`, q + 1, 'sl'); s.t(say[k], (x + c) / 2 + (k ? 38 : -38), 325, `bold dim ${k ? '' : 'e'}`, q + 1); s.t(`“${APPS[m]}”`, c, 492, `bold m ${m ? 'tb' : 'ta'}`, 3); }); s.t(`${q ? 5 : 4} of 6 correct`, x, 570, `lg m ${q ? 'ta' : ''}`, 4);
      });
    },
  });

  S.push({
    id: 'grow-the-app-tree', title: 'App tree: ask again on the mixed side', steps: 4,
    say: ['We asked about the age.', 'All the young people use Snapchat. This side is finished.', 'The adults are mixed, so we ask another question about them.', 'The gender separates them completely. The tree is ready.'],
    notes: 'After the first split we look at each side alone. The young side is one hundred percent correct, so it becomes a leaf. The adult side is not, so we split it with the other feature. Now only three people are in this question, not six. After the split all the leaves are clean, and there is nothing more to ask.',
    draw(s) {
      grid(6, 600, 170, 6, 66).forEach((p, i) => s.g(app(PEOPLE[i][2], .95), { 0: { ...p, o: .3 } })); s.t('Age?', 600, 255, 'lg m'); s.pen('M560,275L340,345', 0, 'sl'); s.pen('M640,275L835,345', 0, 'sl'); s.t('young', 420, 305, 'bold dim e'); s.t('adult', 765, 305, 'bold dim');
      [0, 0, 0].forEach((l, i) => s.g(app(l, .95), { 0: { x: 254 + i * 66, y: 390 } })); s.t('leaf', 320, 475, 'lg m ta', 1); [[1, 794, 644], [2, 860, 1040], [1, 926, 710]].forEach(([l, x, x2], i) => s.g(app(l, .95), { 0: { x, y: 390 }, 3: { x: x2, y: 575 } }, { d: i * 80 }));
      s.t('Gender?', 860, 470, 'lg m', 2); s.pen('M820,490L700,532', 3, 'sl'); s.pen('M900,490L1020,532', 3, 'sl'); s.t('female', 740, 505, 'bold dim e', 3); s.t('male', 985, 505, 'bold dim', 3);
    },
  });

  S.push({
    id: 'use-the-tree', title: 'App tree: a new person walks down', steps: 5,
    say: ['Prediction is a walk from the root to a leaf.', 'A girl of 13: young. She gets Snapchat.', 'A woman of 28: adult, then female. She gets Shein.', 'A man of 34: adult, then male. He gets Fantasy.', 'Choose a person.'],
    notes: 'These are the same three people that you answered at the beginning, and the tree gives the same answers. Prediction is very fast. We do not need the training data any more, only the questions. Training is the slow part, because there we try all the questions at every node.',
    draw(s) {
      const N = { a: { x: 600, y: 190, t: 'Age?', kids: ['b', 'c'], say: ['young', 'adult'] }, b: { x: 330, y: 360, art: app(0, 1.4) }, c: { x: 860, y: 360, t: 'Gender?', kids: ['d', 'e'], say: ['female', 'male'] }, d: { x: 690, y: 530, art: app(1, 1.4) }, e: { x: 1040, y: 530, art: app(2, 1.4) } }; Tree.draw(s, N); s.t(APPS[0], 256, 372, 'bold e'); s.t(APPS[1], 616, 542, 'bold e'); s.t(APPS[2], 1114, 542, 'bold');
      const WAY = [['a', 'b'], ['a', 'c', 'd'], ['a', 'c', 'e']], me = s.g(Pic.person('c'), { 1: {} }), ring = s.g('<circle class="s n sc" style="stroke-width:6" r="56"/>', { 1: {} });
      const place = (w, q) => { const P = [[N.a.x, 100], ...w.map((k) => [N[k].x, N[k].y])], u = q * (P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), t = u - i, [e] = P.slice(-1); me.style.transition = ring.style.transition = 'opacity .3s'; me.style.transform = `translate(${P[i][0] + (P[i + 1][0] - P[i][0]) * t}px,${P[i][1] + (P[i + 1][1] - P[i][1]) * t}px)`; me.style.opacity = q < 1 ? 1 : 0; ring.style.transform = `translate(${e[0]}px,${e[1]}px)`; ring.style.opacity = q < 1 ? 0 : 1; };
      const go = (i, instant) => s.tween(2600, (q) => place(WAY[i], q), instant), ctl = s.html('<p class="ctl" style="left:60px;top:560px;gap:34px"><button type="button">Girl</button><button type="button">Boy</button><button type="button">Woman</button><button type="button">Man</button></p>'), mark = choice(ctl, (i) => go([0, 0, 1, 2][i]));
      s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; mark(-1); if (n) go(Math.min(n, 3) - 1, instant || n === 4); else s.tween(1, () => {}, true); });
    },
  });
})();
