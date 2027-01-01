/* Recall and precision, then the F-score. */
(() => {
  const S = window.SCENES, { mini, pct, col, fr, lines, matrix } = CP, { range, free, glide, choice } = Plot;
  const row = (x, y, w, h, c) => `<path class="s n ${c}" style="stroke-width:7" d="M${x},${y}h${w}v${h}h${-w}z"/>`;

  S.push({
    part: 'Two scores', icon: '<path class="s n sl" style="stroke-width:4" d="M-36,-36H36V36H-36ZM0,-36V36M-36,0H36"/><path class="s n sa" style="stroke-width:7" d="M-36,-36H36V0H-36Z"/>', lead: 'The table is complete, but we want one number for each kind of mistake.',
    id: 'recall', title: 'Recall: how many positives did we find?', steps: 4,
    say: ['Look only at the first row: all the people who are really sick.', 'Recall is the part of them that the model found.', 'For the fast test: 0 / (0 + 10) = 0.', 'The accuracy said 99%, but the recall says 0%. Now we see the problem.'],
    notes: 'Build the formula from the words. On top, the positives that we predicted correctly, so the true positives. Below, everything with a positive label. In the row there are the true positives and the false negatives. The word recall means that we call the positives back, and we ask how many of them came. The fast test had 99 percent accuracy, and its recall is zero. This is the number that the seller did not tell us.',
    draw(s) {
      const m = matrix(s, { x: 210, y: 270, w: 190, h: 125, rows: ['sick', 'healthy'], cols: ['“sick”', '“healthy”'], big: 'lg' }); m.set([0, 10, 0, 990]); s.g(row(216, 276, 368, 113, 'sa'), { 0: {} }); m.T.slice(2).forEach((e) => { e.style.opacity = .35; });
      const f = s.html(`<div class="fill both math" style="position:absolute;left:690px;top:215px;width:540px"><p><span>recall = ${fr('TP', 'TP + FN')}</span></p><p><span>= ${fr('0', '0 + 10')} = ${col('b', '0')}</span></p></div>`); s.on((n) => { f.children[0].style.opacity = n > 0 ? 1 : 0; f.children[1].style.opacity = n > 1 ? 1 : 0; }); s.t('accuracy 99%', 700, 520, 'lg', 3); s.t('recall 0%', 1030, 520, 'lg tb', 3);
    },
  });

  S.push({
    id: 'precision', title: 'Precision: can we trust a “positive”?', steps: 4,
    say: ['Now look only at the first column: all the emails that the model called spam.', 'Precision is the part of them that really is spam.', 'For the spam model: 30 / (30 + 5) = 85.7%.', 'So when this model says “spam”, it is right about 6 times out of 7.'],
    notes: 'Again, build it from the words. On top, the true positives. Below, everything that we predicted as positive, so the true positives and the false positives. Recall reads the row, and precision reads the column. A small correction: my old slide says 86.7 percent, but thirty divided by thirty-five is 85.7. And if a model never says positive, as our fast test, the precision is zero divided by zero, so it is not defined.',
    draw(s) {
      const m = matrix(s, { x: 210, y: 270, w: 190, h: 125, rows: ['spam', 'ham'], cols: ['“spam”', '“ham”'], big: 'lg' }); m.set([30, 10, 5, 55]); s.g(row(216, 276, 178, 238, 'sa'), { 0: {} }); [1, 3].forEach((i) => { m.T[i].style.opacity = .35; });
      const f = s.html(`<div class="fill both math" style="position:absolute;left:690px;top:215px;width:540px"><p><span>precision = ${fr('TP', 'TP + FP')}</span></p><p><span>= ${fr('30', '30 + 5')} = ${col('a', '85.7%')}</span></p></div>`); s.on((n) => { f.children[0].style.opacity = n > 0 ? 1 : 0; f.children[1].style.opacity = n > 1 ? 1 : 0; });
    },
  });

  S.push({
    id: 'recall-or-precision', title: 'Recall or precision: what is different?', steps: 4,
    say: ['The two formulas are almost the same. Only one word below the line changes.', 'Recall goes down with false negatives: sick people that we missed.', 'Precision goes down with false positives: good emails in the spam folder.', 'So the coronavirus model needs a high recall, and the spam model needs a high precision.'],
    notes: 'Put them next to each other and look for the difference. The false negatives are in the recall, and the false positives are in the precision. So each metric watches one kind of mistake. We said that the false negative is the bad one for the patients, so there we follow the recall. For the emails the false positive is the bad one, so there we follow the precision.',
    draw(s) {
      lines(s, [[`recall = ${fr('TP', `TP + ${col('c', 'FN')}`)}`, 0, 99, 'watches the missed positives'], [`precision = ${fr('TP', `TP + ${col('c', 'FP')}`)}`, 0, 99, 'watches the false alarms']]);
      s.g(Pic.person('a'), { 1: { x: 120, y: 470, k: 1.3 } }); s.t('patients: high recall', 190, 482, 'lg', 1); s.g(Pic.mail(40, 28, 'b'), { 2: { x: 690, y: 468, k: 1.2 } }); s.t('emails: high precision', 770, 482, 'lg', 2);
    },
  });

  const THREE = [['Everybody is healthy', [0, 10, 0, 990]], ['Everybody is sick', [10, 0, 990, 0]], ['A useful model', [9, 1, 45, 945]]];
  S.push({
    id: 'recall-is-not-enough', title: 'Recall alone: easy to cheat', steps: 4,
    say: ['Is recall enough for the patients? This model tells everybody: you are sick!', 'It finds all the sick people, so the recall is 100%. But the hospital is full of healthy people.', 'The precision shows it: 10 / 1000 = 1%. So we always need both numbers.', 'Compare three models.'],
    notes: 'This is the question that many students miss. If I care only about recall, I can say positive to everybody, and I get one hundred percent. Then there is no place in the hospital for the people who are really sick. So we need the two numbers together, and we give more importance to one of them. The useful model finds nine of the ten sick people and sends 45 healthy people to a second test. Its accuracy is lower than the accuracy of the fast test, but it is much better. These numbers are invented.',
    draw(s) {
      const m = matrix(s, { x: 210, y: 260, w: 190, h: 120, rows: ['sick', 'healthy'], cols: ['“sick”', '“healthy”'], big: 'lg' }), T = ['recall', 'precision', 'accuracy'].map((t, i) => { const k = [1, 2, 3][i]; s.t(t, 700, 220 + i * 90, 'lg', k); return s.g(`<text class="xl ${['ta', 'tc', ''][i]}" style="font-size:64px"></text>`, { [k]: { x: 940, y: 226 + i * 90 } }).firstElementChild; });
      const ctl = s.html(`<p class="ctl" style="left:60px;top:550px">${THREE.map(([t]) => `<button type="button">${t}</button>`).join('')}</p>`), go = (i) => { mark(i); const [tp, fn, fp, tn] = THREE[i][1]; m.set(THREE[i][1]); T[0].textContent = pct(tp / (tp + fn)); T[1].textContent = tp + fp ? pct(tp / (tp + fp)) : '0 / 0'; T[2].textContent = pct((tp + tn) / 1000, i === 2 ? 1 : 0); }, mark = choice(ctl, go); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; go(1); });
    },
  });

  /* ---- F-score ---- */
  const har = (r, p, b = 1) => (r + p ? (1 + b * b) * p * r / (b * b * p + r) : 0);
  /* A line from 0% to 100% with recall and precision on it. */
  const ruler = (s, y = 330) => { const X = (v) => 110 + v * 1000; s.g(`<path class="s n sl" style="stroke-width:5" d="M${X(0)},${y}H${X(1)}"/>${[0, .25, .5, .75, 1].map((t) => `<path class="s n sl" d="M${X(t)},${y - 9}v18"/><text class="m dim" x="${X(t)}" y="${y + 46}">${pct(t)}</text>`).join('')}`); const put = (cls, t, up, k, low = 0) => { const e = s.g(`<circle class="${cls}" r="17"/><path class="s n sl" d="M0,${up ? -20 : 62}V${up ? -48 : 82 + low}"/><text class="lg m ${cls.replace('solid-', 't')}" y="${up ? -64 : 122 + low}">${t}</text>`, k); let last = 0; const [stem, name] = [...e.children].slice(1), at = (v) => { last = v; e.style.transition = 'opacity .5s'; e.style.transform = `translate(${X(v)}px,${y}px)`; }; s.on(() => at(last));
    // When two names would meet: lift one of them, or hide the line that goes through the other.
    at.lift = (d) => { stem.setAttribute('d', `M0,-20V${-48 - d}`); name.setAttribute('y', -64 - d); }; at.line = (on) => { stem.style.opacity = on ? 1 : 0; }; return at; }; return { X, put }; };
  S.push({
    part: 'F-score', icon: '<path class="s n sl" style="stroke-width:5" d="M-46,10H46"/><circle class="solid-a" cx="-34" cy="10" r="9"/><circle class="solid-a" cx="34" cy="10" r="9"/><path class="solid-c" d="M-14,-4l-11,-20h22z"/>', lead: 'We need both numbers. Can we join them into one?',
    id: 'the-average-hides', title: 'F1 score: the average hides a problem', steps: 5,
    say: ['A model has recall 50% and precision 100%.', 'The normal average is 75%. It looks good, but this model misses half of the sick people!', 'The harmonic mean is 67%. It is closer to the smaller number.', 'With recall 10% and precision 90%, the average is 50%, but the harmonic mean is only 18%.', 'Move both numbers. The harmonic mean is high only when both are high.'],
    notes: 'The first idea for one number is the average. The problem is that a very good number can hide a bad one. The harmonic mean is also a value between the two, but it stays near the smaller one. So if one of them is bad, the result is bad, and we notice it. The harmonic mean of recall and precision is called the F1 score. Let a student put one of the numbers at zero and see what happens.',
    draw(s) {
      const { put } = ruler(s, 310), r = put('solid-a', 'recall', true, { 0: {} }), p = put('solid-a', 'precision', true, { 0: {} }), a = put('solid-b', 'average', false, { 1: {} }), h = put('solid-c', 'F1', false, { 2: {} }, 46), v1 = s.g('<text class="lg tb"></text>', { 1: { x: 100, y: 545 } }).firstElementChild, v2 = s.g('<text class="lg tc"></text>', { 2: { x: 480, y: 545 } }).firstElementChild;
      const ctl = s.html(`<p class="ctl" style="left:60px;top:590px">${range('r', 'Recall', 0, 1, .1, .01, 260)}${range('p', 'Precision', 0, 1, .9, .01, 260)}</p>`), I = [...ctl.querySelectorAll('input')], cur = [.5, 1], draw = () => { const [x, y] = cur; r(x); p(y); a((x + y) / 2); h(har(x, y)); r.lift(Math.abs(x - y) < .17 ? 50 : 0); r.line(Math.abs(x - y) > .095); h.line(Math.abs((x + y) / 2 - har(x, y)) > .08); v1.textContent = `average ${pct((x + y) / 2)}`; v2.textContent = `F1 ${pct(har(x, y))}`; };
      I.forEach((e, i) => { free(e); e.addEventListener('input', () => { cur[i] = +e.value; draw(); }); }); s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; s.say.style.maxWidth = ''; const to = n > 2 ? [.1, .9] : [.5, 1]; I.forEach((e, i) => { e.value = to[i]; }); glide(s, cur, to, 1400, draw, instant); });
    },
  });

  S.push({
    id: 'f1-formula', title: 'F1 score: the harmonic mean', steps: 4,
    say: ['The harmonic mean of two numbers a and b.', 'For 1 and 9, the average is 5, but the harmonic mean is 1.8.', 'With precision and recall, this is the F1 score.', 'Our spam model: recall 75%, precision 85.7%, so F1 = 80%.'],
    notes: 'Take the simple numbers first. Two times one times nine is eighteen, divided by ten is 1.8. This is much closer to one than to nine. Then the spam model. The recall is thirty of forty, so 75 percent. The precision is thirty of thirty-five. The F1 score is eighty percent. In most problems the two classes have the same importance for us, and then F1 is the normal choice.',
    draw(s) { lines(s, [[`harmonic mean = ${fr('2 a b', 'a + b')}`, 0, 2], [`${fr('2 · 1 · 9', '1 + 9')} = ${col('c', '1.8')}`, 1, 2], [`${col('c', 'F1')} = ${fr('2 P R', 'P + R')}`, 2], [`${fr('2 · 0.857 · 0.75', '0.857 + 0.75')} = ${col('c', '0.80')}`, 3]]); },
  });

  S.push({
    id: 'f-beta', title: 'F-beta score: say what matters more', steps: 5,
    say: ['For the patients recall matters more, and for the emails precision does. A number β sets the balance.', 'Recall 10%, precision 90%. With β = 1 both have the same weight: 18%.', 'With β = 10, recall matters more. The score moves to the recall: 10%.', 'With β = 0.1, precision matters more. The score moves to the precision: 83%.', 'Choose β yourself.'],
    notes: 'F-beta is the general formula, and F1 is the special case with beta equal to one. If beta is larger than one, the recall is stronger. If it is smaller than one, the precision is stronger. You do not need to remember this from the formula. Look where the score goes. Ten and 0.1 are extreme values, chosen to make the effect clear. In practice people use F2 when recall matters more, and F0.5 when precision matters more.',
    draw(s) {
      const box = s.html(`<div class="fill both math" style="position:absolute;left:60px;top:128px"><p><span>${col('c', 'F<sub>β</sub>')} = ${fr('(1 + β²) · P · R', 'β² · P + R')}</span></p></div>`); void box; const { put } = ruler(s, 390); put('solid-a', 'recall', true, { 1: {} })(.1); put('solid-a', 'precision', true, { 1: {} })(.9); const f = put('solid-c', 'F-beta', false, { 1: {} }), v = s.g('<text class="lg tc"></text>', { 1: { x: 760, y: 200 } }).firstElementChild, u = s.g('<text class="lg"></text>', { 1: { x: 760, y: 255 } }).firstElementChild;
      const ctl = s.html(`<p class="ctl" style="left:60px;top:570px">${range('b', 'β', -1, 1, 0, .05, 420)}</p>`), input = ctl.querySelector('input'); free(input); const cur = [0], draw = () => { const b = 10 ** cur[0], x = har(.1, .9, b); f(x); v.textContent = `β = ${+b.toPrecision(2)}`; u.textContent = `score ${pct(x)}`; }; input.addEventListener('input', () => { cur[0] = +input.value; draw(); }); s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; const t = [0, 0, 1, -1, 0][n]; input.value = t; glide(s, cur, [t], 1500, draw, instant); });
    },
  });
})();
