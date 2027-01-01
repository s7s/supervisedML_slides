/* Cleaning the data, and turning columns into features. */
(() => {
  const S = window.SCENES, { R, cell, at, mono, code, word, share, ICON } = ML, { choice, range, free } = Plot;

  S.push({
    part: 'Clean', icon: ICON.clean, next: 'Next: clean the data', lead: 'We know our data. Now we fix the holes in it.',
    id: 'missing-values', title: 'Missing values: three columns, three decisions', steps: 4, tight: true,
    say: ['We count the empty places in each column. There are 891 rows.', 'Cabin is empty for 77% of the passengers. We drop the column.', 'Age is empty for 20%. We fill the holes with the median age, 28.', 'Embarked is empty for only 2 people. We give them a new value: U, unknown.'],
    notes: 'I use a different solution for each column, so that you see the possible ways. Cabin is missing too much, so we drop it. For the age we can fill with the mean or with the median. For Embarked I could take the most common value, but here I make a new class with the name U. There is no rule that is always right. You choose the way that is good for your data. Axis 1 in drop means a column, and axis 0 means a row.',
    draw(s) {
      code(s, 'raw_data.isna().sum()', 60, 150); [['Cabin', 687, 'Drop the column', "raw_data.drop('Cabin', axis=1)"], ['Age', 177, 'Fill with the median', "clean_data['Age'].fillna(median_age)"], ['Embarked', 2, 'Add a new value: U', "clean_data['Embarked'].fillna('U')"]].forEach(([t, n, d, c], i) => {
        const y = 235 + i * 125, w = 400; s.t(t, 60, y, 'lg'); s.g(`<rect class="solid-a" width="${w}" height="30" rx="5"/><rect class="s b" x="${w - Math.max(4, w * n / 891)}" width="${Math.max(4, w * n / 891)}" height="30" rx="5"/>`, { 0: { x: 60, y: y + 18 } }, { d: i * 80 }); s.t(`${n} missing`, 480, y + 42, 'bold tb'); s.t(d, 680, y, 'lg', i + 1); code(s, c, 680, y + 42, i + 1, 99, 'sm ta');
      });
    },
  });

  S.push({
    id: 'mean-or-median', title: 'Missing values: mean or median?', steps: 3,
    say: ['Seven tickets and their prices. The mean and the median are close.', 'One ticket is very expensive. The mean runs after it, but the median stays.', 'Drag the last ticket. If there are outliers, fill with the median.'],
    notes: 'Both ways are correct. But if you have outliers, the mean is not the best choice, because one large value pulls it. The median is only the value in the middle, so it does not care how far the outlier is. If you do not have outliers, the mean is also good.',
    draw(s) {
      const V = [8, 10, 13, 16, 20, 26], g = Plot.axes(s, { x: 90, y: 200, w: 1080, h: 270, xs: [0, 105], ys: [0, 1], xt: [0, 20, 40, 60, 80, 100], xl: '' }); s.t('price of the ticket', 1170, 545, 'sm e dim'); const line = (cls, y, tc, side) => { const e = s.g(`<path class="s n ${cls}" style="stroke-width:6" d="M0,0V${465 - y}"/><text class="lg ${side ? '' : 'm'} ${tc}" ${side ? 'x="14" y="32"' : 'y="-14"'}></text>`); e.style.transition = 'none'; return (v, t) => { e.style.transform = `translate(${g.X(v)}px,${y}px)`; e.lastChild.textContent = t; }; }, mean = line('sb', 275, 'tb', 1), med = line('sa', 190, 'ta');
      V.forEach((v) => s.g(cell(1, 15), { 0: { x: g.X(v), y: 440 } })); const last = s.g('<circle fill="transparent" r="46"/><path class="s c" d="M0,-22L20,0L0,22L-20,0Z"/>'); last.style.transition = 'none'; let v = 30;
      const put = () => { last.style.transform = `translate(${g.X(v)}px,440px)`; const all = [...V, v].sort((a, b) => a - b), m = all.reduce((a, b) => a + b) / 7; mean(m, `mean ${m.toFixed(0)}`); med(all[3], `median ${all[3].toFixed(0)}`); }; s.drag(last, (x) => { if (s.step < 2) return; v = Math.max(1, Math.min(103, (x - 90) / 1080 * 105)); put(); });
      s.on((n, instant) => { const c = [v]; Plot.glide(s, c, [[30, 100, 65][n]], 1000, () => { v = c[0]; put(); }, instant); });
    },
  });

  S.push({
    id: 'missing-can-help', title: 'Missing values can tell you something', steps: 3,
    say: ['Why is a cabin missing? Maybe the reason is important.', 'With a known cabin, 67% survived. Without one, only 30%.', 'So before we drop the column, we can keep one bit: is the cabin known?'],
    notes: 'I dropped the column because so many values are missing. Somebody told me once that a missing cabin may mean people who did not have their own cabin. In our data, most of the known cabins are in first class. So the fact that the value is missing gives information. In a real project, always ask why a value is missing. I do not use this new column in the rest of the lecture. Try it at home, and see if the model gets better.',
    draw(s) {
      [[1, 'cabin known', 204], [0, 'cabin missing', 687]].forEach(([k, t, n], i) => { const v = Math.round(share(R.filter((d) => d.k === k))), x = 330 + i * 500; s.g(k ? '<path class="s a" d="M-60,-70H60V70H-60Z"/><circle class="ink" cx="38" cy="4" r="7"/><text class="bold m" y="-22">C85</text>' : '<path class="s n dash" d="M-60,-70H60V70H-60Z"/><text class="xl m tb" y="32">?</text>', { 0: { x, y: 235 } }); s.t(t, x, 350, 'bold m'); s.t(`${n} people`, x, 388, 'sm m dim'); s.t(`${v}%`, x, 490, `xl m ${k ? 'ta' : 'tb'}`, 1); s.t('survived', x + 100, 485, '', 1); }); code(s, "clean_data['HasCabin'] = raw_data['Cabin'].notna()", 60, 570, 2);
    },
  });

  S.push({
    id: 'check-and-save', title: 'Clean data: look again, then save', steps: 3, tight: true,
    say: ['Count the missing values again. Now every column has zero.', 'Look at some rows with your own eyes.', 'Save the clean table, so that you do not start from zero next time.'],
    notes: 'After each stage, look at the data and make sure that it is as you expect. Then save it. If something goes wrong later, you start from this file and not from the beginning. We write index equals False, because without it pandas adds one more column with the row numbers.',
    draw(s) {
      code(s, 'clean_data.isna().sum()', 60, 150); ['PassengerId', 'Survived', 'Pclass', 'Name', 'Sex', 'Age', 'SibSp', 'Parch', 'Ticket', 'Fare', 'Embarked'].forEach((t, i) => s.g(`<text class="sm" ${mono}>${t}</text><text class="sm bold ta e" x="260">0</text>`, { 0: { x: 60, y: 200 + i * 34 } }, { d: i * 40 }));
      code(s, 'clean_data.head()', 485, 150, 1); [['Name', 'Sex', 'Age', 'Embarked'], ['Braund', 'male', '22', 'S'], ['Cumings', 'female', '38', 'C'], ['Heikkinen', 'female', '26', 'S']].forEach((r, j) => r.forEach((t, i) => s.t(t, [485, 685, 855, 985][i], 205 + j * 44, j ? '' : 'bold', 1)));
      code(s, "clean_data.to_csv('clean.csv', index=False)", 485, 430, 2); s.g(`${ICON.data}<text class="bold" x="62" y="10">clean.csv</text>`, { 2: { x: 530, y: 510, k: 1.2 } });
    },
  });

  /* ---- Features ---- */
  const PORT = { S: ['Southampton', 644, 217], C: ['Cherbourg', 168, 93], Q: ['Queenstown', 77, 30] };
  S.push({
    part: 'Features', icon: ICON.prepare, next: 'Next: build the features', lead: 'The table is clean. But a model understands only numbers.',
    id: 'why-not-numbers', title: 'Text to numbers: why not 1, 2, 3?', steps: 3, tight: true,
    say: ['The port is text: S, C or Q. The first idea is to write 1, 2 and 3.', 'Now a linear model sees an order, and it can draw only one straight line.', 'Change the order, and the line changes. The order is our invention, not a fact.'],
    notes: 'If I write one, two, three, I say that the third port is larger than the second. This is not true. There is nothing that says that one port is more than another. A linear model uses this order. For it, either the first port is the most dangerous and the last one is the safest, or the opposite. It cannot say that the middle one is the best. So I gave the model something wrong. Trees suffer less, because they can cut the numbers many times, but the order is still not real.',
    draw(s) {
      const g = Plot.axes(s, { x: 110, y: 150, w: 700, h: 360, xs: [.5, 3.5], ys: [0, 70], yt: [20, 40, 60], xt: [1, 2, 3], yl: '% survived' }), pts = Object.entries(PORT).map(([k, [t, n, v]]) => { const e = s.g(`<circle class="s a" r="${10 + Math.sqrt(n) * .8}"/><text class="bold m" y="9">${k}</text>`); return { k, e, n, v: 100 * v / n }; }), L = g.line('sb', { 1: {} }, 'stroke-width:7'), T = word(s, 870, 200, 'lg');
      Object.entries(PORT).forEach(([k, [t]], i) => s.t(`${k}: ${t}`, 870, 270 + i * 44, '')); const ctl = s.html('<div class="ctl" style="left:870px;top:440px;flex-direction:column;align-items:flex-start"><button type="button">S, C, Q = 1, 2, 3</button><button type="button">C, S, Q = 1, 2, 3</button><button type="button">Q, S, C = 1, 2, 3</button></div>'), O = ['SCQ', 'CSQ', 'QSC'];
      const go = (i) => { const o = O[i], W = pts.reduce((a, p) => a + p.n, 0), X = (p) => o.indexOf(p.k) + 1, mx = pts.reduce((a, p) => a + p.n * X(p), 0) / W, my = pts.reduce((a, p) => a + p.n * p.v, 0) / W, m = pts.reduce((a, p) => a + p.n * (X(p) - mx) * (p.v - my), 0) / pts.reduce((a, p) => a + p.n * (X(p) - mx) ** 2, 0); pts.forEach((p) => { p.e.style.transform = `translate(${g.X(X(p))}px,${g.Y(p.v)}px)`; }); L.set(m, my - m * mx); T.textContent = `${o[0]} < ${o[1]} < ${o[2]}?`; }, mark = choice(ctl, go);
      s.on((n) => { ctl.style.visibility = n === 2 ? '' : 'hidden'; mark(0); go(0); });
    },
  });

  S.push({
    id: 'one-hot-encoding', title: 'One-hot encoding: one column for each value', steps: 4,
    say: ['Four passengers, and the port of each one.', 'We make three columns: one for C, one for Q and one for S.', 'Write 1 in the right column, and 0 in the others. Now there is no order.', 'Pandas does it in one line. We do the same for Sex and Pclass.'],
    notes: 'This is one-hot encoding. Every value has its own column with zero or one. With the U value of the two people, we have four columns for the port. The function get_dummies makes the new columns, gives them names, and removes the old column. In new versions of pandas you see True and False, and the models read them as one and zero. In a real product, use the OneHotEncoder of scikit-learn, because it remembers the columns. If a new passenger arrives, get_dummies makes only the columns that it sees.',
    draw(s) {
      const P = ['Q', 'S', 'C', 'S'], X = { C: 640, Q: 820, S: 1000 }; s.t('Embarked', 330, 190, 'bold m'); s.pen('M60,212H1100', 0, 'sl'); P.forEach((p, i) => { const y = 270 + i * 70; s.g(Pic.person('c'), { 0: { x: 110, y: y - 12, k: .7 } }); s.t(p, 330, y, 'lg m ta'); ['C', 'Q', 'S'].forEach((c, j) => s.g(`<text class="lg m ${c === p ? 'tc' : 'dim'}">${c === p ? 1 : 0}</text>`, { 2: { x: X[c], y } }, { d: i * 120 + j * 40 })); }); ['C', 'Q', 'S'].forEach((c, j) => s.t(`Port ${c}`, X[c], 190, 'bold m tc', 1)); s.pen('M420,365H530M514,352L530,365L514,378', 1, 'sl'); code(s, "pd.get_dummies(data, columns=['Embarked', 'Sex', 'Pclass'])", 60, 570, 3);
    },
  });

  S.push({
    id: 'binning-the-age', title: 'Binning: cut the age into groups', steps: 3, tight: true,
    say: ['Is a child of 4 different from a child of 5? For our problem, not really.', 'So we cut the age every ten years. A small difference disappears.', 'Each group becomes a column, with one-hot encoding.'],
    notes: 'Binning means that I cut a number into ranges. There are two reasons. First, I am not interested in small differences, like three years or three years and a half, so I make the problem easier for the model. Second, the order of the ages is not the best thing here, and we see it on the next slide. The function is pd.cut. The first group is from zero to ten, and ten is inside it.',
    draw(s) {
      code(s, "pd.cut(data['Age'], bins=[0, 10, 20, 30, 40, 50, 60, 70, 80])", 60, 150, 1); const X = (a) => 80 + a * 13.8; s.g(`<path class="s n sl" style="stroke-width:6" d="M${X(0)},330H${X(80)}"/>`); [0, 10, 20, 30, 40, 50, 60, 70, 80].forEach((a, i) => { s.t(a, X(a), 385, 'sm m dim'); s.pen(`M${X(a)},205V350`, 1, 'sc'); if (a < 80) s.g('<rect class="fc" y="205" height="125" width="138" style="opacity:.6"/>', { 1: { x: X(a) } }, { d: i * 60 }); });
      [[4, 'a'], [5, 'a'], [22, ''], [38, 'c'], [64, 'b']].forEach(([a, c], i) => { s.g(`${Pic.person(c)}<text class="bold m" y="-54">${a}</text>`, { 0: { x: X(a) + (i === 0 ? -18 : i === 1 ? 22 : 0), y: 296, k: .85 } }); }); ['0–10', '10–20', '20–30', '30–40', '40–50', '50–60', '60–70', '70–80'].forEach((t, i) => s.t(t, X(i * 10 + 5), 445, 'sm bold m tc', 2)); [[0, 'a child of 4'], [3, 'a man of 38']].forEach(([k, t], j) => { for (let i = 0; i < 8; i++) s.t(+(i === k), X(i * 10 + 5), 505 + j * 58, i === k ? 'lg m ta' : 'lg m dim', 2); });
    },
  });

  const MEN = R.filter((d) => !d.f && d.a !== null);
  S.push({
    id: 'why-bins-help', title: 'Binning: when a straight line is not enough', steps: 4, tight: true,
    say: ['Only the men. A straight line says: a little fewer survivors with every year.', 'But the real groups are different. The boys survived, and then it is almost flat.', 'With groups, even a linear model can learn this shape.', 'Change the size of a group. Too small gives noise, too large hides the boys.'],
    notes: 'If I give the age as one number, a linear model thinks that the chance goes only up or only down with the age. The real relation is not a line. When I give it groups, the model can learn one weight for each group. For trees this is not necessary, because a tree chooses its own cuts, and cutting before can also lose information. So binning is a tool, not a rule. Compare on the validation data.',
    draw(s) {
      const g = Plot.axes(s, { x: 110, y: 150, w: 1050, h: 370, xs: [0, 80], ys: [0, 80], xt: [10, 20, 30, 40, 50, 60, 70, 80], yt: [20, 40, 60] }); s.t('% of men who survived', 110, 136, 'sm dim'); s.t('age', 1220, 552, 'sm e dim'); const box = s.g('<path class="fa" style="stroke:var(--a);stroke-width:3"/>', { 1: {} }).firstElementChild, L = g.line('sb', { 0: {}, 2: { o: .35 } }, 'stroke-width:7'); L.set(...Plot.fit(MEN.map((d) => [d.a, 100 * d.s])));
      const ctl = s.html(`<div class="ctl" style="left:640px;top:170px">${range('w', 'Years in a group', 2, 40, 10, 1, 280)}</div>`), w = ctl.querySelector('input'), N = word(s, 640, 260, 'lg ta', { 3: {} }); free(w); const go = () => { const W = +w.value; let d = ''; for (let a = 0; a < 80; a += W) { const G = MEN.filter((m) => m.a > a && m.a <= a + W); if (G.length) d += `M${g.X(a)},${g.Y(0)}V${Math.max(g.Y(80), g.Y(share(G)))}H${g.X(Math.min(80, a + W))}V${g.Y(0)}Z`; } box.setAttribute('d', d); N.textContent = `${Math.ceil(80 / W)} groups`; }; w.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; w.value = 10; go(); });
    },
  });

  S.push({
    id: 'drop-columns', title: 'Feature selection: which columns should go?', steps: 3,
    say: ['Which of these columns cannot help with a new passenger?', 'The number, the name and the ticket are different for almost everybody.', 'A model can remember them, but it learns nothing. So we drop them.'],
    notes: 'These columns have no relation with the question if the person survived. If I keep them, a bad model can remember something in them. Then in the test data it finds values that it does not know, and it fails. They also cost more time. To be fair, a name can hide information, for example the title Master for a boy. If you want to use it, take the title out of the name as a new feature.',
    draw(s) {
      const out = { PassengerId: 1, Name: 1, Ticket: 1 }, L = ['Pclass', 'PassengerId', 'Sex', 'Name', 'Age', 'SibSp', 'Ticket', 'Parch', 'Fare', 'Embarked']; L.forEach((t, i) => { const x = 170 + (i % 5) * 235, y = 230 + Math.floor(i / 5) * 120; s.g(`<text class="bold m ${out[t] ? '' : ''}" ${mono}>${t}</text>`, { 0: { x, y }, ...(out[t] ? { 2: { y: y + 130, o: 0, r: 12 } } : {}) }); if (out[t]) s.pen(`M${x - t.length * 9},${y - 9}H${x + t.length * 9}`, 1, 'sb', 2).style.strokeWidth = 7; }); code(s, "data.drop(['Name', 'Ticket', 'PassengerId'], axis=1)", 60, 500, 2);
    },
  });

  const F = { Sex: (d) => [d.f], Pclass: (d) => [d.c], Age: (d) => [d.a === null ? 28 : d.a], Family: (d) => [d.b, d.p], Fare: (d) => [d.m], Embarked: (d) => ['C', 'Q', 'S'].map((e) => +(d.e === e)), PassengerId: (d) => [R.indexOf(d)] }, KEYS = Object.keys(F), TR = R.filter((d) => d.part === 't'), VA = R.filter((d) => d.part === 'v');
  S.push({
    id: 'choose-the-columns', title: 'Feature selection: choose the columns yourself', steps: 4, tight: true,
    say: ['A deep tree with only the passenger number: 94% in training, but bad on new people.', 'Now only the sex. One column, and it already works on new people.', 'All the useful columns, and a small tree. This is better again.', 'Choose the columns and the depth. Watch the validation bar.'],
    notes: 'The tree is really trained here, each time you change something. With only the passenger number, the tree remembers almost every person, so the training accuracy is 94 percent. Without a limit on the depth it is 100 percent. On the validation data it is worse than saying that everybody died. This is overfitting on a useless feature. Let the students choose columns and see which combination gives the best validation result. Then ask: what happens if we try a hundred combinations? We start to overfit the validation data, and this is why we keep a test set.',
    draw(s) {
      const W = 7, X0 = 330, bar = (t, y, cls) => { s.t(t, 60, y + 14, 'lg'); return [s.g(`<rect class="fa" x="${X0}" y="${y - 22}" width="${100 * W}" height="44" rx="6" style="opacity:.35"/><rect class="${cls}" x="${X0}" y="${y - 22}" height="44" rx="6"/>`).lastElementChild, word(s, X0 + 100 * W + 20, y + 14, 'lg')]; }, A = bar('training', 200, 'solid-a'), B = bar('validation', 285, 'solid-b'); s.g(`<path class="s n dash" d="M${X0 + 60.7 * W},165V325"/>`); s.t('baseline 61%', X0 + 60.7 * W, 355, 'sm m dim');
      const ctl = s.html(`<div class="ctl" style="left:60px;top:395px;width:min(1160px,100%);flex-wrap:wrap;gap:14px 30px">${KEYS.map((k) => `<button type="button">${k}</button>`).join('')}${range('d', 'Depth', 1, 30, 3, 1, 220)}</div>`), bs = [...ctl.querySelectorAll('button')], d = ctl.querySelector('input'), I = word(s, 60, 540, 'dim'); free(d); let on = [0];
      const go = () => { bs.forEach((b, i) => b.setAttribute('aria-pressed', on.includes(i))); const f = (p) => on.flatMap((i) => F[KEYS[i]](p)), acc = (L, t) => 100 * L.filter((p) => (Ens.ask(t, f(p)) > .5 ? 1 : 0) === p.s).length / L.length, t = on.length ? Ens.tree(TR.map(f), TR.map((p) => p.s), { depth: +d.value }) : { value: 0 }; [[A, acc(TR, t)], [B, acc(VA, t)]].forEach(([[r, w], v]) => { r.setAttribute('width', v * W); w.textContent = `${Math.round(v)}%`; }); I.textContent = `depth ${d.value}, columns: ${on.map((i) => KEYS[i]).join(', ') || 'none'}`; };
      bs.forEach((b, i) => b.addEventListener('click', () => { on = on.includes(i) ? on.filter((k) => k !== i) : [...on, i].sort(); go(); })); d.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; on = [[6], [0], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5]][n]; d.value = n ? 3 : 30; go(); });
    },
  });
  void at;
})();
