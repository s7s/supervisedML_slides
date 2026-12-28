/* How to choose the question: accuracy, Gini impurity and entropy. */
(() => {
  const S = window.SCENES, { col, fr, lines, cell, grid, app } = DT, { range, free } = Plot;
  const mini = (v) => String(+v.toFixed(3));

  /* Eight people, app A (circle) or app B (square), and the three possible splits of the original example. */
  const SPLITS = [['Gender?', ['female', 'male'], [1, 1, 0, 0], [1, 1, 0, 0]], ['Age?', ['young', 'adult'], [1, 1, 1, 0], [1, 0, 0, 0]], ['Location?', ['here', 'there'], [1, 1, 1, 1], [0, 0, 0, 0]]];
  /* The three splits next to each other. top is a text above every root, kid(q, k) one below every set, sum(q) the result. */
  const three = (s, { split = (q) => q + 1, top, kid, sum }) => SPLITS.forEach(([name, say, l, r], q) => {
    const x = 232 + q * 408, at = split(q), root = grid(8, x, top ? 226 : 206, 4, 38), a = grid(4, x - 98, 430, 2, 40), b = grid(4, x + 98, 430, 2, 40); if (top) s.t(top, x, 165, 'bold m tc');
    s.g(`<ellipse class="s n sl" style="stroke-width:4" cx="${x}" cy="${top ? 226 : 206}" rx="112" ry="${top ? 48 : 52}"/>`); s.t(name, x, 316, 'lg m'); [-98, 98].forEach((d) => { s.g(`<circle class="s n sl" style="stroke-width:4" cx="${x + d}" cy="430" r="56"/>`, { [at]: {} }); s.pen(`M${x + d * .4},332L${x + d * .85},372`, at, 'sl'); });
    [...l, ...r].forEach((v, i) => { const from = root[v ? [0, 2, 5, 7][[...l, ...r].slice(0, i).filter((u) => u).length] : [1, 3, 4, 6][[...l, ...r].slice(0, i).filter((u) => !u).length]]; s.g(cell(v, 14), at ? { 0: from, [at]: i < 4 ? a[i] : b[i - 4] } : { 0: i < 4 ? a[i] : b[i - 4] }, { d: i * 40 }); const ghost = s.g(cell(v, 14), { 0: { ...from, o: .3 } }); svgFirst(ghost); });
    s.t(say[0], x - 108, 352, 'sm e dim', at); s.t(say[1], x + 108, 352, 'sm dim', at); if (kid) [0, 1].forEach((k) => s.t(kid(q, k), x + (k ? 98 : -98), 528, 'bold m', q + 1)); s.t(sum(q), x, 592, `lg m ${q === 2 ? 'ta' : ''}`, q + 1);
  });
  const svgFirst = (e) => e.parentNode.prepend(e);
  const val = (kind) => (q, k) => mini(+Tree[kind](SPLITS[q][2 + k]).toFixed(kind === 'gini' ? 3 : 2)), gain = (kind) => (q) => { const [, , l, r] = SPLITS[q]; return `gain ${mini(+Tree.gain([...l, ...r], l, r, kind).toFixed(kind === 'gini' ? 3 : 2))}`; };

  S.push({
    part: 'Gini', icon: '<path class="s n sl" style="stroke-width:5" d="M-34,-14Q-38,38 0,38Q38,38 34,-14M-18,-14Q-18,-40 0,-40Q18,-40 18,-14"/><circle class="solid-a" cx="-13" cy="6" r="9"/><rect class="solid-b" x="5" y="-2" width="17" height="17"/><rect class="solid-b" x="-20" y="17" width="16" height="16"/><circle class="solid-a" cx="12" cy="26" r="9"/>', lead: 'We tried every question and counted. Is counting enough?',
    id: 'three-features', title: 'Split: gender, age or location?', tight: true, steps: 4,
    say: ['Eight people, two apps and three features. Which question is the best?', 'Gender: both sides are half and half. We are right 50% of the time.', 'Age: three of four on each side. We are right 75% of the time.', 'Location: every side is clean, so it is right 100% of the time.'],
    notes: 'Let the students look at the data and choose. The location is the best, and it is easy to see, because it separates the two apps in one step. Before any question we are right fifty percent of the time, because there is no majority. With the gender we win nothing. With the age, each side has a majority of three. With the location we do not need another split.',
    draw(s) { three(s, { sum: (q) => ['50%', '75%', '100%'][q] }); },
  });

  S.push({
    id: 'accuracy-is-blind', title: 'Accuracy: it sees only the largest class', steps: 4,
    say: ['Two groups after a split. Which one do you prefer?', 'The accuracy is 3 of 6 for both. It cannot see a difference.', 'But the first group needs only one more question.', 'The second group is still mixed after one question. We need a better measure.'],
    notes: 'Accuracy cares only about the majority class. It asks how many points belong to it, and it does not ask how the other points look. In a tree this is important, because we continue to split. If the wrong points are all the same, one more question can finish the work. If they are different, we need more questions. So we want a number that says how similar the points in a group are. This is why we normally do not use accuracy to build a tree.',
    draw(s) {
      [[[1, 1, 1, 0, 0, 0], 320], [[1, 1, 1, 0, 0, 2], 920]].forEach(([v, x], q) => { grid(6, x, 210, 3, 64).forEach((p, i) => s.g(cell(v[i], 23), { 0: p })); s.t('accuracy 50%', x, 350, 'lg m', 1); [0, 1].forEach((k) => { const c = x + (k ? 150 : -150); s.pen(`M${x + (k ? 40 : -40)},375L${c},445`, q + 2, 'sl'); grid(3, c, 490, 3, 58).forEach((p, i) => s.g(cell(v[k * 3 + i], 21), { [q + 2]: p }, { d: i * 60 })); s.t(k && q ? 'still mixed' : 'clean', c, 570, `bold m ${k && q ? 'tb' : 'ta'}`, q + 2); }); });
    },
  });

  S.push({
    id: 'pick-two-balls', title: 'Gini impurity: pick a ball two times', steps: 4,
    say: ['Take a ball, put it back, and take a ball again. Are the two balls different?', 'Four of the same kind: they are never different. 0 of 16.', 'Three and one: they are different in 6 of the 16 cases.', 'Two and two: 8 of 16. This chance is the Gini impurity. A high number means a mixed group.'],
    notes: 'Impurity tells us how mixed a group is, so a high number is bad. Imagine a bag with four balls. I take one, look at it, put it back, and take one again. The table shows all the sixteen possible pairs. The rows are the first ball and the columns are the second one. Count the pairs with two different balls. If you take only one ball, you cannot see whether the balls are different. This is why we take two.',
    draw(s) {
      [[1, 1, 1, 1], [1, 1, 1, 0], [1, 1, 0, 0]].forEach((v, q) => { const x = 130 + q * 400, y = 225, d = 66; v.forEach((a, i) => { s.g(cell(a, 15), { 0: { x: x + d * (i + .5), y: y - 32 } }); s.g(cell(a, 15), { 0: { x: x - 32, y: y + d * (i + .5) } }); v.forEach((b, j) => s.g(`${a !== b ? `<rect class="fc" x="${-d / 2 + 2}" y="${-d / 2 + 2}" width="${d - 4}" height="${d - 4}"/>` : ''}<g transform="translate(-14,0)">${cell(a, 11)}</g><g transform="translate(14,0)">${cell(b, 11)}</g>`, { [q + 1]: { x: x + d * (j + .5), y: y + d * (i + .5) } }, { d: (i * 4 + j) * 25 })); });
        s.t(`${[0, 6, 8][q]} / 16 = ${['0', '0.375', '0.5'][q]}`, x + 2 * d, 552, 'lg m tc', q + 1); });
    },
  });

  S.push({
    id: 'gini-formula', title: 'Gini impurity: the formula', steps: 4,
    say: ['The chance to pick class 1 two times is its share multiplied by itself.', 'Add the same number for every class. This is the chance of two equal balls.', 'The Gini impurity is the opposite: the chance of two different balls.', 'Three circles, two squares and one triangle: the Gini impurity is 0.61.'],
    notes: 'We do not draw the table every time. The probability of one class is the number of its balls divided by all the balls. To pick it two times, multiply the probability by itself. It is easier to calculate the chance that both balls are the same, and then subtract it from one. In the example the shares are three of six, two of six and one of six. The result is 22 divided by 36.',
    draw(s) { lines(s, [[`P(class 1, two times) = p<sub>1</sub> · p<sub>1</sub> = p<sub>1</sub>²`, 0, 2], [`P(equal) = p<sub>1</sub>² + p<sub>2</sub>² + …`, 1, 3], [`${col('c', 'Gini')} = 1 − p<sub>1</sub>² − p<sub>2</sub>² − …`, 2], [`1 − (${fr('3', '6')})² − (${fr('2', '6')})² − (${fr('1', '6')})² <span class="wrap">= ${col('c', '0.61')}</span>`, 3]]); },
  });

  S.push({
    id: 'gini-gain', title: 'Gini gain: how much better is the group?', tight: true, steps: 4,
    say: ['Before any question, the group is half and half. Its Gini impurity is 0.5.', 'Gender: both sides still have 0.5. We gain 0.5 − 0.5 = 0.', 'Age: both sides have 0.375. We gain 0.5 − 0.375 = 0.125.', 'Location: both sides have 0. We gain 0.5, the largest gain. This is our question.'],
    notes: 'The gain is the impurity before the split minus the average impurity after the split. So a high impurity is bad, but a high gain is good. With the gender I gained nothing. With the location I gained everything, because the two groups are pure. The tree calculates this for every possible question and takes the one with the largest gain.',
    draw(s) { three(s, { top: 'Gini 0.5', kid: val('gini'), sum: gain('gini') }); },
  });

  S.push({
    id: 'weighted-gini', title: 'Weighted Gini: groups of different size', steps: 4,
    say: ['Now one side has six people, and the other side has only two.', 'The large side is mixed: 0.444. The small side is clean: 0.', 'So multiply each number by the share of its side, and then add them.', 'The gain is 0.5 − 0.333 = 0.167. The larger side counts more.'],
    notes: 'If the two sides have the same size, the normal average is enough. Here it is not. Six of the eight people are in the mixed group, so this group must have a larger effect. Take care with my old slide. It shows 0.375 for the left group, but that is the number for three and one. For two and four the Gini impurity is 0.444, and the weighted average is 0.333, not 0.25.',
    draw(s) {
      s.g('<ellipse class="s n sl" style="stroke-width:4" cx="330" cy="200" rx="130" ry="56"/><ellipse class="s n sl" style="stroke-width:4" cx="190" cy="430" rx="104" ry="74"/><circle class="s n sl" style="stroke-width:4" cx="480" cy="430" r="66"/>'); s.pen('M285,262L215,348', 0, 'sl'); s.pen('M375,262L455,358', 0, 'sl');
      grid(8, 330, 200, 4, 42).forEach((p, i) => s.g(cell([1, 0, 1, 0, 0, 1, 0, 1][i], 15), { 0: { ...p, o: .35 } })); grid(6, 190, 430, 3, 48).forEach((p, i) => s.g(cell([0, 1, 0, 0, 0, 1][i], 17), { 0: p })); grid(2, 480, 430, 2, 48).forEach((p) => s.g(cell(1, 17), { 0: p })); s.t('0.444', 190, 555, 'lg m tc', 1); s.t('0', 480, 555, 'lg m tc', 1);
      const f = s.html(`<div class="fill both math" style="position:absolute;left:660px;top:170px;width:590px"><p><span>1 − (${fr('2', '6')})² − (${fr('4', '6')})² = ${col('c', '0.444')}</span></p><p><span>${fr('6', '8')} · 0.444 + ${fr('2', '8')} · 0 = ${col('c', '0.333')}</span></p><p><span>gain = 0.5 − 0.333 = ${col('a', '0.167')}</span></p></div>`); s.on((n) => [...f.children].forEach((e, i) => { e.style.opacity = n > i ? 1 : 0; }));
    },
  });

  /* ---- Entropy ---- */
  S.push({
    part: 'Entropy', icon: '<path class="s n sl" style="stroke-width:4" d="M-38,34H38"/><path class="s n sc" style="stroke-width:7" d="M-36,32C-26,-50 26,-50 36,32"/>', lead: 'There is a second measure. It comes from information theory.',
    id: 'what-do-you-expect', title: 'Entropy: what do you expect to pick?', steps: 4,
    say: ['Two circles and two squares. I take one ball. Which one is it? You have no idea.', 'Three circles and one square. Now you expect a circle.', 'Four circles. You are certain before I take it.', 'Entropy measures the randomness. When it goes down, we have more information.'],
    notes: 'The word entropy means randomness. In the first box you know nothing about the next ball. In the second box you know a little, because one kind appears more. In the last box you know everything. So less randomness means more information. The same idea appears in other places. In a gas we do not know where an atom is, and in a solid we do. An image of noise cannot be compressed without loss, but an image that is completely black can be described in one sentence.',
    draw(s) {
      [[[1, 0, 0, 1], 'no idea', '1'], [[1, 1, 1, 0], 'a circle, I think', '0.81'], [[1, 1, 1, 1], 'a circle!', '0']].forEach(([v, t, e], q) => { const x = 230 + q * 410; s.g('<path class="s n" style="stroke-width:5" d="M-95,-90V80H95V-90"/>', { [q]: { x, y: 290 } }); grid(4, x, 300, 2, 72).forEach((p, i) => s.g(cell(v[i], 25), { [q]: p }, { d: i * 60 })); s.t(`“${t}”`, x, 435, 'bold m', q); s.t(`entropy ${e}`, x, 525, 'lg m tc', 3); s.g(`<text class="lg m">?</text>`, { [q]: { x, y: 175 } }); });
    },
  });

  S.push({
    id: 'entropy-formula', title: 'Entropy: the formula', steps: 4,
    say: ['For every class: its share multiplied by the logarithm of its share.', 'Two and two: the entropy is 1, the highest number for two classes.', 'Three and one: the entropy is 0.81.', 'All the same: the entropy is 0.'],
    notes: 'You know this formula already from logistic regression. There it was the cross entropy, because it used the label and the logarithm of the prediction, so two different things. Here both parts are the same probability, so it is only entropy. The logarithm has base two, so the largest entropy for two classes is one. With more classes it can be larger than one.',
    draw(s) { const h = fr('1', '2'); lines(s, [[`${col('c', 'E')} = − p<sub>1</sub> log<sub>2</sub> p<sub>1</sub> − p<sub>2</sub> log<sub>2</sub> p<sub>2</sub> − …`, 0], [`− ${h} log<sub>2</sub> ${h} − ${h} log<sub>2</sub> ${h} = ${col('c', '1')}`, 1], [`− ${fr('3', '4')} log<sub>2</sub> ${fr('3', '4')} − ${fr('1', '4')} log<sub>2</sub> ${fr('1', '4')} = ${col('c', '0.81')}`, 2], [`− 1 · log<sub>2</sub> 1 = ${col('c', '0')}`, 3]]); },
  });

  S.push({
    id: 'information-gain', title: 'Information gain: the same three questions', tight: true, steps: 4,
    say: ['We do the same with entropy. Before any question it is 1.', 'Gender: the entropy stays 1. We learned nothing.', 'Age: the entropy goes down to 0.81. We gain 0.19.', 'Location: the entropy is 0. We gain 1, so it wins again.'],
    notes: 'The gain with entropy has a nice name, information gain. It is the entropy before the split minus the average entropy after it. When the two sides have different sizes, we use the weighted average, the same as with Gini. So nothing changes in the algorithm. We only change the function that measures how mixed a group is.',
    draw(s) { three(s, { top: 'entropy 1', kid: val('entropy'), sum: gain('entropy') }); },
  });

  S.push({
    id: 'gini-or-entropy', title: 'Gini or entropy: which one do I use?', steps: 3,
    say: ['The Gini impurity is 0 for a clean group, and highest at half and half.', 'Entropy has almost the same shape, so both nearly always agree.', 'Move the share of circles in the group.'],
    notes: 'In most cases you will not see a difference between them. Small differences can appear when the classes are very unbalanced, for example ninety-five percent and five percent. Start with Gini. It is the default in scikit-learn, and it is a little faster, because it has no logarithm. If you want, treat it as a hyperparameter, try both, and compare them on the validation data.',
    draw(s) {
      const g = Plot.axes(s, { x: 120, y: 140, w: 620, h: 400, xs: [0, 1], ys: [0, 1.08], xt: [0, .5, 1], yt: [.5, 1] }), H = (p) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p)), G = (p) => 2 * p * (1 - p); g.curve('sa', { 0: {} }, 'stroke-width:7').set(G); g.curve('sc', { 1: {} }, 'stroke-width:7').set(H); s.t('share of circles', 430, 612, 'bold m ta', 0);
      s.t('Gini', 830, 420, 'lg ta'); s.t('entropy', 830, 340, 'lg tc', 1); const a = s.g(cell(1, 14), { 2: {} }), c = s.g('<path class="s c" d="M0,-17L15,0L0,17L-15,0Z"/>', { 2: {} }), T = [['ta', 420], ['tc', 340]].map(([k, y]) => s.g(`<text class="lg ${k}"></text>`, { 2: { x: 1040, y } }).firstElementChild), B = grid(10, 1005, 215, 5, 56).map((p) => { const e = s.g(`${cell(1, 20)}${cell(0, 20)}`, { 0: p }); return e.children; });
      const ctl = s.html(`<p class="ctl" style="left:830px;top:500px">${range('p', 'Circles', 0, 10, 5, 1, 230)}</p>`), input = ctl.querySelector('input'); free(input); const go = () => { const p = input.value / 10; [[a, G], [c, H]].forEach(([e, f]) => { e.style.transition = 'opacity .5s'; e.style.transform = `translate(${g.X(p)}px,${g.Y(f(p))}px)`; }); T[0].textContent = G(p).toFixed(2); T[1].textContent = H(p).toFixed(2); B.forEach(([o, q], i) => { o.style.opacity = i < input.value ? 1 : 0; q.style.opacity = i < input.value ? 0 : 1; }); }; input.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === 2 ? '' : 'hidden'; input.value = 5; go(); });
    },
  });

  S.push({
    id: 'three-measures-agree', title: 'App example: the three measures agree', steps: 4,
    say: ['Back to the three apps. Is the first question the age or the gender?', 'Accuracy: 5 of 6 for the age, and 4 of 6 for the gender.', 'Gini: 0.611 before. The gain is 0.389 for the age, and 0.167 for the gender.', 'Entropy: 1.459 before. The gain is 1 for the age, and 0.541 for the gender.'],
    notes: 'Now we use the three measures on the first problem. With the age, one side is clean and the other side has two of one app and one of another. All three measures choose the age, so the tree is the same. Usually they agree. But accuracy has the problem that we saw, so in practice we use Gini or entropy. Notice that the entropy before the split is above one, because we have three classes.',
    draw(s) {
      [['Age?', 620, [0, 0, 0], [1, 2, 1]], ['Gender?', 1000, [0, 1, 1], [2, 0, 0]]].forEach(([t, x, l, r]) => { s.t(t, x, 175, 'lg m'); [...l, ...r].forEach((v, i) => s.g(app(v, .62), { 0: { x: x + (i - 2.5) * 44 + (i > 2 ? 16 : -16), y: 225 } })); });
      [['accuracy', '5 / 6', '4 / 6', ''], ['Gini gain', '0.389', '0.167', 'ta'], ['information gain', '1.000', '0.541', 'tc']].forEach(([t, a, b, c], i) => { const y = 335 + i * 105; s.t(t, 60, y, `lg ${c}`, i + 1); s.t(a, 620, y, 'lg m', i + 1); s.t(b, 1000, y, 'lg m dim', i + 1); });
    },
  });
})();
