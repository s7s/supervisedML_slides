/* Bob's emails, and the words we use. */
(() => {
  const S = window.SCENES;
  const env = (w, h) => `M${-w},${-h}H${w}V${h}H${-w}ZM${-w},${-h + 1}L0,${h * .25}L${w},${-h + 1}`;
  const plot = { w: 1280, h: 720, l: 144, dot: 18, bleed: true, flood: 2000, lineInPlot: true, spread: 1.5, halo: true, gridStep: 5, gridCols: true, names: ['Day', 'Size'], glyph: () => env(19, 13) };

  S.push({
    part: 'Bob’s emails', icon: Pic.mail(40, 28, 'b'), next: 'Next: Bob’s emails', lead: 'We know what learning means. Now we watch a machine do it.',
    id: 'meet-bob', title: 'Bob’s next email: spam or ham?', steps: 4,
    say: ['It is Sunday, and Bob has sent an email. Is it spam or ham, meaning not spam? We may not open it.', 'Remember: look at his last ten emails. Four were spam.', 'Formulate: 40% of Bob’s emails are spam, so most are ham.', 'Predict: ham. This rule is right for only 6 of the 10. Can we do better?'],
    notes: 'Imagine a colleague called Bob who likes to joke, so some of his emails are spam. Ham just means not spam. I want to guess without reading the email. What do I need? Experience, which means old emails. In his last ten, four were spam. With only that information, all I can say is 40 percent spam, 60 percent ham, so I guess ham. To do better, I need more information about the emails.',
    draw(s) {
      s.g(Pic.person('a'), { 0: { x: 260, y: 340, k: 2.6 }, 1: { x: 130, y: 215, k: 1.1 } }); s.g('<text class="m bold">Bob</text>', { 0: { x: 260, y: 485 }, 1: { x: 130, y: 292 } });
      s.pen('M390,340H760m-14,-10l14,10l-14,10', 0, '', 1);
      s.g(Pic.mail(80, 56), { 0: { x: 900, y: 340, k: 1.3 }, 1: { x: 1090, y: 215, k: .7 }, 3: { x: 1090, y: 215, k: .95 } });
      s.t('?', 900, 215, 'xl m', 0, 1); s.t('?', 1200, 235, 'lg m', 1, 3); s.t('ham', 1090, 325, 'lg m ta', 3);
      let h = 0, p = 0;
      Emails.EMAILS.forEach((m, i) => {
        const x = m.spam ? 830 + p++ * 100 : 150 + h++ * 100;
        s.g(Pic.mail(36, 25, m.spam ? 'b' : 'a') + `<text class="sm m ${m.spam ? 'tb' : 'ta'}" y="60">${m.spam ? 'spam' : 'ham'}</text>`, { 1: { x: 145 + i * 110, y: 430 }, 2: { x, y: 430 } }, { d: i * 50 });
      });
      s.pen('M110,520H690', 2, 'sa'); s.pen('M790,520H1170', 2, 'sb'); s.t('60% ham', 400, 575, 'lg m ta', 2); s.t('40% spam', 980, 575, 'lg m tb', 2);
    },
  });

  S.push({
    id: 'from-emails-to-a-rule', title: 'A rule draws a line between past examples', steps: Emails.steps,
    notes: 'Ask the room for a rule before each click. First we know only the day, so weekend means spam. Then we forget the day and look only at the size. It gives a second rule that works equally well: 10 KB or more is spam. Email day and email size are features: any property we can use to decide. Last, combine both, so now we need two axes. Number the days from Monday 0 to Sunday 6 and add the size. If the total is 12 or more, we say spam.',
    draw(s) {
      s.svg.classList.add('plot');
      s.section.insertBefore(Object.assign(document.createElement('p'), { className: 'eq' }), s.say).dataset.eq = '';
      s.say.dataset.say = '';
      s.html(`<p class="key">${[['ham', 'Ham'], ['spam', 'Spam']].map(([c, t]) => `<span><svg viewBox="-17 -12 34 24" aria-hidden="true"><g class="dot ${c}"><path class="glyph" d="${env(17, 12)}"/></g></svg>${t}</span>`).join('')}</p>`);
      s.on(Emails.animation(s.section, { ...plot, r: 70, t: 122, b: 194, dur: 1000 }));
    },
  });

  S.push({
    id: 'forms-of-features', title: 'Features come in many forms', steps: 5,
    say: ['A feature is any property of the data that a model can use to predict. It can be a table column.', 'In an image, the features can be the pixels.', 'In a video, they are the pixels of every frame.', 'In text, they can be the words.', 'In audio, the sound wave. The form of the features guides how we treat the data.'],
    notes: 'Email size and email day are features, because we could take a decision based on them. A feature is any property or characteristic we can use to decide. They come in different shapes: a table like our emails, pixels of an image, frames of a video, text or audio. The shape decides how we deal with the data.',
    draw(s) {
      const X = [160, 400, 640, 880, 1120], Y = 340, r = Deck.random(3);
      const cell = (x, y, w, t, c = '') => `<text class="sm m ${c}" x="${x}" y="${y}">${t}</text>`;
      s.g(`<path class="s n sl" d="M-95,-50H95M-95,0H95M-95,50H95M-15,-100V100"/>${cell(-55, -66, 0, 'Day', 'bold')}${cell(42, -66, 0, 'Size', 'bold')}${[['Mon', '1 KB'], ['Sat', '16 KB'], ['Sun', '20 KB']].map((q, i) => cell(-55, -16 + i * 50, 0, q[0]) + cell(42, -16 + i * 50, 0, q[1])).join('')}`, { 0: { x: X[0], y: Y } });
      const map = ['........', '.#....#.', '.##..##.', '.######.', '.#.##.#.', '.######.', '..####..', '........'];
      const px = (k) => map.map((row, j) => [...row].map((c, i) => `<rect x="${(i - 4) * k}" y="${(j - 4) * k}" width="${k - 1.5}" height="${k - 1.5}" style="fill:var(${c === '#' ? '--b' : '--bf'})"/>`).join('')).join('');
      s.g(px(24), { 1: { x: X[1], y: Y } });
      [2, 1, 0].forEach((k) => s.g(`<rect class="s" x="-68" y="-68" width="136" height="136"/>${px(16)}`, { 2: { x: X[2] - 26 + k * 26, y: Y + 26 - k * 26 } }, { d: (2 - k) * 150 }));
      s.g(['buy', 'now', 'and', 'win'].map((w, i) => `<text class="lg m ${i % 3 ? '' : 'tb'}" y="${-70 + i * 54}">${w}</text>`).join(''), { 3: { x: X[3], y: Y } });
      s.g(Array.from({ length: 19 }, (_, i) => { const h = 10 + 84 * Math.abs(Math.sin(i * .55)) * (.5 + r() * .5); return `<path class="s n sa" style="stroke-width:6" d="M${-90 + i * 10},${-h}V${h}"/>`; }).join(''), { 4: { x: X[4], y: Y } });
      ['Table', 'Image', 'Video', 'Text', 'Audio'].forEach((t, i) => s.t(t, X[i], 510, 'lg m', i));
    },
  });

  S.push({
    id: 'try-the-next-email', title: 'Choosing a model: which of five rules do you trust?', steps: Emails.presets,
    say: ['Drag the circled email. Click a rule to see its line.'],
    notes: 'These rules join the two features in different ways, and all five get ten out of ten on Bob’s old emails. On Sunday at 19 KB they agree. Click: at Sunday, 3 KB they split. Click again: Wednesday, 12 KB. So which model is the best? We cannot know from the old emails. We have to try them on emails they have not seen, and we will come back to this in lecture 3.',
    draw(s) {
      s.svg.classList.add('plot'); s.svg.removeAttribute('aria-hidden'); s.svg.dataset.preventSwipe = ''; s.section.classList.add('try'); s.svg.setAttribute('role', 'img'); s.svg.setAttribute('aria-label', 'Drag the new email, or use the arrow keys, to change its day and size');
      s.html('<div class="votes" data-prevent-swipe><p class="now" data-now></p><p class="tally" data-tally aria-live="polite"></p><ul data-rules></ul></div>');
      s.on(Emails.demo(s.section, { ...plot, r: 450, t: 122, b: 132, dur: 750, bleed: false }));
    },
  });

  S.push({
    tight: true, id: 'two-shapes-of-rule', title: 'Two shapes of rule a machine can learn', steps: 6,
    say: ['Take one new email with more features, and judge it in two ways.', 'First shape: ask questions in order. Two or more spelling mistakes? No, only one.', 'An attachment larger than 20 KB? There is none.', 'Is the sender unknown? Yes, so it is spam. This shape is a decision tree (lecture 7).', 'Second shape: give each feature a weight, and add them up.', '17 is above 10, so it is spam. A score with a threshold is a linear classifier (lecture 4).'],
    notes: 'These two models matter because machines really can think in both shapes. The first is a chain of questions: if this happens do that, otherwise ask the next one. That is a decision tree. The second is an equation: size, plus ten times the spelling mistakes, minus the word mom, plus four times the word buy, compared with ten. It gives a class, not a number, so it is a linear classifier, not linear regression.',
    draw(s) {
      s.g(Pic.mail(36, 25), { 0: { x: 100, y: 148 } });
      s.t('5 KB,  1 spelling mistake,  no attachment,  unknown sender,  “mom” twice,  “buy” once', 160, 157, 'sm');
      const q = ['2 or more spelling mistakes?', 'Attachment over 20 KB?', 'Sender unknown?', 'Says “buy” or “win”?'], Y = (i) => 245 + i * 84;
      q.forEach((t, i) => { s.t(t, 60, Y(i), i === 3 ? 'dim' : '', 1); s.t('spam', 575, Y(i), 'm tb bold', 1); s.g('<path class="s n sl" d="M0,0H52m-10,-8l10,8l-10,8"/>', { 1: { x: 460, y: Y(i) - 9 } }); s.g('<path class="s n sl" d="M0,0V38m-8,-10l8,10l8,-10"/>', { 1: { x: 90, y: Y(i) + 17 } }); });
      s.t('otherwise ham', 60, Y(4) - 2, 'ta bold', 1);
      s.t('no', 112, Y(0) + 44, 'sm bold', 1); s.t('no', 112, Y(1) + 44, 'sm bold', 2); s.t('yes', 486, Y(2) - 24, 'sm bold m', 3);
      s.g('<circle class="solid-b" r="11"/>', { 1: { x: 38, y: Y(0) - 9 }, 2: { y: Y(1) - 9 }, 3: { y: Y(2) - 9 } });
      s.g('<rect class="s n sb" x="-48" y="-36" width="96" height="52" rx="26"/>', { 3: { x: 575, y: Y(2) } });
      const rows = [['size in KB', '5'], ['+ 10 × spelling mistakes', '+ 10'], ['− times it says “mom”', '− 2'], ['+ 4 × times it says “buy”', '+ 4']];
      rows.forEach(([t, v], i) => { s.g(`<text>${t}</text>`, { 4: { x: 720, y: 245 + i * 62 } }, { d: i * 220 }); s.g(`<text class="e bold">${v}</text>`, { 4: { x: 1210, y: 245 + i * 62 } }, { d: i * 220 + 120 }); });
      s.pen('M1110,462H1215', 5); s.t('17', 1210, 512, 'lg e', 5); s.t('17 > 10', 720, 512, 'lg', 5); s.t('spam', 900, 512, 'lg tb', 5);
    },
  });

  S.push({
    part: 'Data and labels', icon: Pic.house('a'), lead: 'A rule came out of the emails. Now we name the parts of the data.',
    id: 'data-features-labels-predictions', title: 'Data, features, labels, predictions', steps: 4,
    say: ['Data is simply information. Here, everything in the table is data.', 'Features are the properties the model can use to predict.', 'The label is the value we try to predict. Here it is the price.', 'Predictions are the model’s guesses. We compare them with the labels.'],
    notes: 'Everything here is data. The label is the value we want to predict, which is the price. The first four columns, size, rooms, floors and age, are the features. The predictions are not in the table at first, because we have to train a model on this data. Once it has learned, the numbers it gives are the predictions, and we match them with the labels to see how close we are. The numbers are invented for this example.',
    draw(s) {
      const cols = ['Size (m²)', 'Rooms', 'Floors', 'Age', 'Price', 'Prediction'], X = [230, 405, 545, 670, 850, 1080];
      const rows = [['120', '3', '1', '10', '$90k', '$94k'], ['200', '5', '2', '4', '$170k', '$163k'], ['85', '2', '1', '25', '$55k', '$58k'], ['150', '4', '2', '15', '$115k', '$112k']];
      const Y = (i) => 285 + i * 78;
      s.g('<rect class="fa" x="140" y="178" width="595" height="385" rx="14"/>', { 1: {} }); s.g('<rect class="fb" x="755" y="178" width="190" height="385" rx="14"/>', { 2: {} }); s.g('<rect class="fc" x="965" y="178" width="230" height="385" rx="14"/>', { 3: {} });
      s.pen('M150,232H935', 0, 'sl');
      cols.forEach((c, j) => s.t(c, X[j], 218, 'm bold', j === 5 ? 3 : 0));
      rows.forEach((r, i) => { s.g(Pic.house(['a', 'b', '', 'c'][i]), { 0: { x: 90, y: Y(i) - 8, k: .8 } }); r.forEach((v, j) => s.g(`<text class="m">${v}</text>`, { [j === 5 ? 3 : 0]: { x: X[j], y: Y(i) } }, { d: j === 5 ? 200 + i * 160 : 0 })); });
      s.t('data', 535, 160, 'lg m', 0, 1); s.t('features', 437, 160, 'lg m ta', 1); s.t('label', 850, 160, 'lg m tb', 2); s.t('prediction', 1080, 160, 'lg m tc', 3);
    },
  });

  S.push({
    id: 'kinds-of-labels', title: 'A label can be a category, a number, or missing', steps: 3,
    say: ['Labelled data with categories: each picture comes with a type.', 'Labelled data with numbers: the same pictures, now with a weight.', 'Unlabelled data: only the pictures. Nobody tells us what they are.'],
    notes: 'Labelled data means the features come together with a label. The label can be a category, such as cat or dog, or a continuous number, such as the weight of the animal or the price of a house. Look at the word label: it is the label that is categorical or numerical. Unlabelled data is just the features, a pile of cat and dog pictures with nothing written on them.',
    draw(s) {
      [['cat', '4 kg'], ['dog', '22 kg'], ['dog', '9 kg'], ['cat', '5 kg'], ['dog', '31 kg']].forEach(([k, w], i) => {
        const x = 160 + i * 240;
        s.g(Pic[k], { 0: { x, y: 310, k: [1.6, 2, 1.6, 1.7, 2.2][i] } });
        s.t(k, x, 480, 'lg m ' + (k === 'cat' ? 'tb' : 'ta'), 0, 1); s.t(w, x, 480, 'lg m', 1, 2);
      });
      s.t('categorical label', 640, 560, 'm dim', 0, 1); s.t('numerical label', 640, 560, 'm dim', 1, 2); s.t('no label', 640, 560, 'm dim', 2);
    },
  });
})();
