/* Welcome, a boundary between two classes, and the perceptron with its error. */
(() => {
  const S = (window.SCENES = []), { range, free, glide } = Plot;
  const mini = (v, n = 1) => v.toFixed(n).replace('-', '−'), step = (z) => (z >= 0 ? 1 : 0), sigma = (z) => 1 / (1 + Math.exp(-z)), score = ([a, b, c], [x, y]) => a * x + b * y + c;
  const col = (c, t) => `<span style="color:var(--${c})">${t}</span>`, fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  /* Aliens on a graph. A point is [x, y, 1 for happy or 0 for sad]. */
  const aliens = (s, g, pts, keys = { 0: {} }, k = .8, wait = 0) => pts.map(([x, y, l], i) => { const all = {}; for (const n in keys) all[n] = { x: g.X(x), y: g.Y(y), k, ...keys[n] }; return s.g(Pic.alien(l), all, { d: i * wait }); });
  /* What a point says. It hangs above or below the point. */
  const says = (s, text, x, y, keys, down) => { const w = text.length * 7.6 + 24, q = down ? -1 : 1; return s.g(`<path class="s" d="M${-w},${-88 * q}H${w}V${-44 * q}H12L0,${-28 * q}L-12,${-44 * q}H${-w}Z"/><text class="m bold" y="${-66 * q + 9}">${text}</text>`, Object.fromEntries(Object.entries(keys).map(([n, v]) => [n, { x, y, ...v }]))); };
  const lines = (s, rows) => { const box = s.html(`<div class="fill math">${rows.map(([t, , , note]) => `<p><span>${t}</span>${note ? `<small>${note}</small>` : ''}</p>`).join('')}</div>`); s.on((n) => rows.forEach(([, from, dim = 99], i) => { box.children[i].style.opacity = n < from ? 0 : n >= dim ? .4 : 1; })); };
  /* The sentences of the second planet, four points for comparing models, and a crowd that no line can separate. */
  const PLANET = [[1, 0, 0], [0, 2, 0], [1, 1, 0], [2, 1, 0], [1, 3, 1], [2, 2, 1], [3, 2, 1], [2, 3, 1]];
  const CROWD = [[.7, 1.2, 0], [1.3, 2.3, 0], [2.2, .7, 0], [2.9, 1.6, 0], [3.8, .6, 0], [.6, 2.6, 0], [4.6, 1, 1], [1.9, 1.5, 1], [1.1, 4.2, 1], [2.3, 3.4, 1], [3.2, 4.3, 1], [4.3, 3.1, 1], [5.2, 2.2, 1], [4.9, 4.2, 1], [2, 4.4, 1], [3.4, 2.7, 0], [5.5, .6, 0], [3.6, 3.6, 0]];
  const wrong = (w, pts) => pts.filter((p) => step(score(w, p)) !== p[2]), scoreError = (w, pts) => wrong(w, pts).reduce((t, p) => t + Math.abs(score(w, p)), 0) / pts.length;
  window.LG = { mini, step, sigma, score, col, fr, aliens, says, lines, PLANET, wrong, scoreError };
  const words = (n, w) => Array(n).fill(w);

  S.push({
    part: 'Welcome', intro: true, id: 'welcome', title: 'Logistic Regression', big: true, steps: 3,
    say: ['Lecture 4', 'Until now, our models answered with a number. Today the answer is a class.', 'We start with a hard yes or no. Then we build a model that can also say how sure it is.'],
    notes: 'We finished with regression models. Today and in the next lectures we work with classification. First we try to use what we already know, linear regression, and we see why it does not fit. Then we meet the perceptron, a simple model that says only yes or no. Then we make it better, and that is logistic regression.',
    draw(s) {
      const g = Plot.axes(s, { xs: [-6, 6], ys: [-.12, 1.1], x: 90, y: 200, w: 1100, h: 370, keys: { 0: { o: 0 } } }), c = g.curve('', { 1: {} }, 'stroke-width:7');
      const hard = (z) => (z >= 0 ? 1 : 0), cur = [0], draw = () => c.set((z) => hard(z) + (sigma(1.3 * z) - hard(z)) * cur[0]);
      [[-5.2, 0], [-3.9, 0], [-2.5, 0], [-1.2, 0], [1.3, 1], [2.6, 1], [3.9, 1], [5.1, 1]].forEach(([x, l]) => s.g(Pic.alien(l), { 0: { x: g.X(x), y: g.Y(.45), k: 1.25 }, 1: { y: g.Y(l), k: 1 }, 2: { y: g.Y(sigma(1.3 * x)) } }, { d: Math.abs(x) * 60 }));
      s.on((n, instant) => glide(s, cur, [n > 1 ? 1 : 0], 1500, draw, instant));
    },
  });

  S.push({
    part: 'Boundary', icon: '<path class="s n" style="stroke-width:5" d="M-42,28L42,-28"/><circle class="s a" cx="-20" cy="-18" r="12"/><rect class="s b" x="10" y="8" width="23" height="23" rx="3"/>', next: 'Today has seven topics', lead: 'First: how can a line separate two classes?',
    id: 'a-number-or-a-class', title: 'Classification: the answer is a class', steps: 3,
    say: ['A regression model answers with a number, such as the price of a house.', 'A classification model answers with a class: spam or not spam, dog or cat.', 'Both are supervised, because the training data has labels. Only the kind of label is different.'],
    notes: 'A quick reminder from the first lecture. If the label is a number, the problem is regression. If the label is a category, the problem is classification. Ask for more examples: will it rain tomorrow, is this a cat, how many people will come. Then ask whether we could use linear regression for classes as well, because it is the model we know best.',
    draw(s) {
      s.g(Pic.house(), { 0: { x: 200, y: 270, k: 1.8 } }); s.g('<path class="s n" d="M0,0H110m-15,-12l15,12l-15,12"/>', { 0: { x: 310, y: 270 } }); s.t('$250,000', 450, 286, 'lg ta', 0); s.t('regression', 900, 286, 'lg', 0);
      s.g(Pic.mail(44, 30), { 1: { x: 200, y: 450, k: 1.4 } }); s.g('<path class="s n" d="M0,0H110m-15,-12l15,12l-15,12"/>', { 1: { x: 310, y: 450 } }); s.t('spam', 450, 466, 'lg tb', 1); s.t('classification', 900, 466, 'lg', 1);
      s.t('a number', 900, 330, 'dim', 2); s.t('a class', 900, 510, 'dim', 2);
    },
  });

  const TUMOR = [[1, 0], [1.5, 0], [2, 0], [2.5, 0], [3, 1], [3.5, 1], [4, 1], [4.5, 1]], BIG = [14, 1], F1 = Plot.fit(TUMOR), F2 = Plot.fit([...TUMOR, BIG]), halfAt = ([m, b]) => (.5 - b) / m;
  const cell = (l) => (l ? '<path class="s b" d="M-15,-15H15V15H-15Z"/>' : '<circle class="s a" r="15"/>');
  S.push({
    id: 'a-line-for-classes', title: 'Linear regression: can it choose a class?', steps: 6,
    say: ['A tumour is benign, or it is malignant. We know its size. Let us call benign 0 and malignant 1.', 'Fit a line, as we always do.', 'Cut at 0.5. Tumours on the right are called malignant, and on the left benign. It works!', 'Now one very large tumour arrives. It is malignant, so this is correct data.', 'The line leans toward the new point, and the cut moves. One malignant tumour is now called benign.', 'The new point was easy, and still it broke the model. We need another way for classes.'],
    notes: 'Students always ask why we do not simply use linear regression with zero and one. So let us try. At first it works well. Then we add one more patient with a very large tumour. Nothing is wrong with this point, and any doctor would say malignant at once. But linear regression wants to be close to every point, so the line leans, and the cut at one half moves to the right. Now a sick person is told that everything is fine. The numbers are invented, and the two lines are really fitted.',
    draw(s) {
      const g = Plot.axes(s, { xs: [0, 15.5], ys: [-.25, 1.35], yt: [], xl: 'Tumour size', x: 200, y: 130, w: 990, h: 430 });
      s.g(`<text class="e sm" x="186" y="${g.Y(1) + 8}">malignant 1</text><text class="e sm" x="186" y="${g.Y(0) + 8}">benign 0</text>`);
      const l = g.line('', { 1: {} }), cur = [...F1], cut = s.g('<path class="s n sc dash" style="stroke-width:5"/>', { 2: {} }).firstElementChild, half = s.g(`<text class="e sm tc" x="186" y="${g.Y(.5) + 8}">0.5</text>`, { 2: {} });
      TUMOR.forEach(([x, y]) => s.g(cell(y), { 0: { x: g.X(x), y: g.Y(y) } })); s.g(cell(1), { 3: { x: g.X(14), y: g.Y(1) } });
      s.g('<circle class="s n sb" style="stroke-width:5" r="30"/>', { 4: { x: g.X(3), y: g.Y(1) } }, { d: 1100 }); s.t('missed', g.X(3), g.Y(1) - 42, 'm bold tb', 4);
      s.on((n, instant) => glide(s, cur, n > 3 ? F2 : F1, 1400, () => { l.set(...cur); const x = g.X(halfAt(cur)); cut.setAttribute('d', `M${g.X(0)},${g.Y(.5)}H${x.toFixed(1)}V${g.Y(-.25)}`); }, instant));
    },
  });

  S.push({
    id: 'draw-only-features', title: 'Classification graph: the label is a shape', steps: 4,
    say: ['In regression, the vertical axis was the label.', 'In classification, we draw only the features. The label becomes the shape and the colour of the point.', 'The model is a boundary between the two shapes. The very large tumour does not move it.', 'With two features the graph is a plane, and the boundary is a line.'],
    notes: 'This change of picture is important, because all the graphs of the next lectures look like this. The axes are features only. The class of each point is its shape and its colour. With one feature the boundary is one point on the line. With two features it is a line, and with three it is a plane. The far point is deep inside its own side, so it has no reason to change anything.',
    draw(s) {
      const X = (v) => 200 + v / 15.5 * 990; s.g('<path class="s n sl" d="M200,560H1190"/>', { 0: {}, 3: { o: 0 } }); s.g('<path class="s n sl" d="M200,130V560"/>', { 0: {}, 1: { o: 0 } }); s.t('Tumour size', 1190, 596, 'sm e dim', 0, 3); s.t('label', 214, 146, 'sm dim', 0, 1);
      const w = [.11, .33, -1.25], g = Plot.axes(s, { xs: [0, 8], ys: [0, 6], xl: 'Tumour size', yl: 'Age', x: 260, y: 130, w: 760, h: 430, keys: { 3: {} } }), c = g.cut('sc', { 3: {} });
      const two = [[1, 1.4], [2.2, .8], [1.4, 2.6], [3.4, 1.7], [3, 4.2], [4.6, 3.1], [5.4, 4.6], [6.2, 2.8], [7.2, 4]];
      [...TUMOR, BIG].forEach(([x, l], i) => s.g(cell(l), { 0: { x: X(x), y: l ? 210 : 490 }, 1: { y: 400 }, 3: { x: g.X(two[i][0]), y: g.Y(two[i][1]), k: 1.15 } }, { d: i * 30 }));
      s.g('<path class="s n sc" style="stroke-width:6" d="M0,-90V90"/><text class="m bold tc" y="-106">boundary</text>', { 2: { x: X(2.75), y: 400 }, 3: { o: 0 } }); s.t('benign', X(1.2), 480, 'm bold ta', 2, 3); s.t('malignant', X(5.2), 480, 'm bold tb', 2, 3); s.t('boundary', 1045, 330, 'bold tc', 3);
      c.set(...w);
    },
  });

  const TALK = [[[3, 0, 1], 'Aack aack aack!'], [[0, 2, 0], 'Beep beep!'], [[2, 1, 1], 'Aack beep aack!'], [[1, 3, 0], 'Aack beep beep beep!']];
  S.push({
    id: 'happy-or-sad', title: 'Sentiment: is this alien happy or sad?', steps: 4,
    say: ['You land on a new planet. The language has only two words: aack and beep.', 'You heard four sentences, and you saw the mood of each speaker.', 'What do you notice about the two words?', 'Now a new alien speaks. Is it happy or sad?'],
    notes: 'Tell it as a story. You are an astronaut on a new planet, and the people there have two words only. You collected four sentences and wrote down who was happy and who was sad. Give the room a minute. Someone will say that aack sounds like a happy word, and that beep may even be an insult. That is already a model. This task has a real name, sentiment analysis: we read a text and we guess the feeling behind it. The example comes from the book Grokking Machine Learning.',
    draw(s) {
      TALK.forEach(([[, , l], t], i) => { const y = 185 + i * 92; s.g(Pic.alien(l), { 1: { x: 130, y, k: 1.15 } }, { d: i * 200 }); s.g(`<text style="font-size:36px;font-weight:700">${t.replace(/aack/gi, (w) => `<tspan class="w1">${w}</tspan>`).replace(/beep/gi, (w) => `<tspan class="w2">${w}</tspan>`)}</text>`, { 1: { x: 195, y: y + 12 } }, { d: i * 200 }); });
      s.t('aack', 480, 320, 'xl ta', 0, 1); s.t('beep', 480, 430, 'xl tb', 0, 1);
      s.on((n) => s.svg.querySelectorAll('.w1,.w2').forEach((e) => { e.style.fill = n > 1 ? `var(--${e.classList.contains('w1') ? 'a' : 'b'})` : ''; }));
      s.g('<path class="s n sc" d="M-10,-22L-17,-38M10,-22L17,-38"/><path class="s c" d="M0,-26L26,0L0,26L-26,0Z"/><circle class="ink" cx="-8" cy="-3" r="4"/><circle class="ink" cx="8" cy="-3" r="4"/><path class="s n" d="M-7,10H7"/>', { 3: { x: 960, y: 330, k: 2.2 } }); s.g('<text class="m" style="font-size:36px;font-weight:700">Aack beep aack aack!</text>', { 3: { x: 960, y: 215 } }); s.t('?', 960, 480, 'xl m tc', 3);
    },
  });

  S.push({
    id: 'count-the-words', title: 'Features: count the words', steps: 3,
    say: ['A model needs numbers. So count how many times each word appears.', 'Each sentence is now two features: x₁ is the number of aack, and x₂ is the number of beep.', 'Two features make a graph. Every sentence becomes a point.'],
    notes: 'The model cannot read words, so we turn each sentence into numbers. The simplest way is to count. Three times aack and no beep gives the point three, zero. This is a real method for text, and it is called a bag of words, because the order of the words is lost. Go through one row slowly and find its point on the graph. Remember that we draw only the features, and the face is the label.',
    draw(s) {
      const g = Plot.axes(s, { xs: [0, 4], ys: [0, 4], xt: [1, 2, 3], yt: [1, 2, 3], xl: '', yl: 'x₂ (beep)', x: 790, y: 130, w: 400, h: 410, keys: { 2: {} } }); s.t('x₁ (aack)', 1190, 604, 'sm e dim', 2);
      s.t('aack', 540, 170, 'm bold ta'); s.t('beep', 645, 170, 'm bold tb'); s.t('x₁', 540, 136, 'm bold', 1); s.t('x₂', 645, 136, 'm bold', 1); s.g('<path class="s n sl" d="M60,188H700"/>');
      TALK.forEach(([[x, y, l], t], i) => { const Y = 246 + i * 86; s.t(t, 110, Y, 'bold'); s.g(Pic.alien(l), { 0: { x: 80, y: Y - 8, k: .8 } }); s.t(x, 540, Y + 4, 'lg m', 0); s.t(y, 645, Y + 4, 'lg m', 0); s.g(Pic.alien(l), { 1: { x: 80, y: Y - 8, k: .8, o: 0 }, 2: { x: g.X(x), y: g.Y(y), k: 1, o: 1 } }, { d: i * 220 }); });
    },
  });

  S.push({
    id: 'the-first-boundary', title: 'Boundary: a line between happy and sad', steps: 5,
    say: ['Which line separates the happy aliens from the sad ones?', 'This one: as many aack as beep, x₁ = x₂. We write it as x₁ − x₂ = 0.', 'More aack than beep gives a positive number: happy.', 'More beep than aack gives a negative number: sad.', 'Now our model can answer for any sentence. Make one yourself.'],
    notes: 'Let the students draw the line in the air first. Then write the equation. The left side of the equation is the interesting part. On the line it is zero. On one side it is positive, and on the other side it is negative. So to classify a new sentence we count the words, put the numbers in the equation, and look at the sign. For the sentence of our new alien, three aack and one beep, we get two, so it is happy.',
    draw(s) {
      const g = Plot.axes(s, { xs: [0, 4], ys: [0, 4], xt: [1, 2, 3], yt: [1, 2, 3], xl: '', yl: 'beep', x: 130, y: 130, w: 560, h: 430 }); s.t('aack', 690, 592, 'sm e dim');
      const z = s.g(`<polygon style="fill:var(--af);opacity:.5" points="${g.X(0)},${g.Y(0)} ${g.X(4)},${g.Y(0)} ${g.X(4)},${g.Y(4)}"/>`, { 2: {} }), z2 = s.g(`<polygon style="fill:var(--bf);opacity:.5" points="${g.X(0)},${g.Y(0)} ${g.X(0)},${g.Y(4)} ${g.X(4)},${g.Y(4)}"/>`, { 3: {} }); s.svg.prepend(z, z2);
      const c = g.cut('', { 1: {} }); c.set(1, -1, 0); aliens(s, g, TALK.map((t) => t[0]), undefined, 1.05);
      s.t('x₁ − x₂ = 0', 770, 210, 'lg', 1); s.t('x₁ − x₂ > 0', 770, 300, 'lg ta', 2); s.t('happy', 1060, 300, 'lg ta', 2); s.t('x₁ − x₂ &lt; 0', 770, 370, 'lg tb', 3); s.t('sad', 1060, 370, 'lg tb', 3);
      const ctl = s.html(`<div class="ctl" style="left:770px;top:410px;flex-direction:column;gap:8px">${range('aack', 'aack', 0, 4, 3, 1, 250)}${range('beep', 'beep', 0, 4, 1, 1, 250)}</div>`), [p, q] = ctl.querySelectorAll('input'), me = s.g('<path class="s c" style="stroke-width:5" d="M0,-24L24,0L0,24L-24,0Z"/>', { 4: {} }), out = s.g('<text class="lg"></text>', { 4: { x: 770, y: 560 } }).firstElementChild;
      const draw = () => { const [x, y] = [+p.value, +q.value], v = x - y; me.style.transform = `translate(${g.X(x)}px,${g.Y(y)}px)`; out.textContent = `${x} − ${y} = ${mini(v, 0)}: ${v > 0 ? 'happy' : v < 0 ? 'sad' : 'on the line'}`; out.style.fill = v > 0 ? 'var(--a)' : v < 0 ? 'var(--b)' : ''; };
      [p, q].forEach((e) => { free(e); e.addEventListener('input', draw); }); s.on((n) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; if (n < 4) { p.value = 3; q.value = 1; } draw(); });
    },
  });

  S.push({
    id: 'another-planet', title: 'Another planet: a line that needs a number', steps: 4,
    say: ['On this planet the words are crack and doink. What do you notice?', 'Aliens who talk a lot are happy. Aliens who say little are sad.', 'The boundary is x₁ + x₂ = 3.5, or x₁ + x₂ − 3.5 = 0.', 'Four words or more: happy. Three words or fewer: sad.'],
    notes: 'Here neither word is good or bad. What matters is how much they speak, so someone who is sad says very little. That sounds a lot like people on Earth. The line does not pass through zero any more, so the equation needs a number of its own, minus three and a half. Try a point: two crack and two doink give four, minus three and a half is one half, positive, so happy.',
    draw(s) {
      const g = Plot.axes(s, { xs: [0, 4.4], ys: [0, 4.2], xt: [1, 2, 3, 4], yt: [1, 2, 3, 4], xl: '', yl: 'doink', x: 130, y: 130, w: 600, h: 430 }); s.t('crack', 790, 592, 'sm e dim');
      g.zones({ 3: {} }).set(1, 1, -3.5); g.cut('', { 2: {} }).set(1, 1, -3.5); aliens(s, g, PLANET, undefined, 1);
      s.t('many words', 820, 240, 'lg ta', 1); s.t('few words', 820, 310, 'lg tb', 1); s.t('x₁ + x₂ − 3.5 = 0', 820, 420, 'lg', 2); s.t('≥ 0  happy', 820, 490, 'lg ta', 3); s.t('&lt; 0  sad', 820, 550, 'lg tb', 3);
    },
  });

  /* A boundary held by its two ends: the height at the left edge and at the right edge. The happy side is above. */
  const held = (L, R) => [(L - R) / 6, 1, -L], GOOD = held(4.2, 1.7), BAD = held(.6, 4.4), FIELD = { xs: [0, 6], ys: [0, 5] };
  const rings = (s, g, pts, keys = { 0: {} }) => { const all = pts.map(([x, y]) => s.g('<circle class="s n" style="stroke-width:5" r="34"/>', Object.fromEntries(Object.entries(keys).map(([n, v]) => [n, { x: g.X(x), y: g.Y(y), ...v }])))); return (w, on = true) => all.forEach((e, i) => { e.firstElementChild.style.opacity = on && step(score(w, pts[i])) !== pts[i][2] ? 1 : 0; }); };
  S.push({
    id: 'no-perfect-line', title: 'Real data: find the line with fewest errors', steps: 3,
    say: ['Real data is mixed. No straight line can separate these aliens perfectly.', 'So we look for the line that makes the fewest mistakes.', 'Drag the two ends of the line. Can you get down to 3 mistakes?'],
    notes: 'This is what data normally looks like. Every line makes some mistakes, and we want the one with the fewest. Let a student try it. The rings show the aliens on the wrong side. The best possible result with a straight line here is three mistakes. Then ask how we could tell a computer that one line is better than another, because soon it will have to find the line alone.',
    draw(s) {
      const g = Plot.axes(s, { ...FIELD, x: 130, y: 130, w: 700, h: 440 }), z = g.zones(), c = g.cut(), cur = [3, 3]; aliens(s, g, CROWD, undefined, .85); const ring = rings(s, g, CROWD);
      const num = s.g('<text class="xl"></text>', { 1: { x: 900, y: 330 } }).firstElementChild; s.t('mistakes', 900, 380, 'lg', 1); const msg = s.g('<text class="bold ta"></text>', { 2: { x: 900, y: 440 } }).firstElementChild;
      const ends = [0, 1].map(() => s.g('<circle r="46" fill="transparent"/><circle class="solid-c" r="17"/>', { 2: {} }));
      const draw = () => { const w = held(...cur), n = wrong(w, CROWD).length; z.set(...w); c.set(...w); ring(w, s.step > 0); num.textContent = n; num.style.fill = n > 3 ? 'var(--b)' : 'var(--a)'; msg.textContent = n > 3 ? '' : 'No line does better.'; ends.forEach((e, i) => { e.style.transition = 'opacity .5s'; e.style.transform = `translate(${g.X(i * 6)}px,${g.Y(cur[i])}px)`; }); };
      ends.forEach((e, i) => s.drag(e, (x, y) => { cur[i] = Math.max(.1, Math.min(4.9, (g.Y(0) - y) / (g.Y(0) - g.Y(1)))); draw(); }));
      s.on((n, instant) => glide(s, cur, [[3, 3], [3.2, 1], [3.2, 1]][n], 1200, draw, instant));
    },
  });

  /* ---- The perceptron ---- */
  S.push({
    part: 'Perceptron', icon: '<path class="s n" d="M-44,-20L-14,0M-44,20L-14,0M14,0H44"/><circle class="s a" r="19"/><path class="s n" style="stroke-width:3" d="M-10,7H0V-7H10"/>', lead: 'We can draw a boundary. Now we write it as a model, and measure its mistakes.',
    id: 'the-general-line', title: 'Perceptron: the formula of the boundary', steps: 6,
    say: ['Every boundary line with two features has this form.', 'a and b are the weights, one for each feature. c is the bias.', 'On one side the left part is positive, and on the other side it is negative.', 'In linear regression we wrote y = mx + b. Here there is no y on the graph. Both axes are features, so each needs its own weight.', 'So c is the bias, but it is not the height where the line crosses the axis. That height is −c / b.', 'With three features, add one more weight. The boundary is then a plane.'],
    notes: 'Ask the room why this equation looks different from the one in linear regression. Both describe a line. But there the vertical axis was the label, and here we do not draw the label at all. Both axes are features, and each feature has a weight. Then ask whether c is the y-intercept. It is not. If we set x one to zero and solve for x two, we get minus c over b. We still call c the bias, because it does not multiply any feature.',
    draw(s) {
      const g = Plot.axes(s, { xs: [-1.2, 5.6], ys: [-1.4, 4], cross: true, xl: 'x₁', yl: 'x₂', x: 90, y: 140, w: 560, h: 430, keys: { 0: {}, 5: { o: 0 } } }); g.zones({ 2: {}, 5: { o: 0 } }).set(1, 2, -4); g.cut('', { 0: {}, 5: { o: 0 } }).set(1, 2, -4);
      const al = (x, y, l) => `<g transform="translate(${x},${y})">${Pic.alien(l)}</g>`;
      s.g(`<path class="s n sl" d="M0,0V-290M0,0L-150,120M0,0L330,70"/>${al(210, 65, 0)}${al(95, 95, 0)}<path class="s c" style="fill-opacity:.75;stroke-width:5" d="M-140,20L110,115L290,-65L40,-160Z"/>${al(-40, -170, 1)}${al(150, -190, 1)}${al(255, -150, 1)}<text class="sm" x="12" y="-275">x₃</text><text class="sm" x="-190" y="140">x₁</text><text class="sm" x="340" y="80">x₂</text>`, { 5: { x: 290, y: 430 } });
      s.t('positive', g.X(3.4), g.Y(2.7), 'm bold ta', 2, 5); s.t('negative', g.X(1), g.Y(.5), 'm bold tb', 2, 5);
      s.g(`<text class="lg">${'<tspan class="wt">a</tspan> x₁ + <tspan class="wt">b</tspan> x₂ + <tspan class="bs">c</tspan>'}<tspan class="d3"> </tspan>= 0</text>`, { 0: { x: 730, y: 230, k: 1.1 }, 5: { o: 0 } });
      s.g('<text class="lg"><tspan class="wt">a</tspan> x₁ + <tspan class="wt">b</tspan> x₂ + <tspan class="wt">c</tspan> x₃ + <tspan class="bs">d</tspan> = 0</text>', { 5: { x: 730, y: 230 } });
      s.on((n) => { s.svg.querySelectorAll('.wt').forEach((e) => { e.style.fill = n ? 'var(--a)' : ''; }); s.svg.querySelectorAll('.bs').forEach((e) => { e.style.fill = n ? 'var(--c)' : ''; }); });
      s.t('weights', 730, 310, 'bold ta', 1); s.t('bias', 890, 310, 'bold tc', 1);
      s.t('before: y = m x + b', 730, 390, '', 3, 5); s.g('<circle class="solid-c" r="13"/><text class="bold tc" x="24" y="-18">−c / b = 2</text>', { 4: { x: g.X(0), y: g.Y(2) }, 5: { o: 0 } }); s.t('here: 1·x₁ + 2·x₂ − 4 = 0', 730, 450, '', 4, 5);
    },
  });

  S.push({
    id: 'the-sign-matters', title: 'Perceptron: the same line, opposite answers', steps: 3,
    say: ['Here is a boundary, with its happy side and its sad side.', 'Multiply everything by −1. The line does not move at all.', 'But the two sides change places. So the weights hold more than the line: they also know which side is happy.'],
    notes: 'This is the second reason for this form of the equation. With y equals mx plus b we only have the line. With a, b and c we have the line and its two sides. If I multiply the equation by minus one, every point on the line still gives zero, so the line is the same. But every positive number becomes negative, so all the answers are reversed.',
    draw(s) {
      const g = Plot.axes(s, { xs: [0, 5], ys: [0, 4], xl: 'x₁', yl: 'x₂', x: 110, y: 140, w: 600, h: 430 }), z = g.zones(); g.cut().set(1, 2, -4);
      const top = s.g('<text class="lg m"></text>', { 0: { x: g.X(3.2), y: g.Y(2.7) } }).firstElementChild, low = s.g('<text class="lg m"></text>', { 0: { x: g.X(1.05), y: g.Y(.55) } }).firstElementChild;
      s.t('x₁ + 2x₂ − 4 = 0', 780, 280, 'lg', 0); s.t('−x₁ − 2x₂ + 4 = 0', 780, 370, 'lg', 1); s.t('× (−1)', 1165, 326, 'bold tc', 1);
      s.on((n) => { const q = n > 1 ? -1 : 1; z.set(q, 2 * q, -4 * q); for (const [e, happy] of [[top, q > 0], [low, q < 0]]) { e.textContent = happy ? 'happy' : 'sad'; e.style.fill = happy ? 'var(--a)' : 'var(--b)'; } });
    },
  });

  S.push({
    id: 'step-function', title: 'Step function: from a score to an answer', steps: 5,
    say: ['Put the features of a point into the left part of the equation. The result is its score.', 'The score can be any number. But the answer must be 0 or 1: sad or happy.', 'The step function does this. Below zero it gives 0, and from zero up it gives 1.', 'Now the model is complete: ŷ = step(a x₁ + b x₂ + c). This is the perceptron.', 'Move the score and watch the answer. It jumps at zero.'],
    notes: 'Some of you may already think of the sigmoid. Wait for it, that is the next topic. The perceptron uses the step function, which gives the class directly, zero or one, and nothing in between. We call the prediction y hat, and the label is y. In our example, one means happy and zero means sad.',
    draw(s) {
      const g = Plot.axes(s, { xs: [-6, 6], ys: [-.2, 1.35], xt: [-4, -2, 0, 2, 4], yt: [], xl: '', yl: '', x: 130, y: 240, w: 640, h: 320, keys: { 1: {} } }); s.t('score', 770, 540, 'sm e dim', 1); s.g(`<text class="sm e dim" x="116" y="${g.Y(1) + 8}">1</text><text class="sm e dim" x="116" y="${g.Y(0) + 8}">0</text>`, { 1: {} });
      s.pen(`M${g.X(-6)},${g.Y(0)}H${g.X(0)}`, 2, 'sb').style.strokeWidth = 7; s.pen(`M${g.X(0)},${g.Y(1)}H${g.X(6)}`, 2, 'sa').style.strokeWidth = 7; s.g('<circle class="s sb" r="9"/>', { 2: { x: g.X(0), y: g.Y(0) } }); s.g('<circle class="solid-a" r="11"/>', { 2: { x: g.X(0), y: g.Y(1) } });
      s.g('<text class="lg">score = a x₁ + b x₂ + c</text>', { 0: { x: 60, y: 175 }, 3: { o: 0 } }); s.g('<text class="lg">ŷ = <tspan style="fill:var(--c)">step</tspan>(a x₁ + b x₂ + c)</text>', { 3: { x: 60, y: 175 } });
      s.g(Pic.alien(1), { 0: { x: 150, y: 330, k: 1.8 }, 1: { o: 0 } }); s.t('x₁ = 3,  x₂ = 2', 240, 345, 'lg', 0, 1); s.t('score = 3 + 2 · 2 − 4 = 3', 240, 430, 'lg tc', 0, 1);
      const ctl = s.html(`<p class="ctl" style="left:850px;top:490px">${range('z', 'Score', -5, 5, 3, .5, 230)}</p>`), input = ctl.querySelector('input'), dot = s.g('<circle class="solid-c" r="14"/>', { 1: {} }), face = [0, 1].map((l) => s.g(Pic.alien(l), { 2: { x: 1010, y: 330, k: 2.6 } })), out = s.g('<text class="lg m"></text>', { 2: { x: 1010, y: 450 } }).firstElementChild; free(input);
      const cur = [3], draw = () => { const [z] = cur, y = step(z); dot.style.transition = 'opacity .5s'; dot.style.transform = `translate(${g.X(z)}px,${g.Y(s.step > 1 ? y : -.2)}px)`; face.forEach((e, l) => { e.firstElementChild.parentNode.style.visibility = l === y ? '' : 'hidden'; }); out.textContent = `${mini(z)} → ${y}`; out.style.fill = y ? 'var(--a)' : 'var(--b)'; };
      input.addEventListener('input', () => { cur[0] = +input.value; draw(); }); s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; const to = [3, 3, 3, 3, -2][n]; input.value = to; glide(s, cur, [to], 1200, draw, instant); });
    },
  });

  S.push({
    id: 'count-the-mistakes', title: 'Error function: count the mistakes?', steps: 3,
    say: ['Which of these two models is better? We need a number, so that a machine can answer.', 'The first idea: count the mistakes. The left model has 8, and the right one has 3.', 'So the right model is better. The idea is simple, and it is a fair way to compare. Can it also train a model?'],
    notes: 'We always need an error function, because it tells us how bad a model is. The simplest one is the number of mistakes. For comparing two finished models it works very well. The next slide shows why it does not help us to train.',
    draw(s) {
      [[BAD, 90], [GOOD, 690]].forEach(([w, x]) => { const g = Plot.axes(s, { ...FIELD, x, y: 140, w: 500, h: 330 }); g.zones().set(...w); g.cut().set(...w); aliens(s, g, CROWD, undefined, .68); rings(s, g, CROWD, { 1: { k: .82 } })(w); const n = wrong(w, CROWD).length; s.t(`${n} mistakes`, x + 250, 535, `lg m ${n > 3 ? 'tb' : 'ta'}`, 1); });
    },
  });

  S.push({
    id: 'stairs-in-the-dark', title: 'Counting mistakes: like stairs in the dark', steps: 4,
    say: ['Move the line up, step by step, and draw the number of mistakes.', 'The graph looks like stairs. On a flat stair, a small move changes nothing.', 'So the model is like a person in the dark, on a flat floor. Which way is down? The ground does not say.', 'Gradient descent needs a slope under its feet. We want an error like this one.'],
    notes: 'Remember how we trained before: we feel the slope under our feet and take a small step down. With the number of mistakes there is no slope. We move the line a little, and the count is the same, so we learn nothing. There is a second problem. A point that is wrong but close to the line counts the same as a point that is wrong and very far away. We want an error that knows the difference. The second curve is the error that we build on the next two slides, computed for the same lines and drawn on its own scale.',
    draw(s) {
      const g = Plot.axes(s, { ...FIELD, x: 80, y: 160, w: 470, h: 330 }), z = g.zones(), c = g.cut(); aliens(s, g, CROWD, undefined, .65);
      const lo = .6, hi = 6.4, at = (L) => held(L, L - 2.6), N = 290, D = Array.from({ length: N + 1 }, (_, i) => { const L = lo + (hi - lo) * i / N; return [wrong(at(L), CROWD).length, scoreError(at(L), CROWD)]; });
      const h = Plot.axes(s, { xs: [lo, hi], ys: [0, 11], yt: [2, 4, 6, 8, 10], xl: '', yl: 'mistakes', x: 690, y: 160, w: 500, h: 330 }); s.t('position of the line', 1190, 522, 'sm e dim');
      const stairs = s.g('<path class="s n sb" style="stroke-width:5"/>', { 0: {}, 3: { o: .35 } }).firstElementChild, dot = s.g('<circle class="solid-c" r="13"/>', { 0: {}, 3: { o: 0 } }); s.pen('M' + D.map((d, i) => `${h.X(lo + (hi - lo) * i / N).toFixed(1)},${h.Y(d[1] * 7).toFixed(1)}`).join('L'), 3, 'sa').style.strokeWidth = 7;
      s.g('<path class="s n sc" style="stroke-width:5" d="M-22,-46H-62m12,-10l-12,10l12,10M22,-46H62m-12,-10l12,10l-12,10"/><text class="lg m tc" y="-62">?</text>', { 2: { x: h.X(2), y: h.Y(7) }, 3: { o: 0 } });
      s.t('a slope that shows the way', 940, 560, 'm bold ta', 3);
      const cur = [lo, lo], draw = () => { const [L, seen] = cur, i = Math.round((L - lo) / (hi - lo) * N), n = Math.round((seen - lo) / (hi - lo) * N), w = at(L); z.set(...w); c.set(...w); let d = `M${h.X(lo)},${h.Y(D[0][0])}`; for (let j = 1; j <= n; j++) d += `H${h.X(lo + (hi - lo) * j / N).toFixed(1)}V${h.Y(D[j][0]).toFixed(1)}`; stairs.setAttribute('d', d); dot.style.transition = 'opacity .5s'; dot.style.transform = `translate(${h.X(L)}px,${h.Y(D[i][0])}px)`; };
      s.on((n, instant) => glide(s, cur, [[2.6, 2.6], [hi, hi], [2, hi], [4.2, hi]][n], n === 1 ? 3200 : 1700, draw, instant));
    },
  });

  S.push({
    id: 'the-score', title: 'Score: which side, and how far', steps: 6,
    say: ['A better error: the distance from the wrong point to the line. The idea is right, but the formula is heavy.', 'We already have something easier: the score, the left part of the equation. On the line it is 0.', 'On the happy side it is positive.', 'On the sad side it is negative.', 'Near the line it is small, and far from the line it is large.', 'Move the point and watch its score.'],
    notes: 'What do we want from an error? It should be zero on the line, small near it, large far away, and easy to compute. The distance does all this, but look at its formula, with the square root under it. The score is the top part of the same formula, without the division. For one line, the score is the distance times a fixed number. So the score tells us the side by its sign and how far by its size. One warning for those who like the details: if we multiply all the weights by two, the line stays but the scores double, so compare scores only with the same weights.',
    draw(s) {
      const w = [1, 2, -4], g = Plot.axes(s, { xs: [0, 5], ys: [0, 4], xt: [1, 2, 3, 4], yt: [1, 2, 3], xl: 'x₁', yl: 'x₂', x: 110, y: 130, w: 640, h: 440 }), z = g.zones({ 2: {} }); z.set(...w); g.cut().set(...w);
      const gap = s.g('<path class="s n" style="stroke-width:5;stroke-dasharray:2 9"/>', { 0: {} }).firstElementChild, me = s.g('<circle r="46" fill="transparent"/><circle class="solid-c" r="16"/>');
      s.g(`<text class="lg">${'distance ='}</text><g transform="translate(225,-14)"><text class="m bold" x="130" y="-14">|a x₁ + b x₂ + c|</text><path class="s n" d="M5,0H255"/><text class="m bold" x="130" y="36">√(a² + b²)</text></g>`, { 0: { x: 800, y: 260, k: .95 }, 1: { o: 0 } });
      s.t('score = x₁ + 2x₂ − 4', 800, 220, 'lg', 1); const v = s.g('<text class="xl"></text>', { 1: { x: 800, y: 340 } }).firstElementChild, side = s.g('<text class="lg"></text>', { 1: { x: 800, y: 405 } }).firstElementChild;
      const cur = [3, 2.5], draw = () => { const f = score(w, cur), t = f / 5, zero = Math.abs(f) < .05; me.style.transition = 'opacity .5s'; me.style.transform = `translate(${g.X(cur[0])}px,${g.Y(cur[1])}px)`; gap.setAttribute('d', `M${g.X(cur[0])},${g.Y(cur[1])}L${g.X(cur[0] - t)},${g.Y(cur[1] - 2 * t)}`); v.textContent = mini(zero ? 0 : f); side.textContent = zero ? 'on the line' : f > 0 ? 'happy side' : 'sad side'; for (const e of [v, side]) e.style.fill = zero ? '' : f > 0 ? 'var(--a)' : 'var(--b)'; };
      s.drag(me, (x, y) => { if (s.step < 5) return; cur[0] = Math.max(0, Math.min(5, (x - g.X(0)) / (g.X(1) - g.X(0)))); cur[1] = Math.max(0, Math.min(4, (g.Y(0) - y) / (g.Y(0) - g.Y(1)))); draw(); });
      s.on((n, instant) => { me.classList.toggle('grab', n === 5); glide(s, cur, [[3, 2.5], [2, 1], [3, 1.5], [1, .5], [4.5, 3.5], [4.5, 3.5]][n], 1300, draw, instant); });
    },
  });

  /* Four sentences and two models, as in the original example. */
  const FOUR = [[1, 0, 0], [0, 1, 1], [1, 3, 1], [3, 2, 0]], M1 = [1, 2, -4], M2 = [-1, 1, 0];
  LG.M1 = M1; LG.M2 = M2;
  S.push({
    id: 'score-error', title: 'Perceptron error: the score of the mistakes', steps: 4,
    say: ['Two models for the same four aliens. Here happy aliens say beep.', 'Compute the score of every point.', 'A correct point has error 0. A wrong point has the size of its score as its error, without the sign.', 'The mean error of the left model is 1.25, and the mean error of the right model is 0. The right one is better.'],
    notes: 'Go through the left model point by point. This sad alien has the score minus three. Negative means sad, so it is correct, and its error is zero. This happy alien has the score minus two, so the model says sad. That is wrong, so the error is two. The other wrong one has the score three, so its error is three. Two plus three is five, divided by four points is one and a quarter. In the table on my old slide, the errors of the last two sentences had changed places, although the mean was right.',
    draw(s) {
      [[M1, 100], [M2, 700]].forEach(([w, x]) => {
        const g = Plot.axes(s, { xs: [-.35, 4], ys: [-.45, 3.7], xl: 'aack', yl: 'beep', x, y: 135, w: 480, h: 360 }); g.zones().set(...w); g.cut().set(...w); aliens(s, g, FOUR, undefined, .95);
        FOUR.forEach((p) => { const v = score(w, p), bad = step(v) !== p[2], up = w === M2 && !p[0], x = g.X(p[0]) + (up ? -24 : 32), y = g.Y(p[1]) - (up ? 78 : 6); s.g(`<text class="bold">${mini(v, 0)}</text>`, { 1: { x, y } }); s.g(`<text class="bold ${bad ? 'tb' : 'dim'}">error ${bad ? Math.abs(v) : 0}</text>`, { 2: { x, y: y + 31 } }); });
        const m = scoreError(w, FOUR); s.t(`mean error ${m}`, x + 240, 558, `lg m ${m ? 'tb' : 'ta'}`, 3);
      });
    },
  });
})();
