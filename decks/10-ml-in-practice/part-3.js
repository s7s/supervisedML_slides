/* Splitting, training and testing the models, and tuning. */
(() => {
  const S = window.SCENES, { R, cell, at, mono, code, word, dots, dot, ICON } = ML, { choice } = Plot;
  const TREE = (x, y, k) => at(x, y, `<path class="s n sl" style="stroke-width:5" d="M-4,-24L-28,18M4,-24L28,18"/><circle class="ink" cy="-30" r="9"/>${at(-30, 26, cell(1, 12))}${at(30, 26, cell(0, 12))}`, k);
  const AX = '<path class="s n sl" style="stroke-width:4" d="M-40,-36V36H42"/>';
  const M = {
    line: `${AX}<path class="s n sa" style="stroke-width:7" d="M-34,30C0,30 0,-28 36,-28"/>`, tree: TREE(0, 0, 1),
    svm: `${AX}<path class="s n sc" style="stroke-width:7" d="M-24,30L26,-32"/><path class="s n sc dash" style="stroke-width:3" d="M-38,14L8,-38M-4,34L42,-20"/>`,
    forest: TREE(-46, -22, .6) + TREE(46, -22, .6) + TREE(0, 26, .6), boost: `${TREE(-62, 0, .5)}${TREE(0, 0, .5)}${TREE(62, 0, .5)}<path class="s n sb" style="stroke-width:4" d="M-40,-8H-22M22,-8H40"/>`,
    ada: at(-52, 0, cell(1, 8)) + at(-26, 0, cell(0, 13)) + at(10, 0, cell(1, 20)) + at(60, 0, cell(0, 28)),
  };
  window.ML.MODEL = M;

  S.push({
    part: 'Models', icon: ICON.models, next: 'Next: train the models', lead: 'Every column is a number now. You know this part from the course.',
    id: 'split-the-data', title: 'Splitting: 60, 20 and 20 in two cuts', steps: 4,
    say: ['First, take the label out of the table. The rest are the features.', 'Then cut the 891 passengers: 60% for training, and 40% for later.', 'Cut the 40% in two halves: validation and test.', 'We compare models on the validation set. We touch the test set only at the end.'],
    notes: 'The features are all the columns after I drop Survived, and the label is the column Survived. The function train_test_split makes only two parts, so we use it two times. First with 0.4, then with 0.5 on the smaller part. We get 534, 178 and 179 passengers. In the notebook we fix the random state, so that everybody gets the same split and the same results.',
    draw(s) {
      const part = (n, x0) => dots(Array.from({ length: n }, (_, i) => [x0 + Math.floor(i / 18) * 17, 215 + (i % 18) * 17])), A = 534, B = 178; const g = (n, x, cls, k) => s.g(`<path ${dot(cls, 11)} d="${part(n, 0)}"/>`, k); g(A, 0, 'sa', { 0: { x: 170, y: 0 }, 1: { x: 75 } }); g(B, 0, 'sb', { 0: { x: 680 }, 2: { x: 745 } }); g(179, 0, 'sc', { 0: { x: 850 }, 2: { x: 1035 }, 3: { o: .3 } }); s.g(`<rect style="fill:var(--ground)" x="160" y="200" width="870" height="325"/><path ${dot('sl', 11)} d="${part(891, 170)}"/>`, { 0: {}, 1: { o: 0 } });
      code(s, "data.drop('Survived', axis=1)", 60, 160, 0, 1); code(s, "data['Survived']", 700, 160, 0, 1, 'tb'); code(s, 'train_test_split(features, labels, test_size=0.4)', 60, 160, 1, 2); code(s, 'train_test_split(later, later_labels, test_size=0.5)', 60, 160, 2);
      s.t('534 training', 75, 570, 'lg ta', 1); s.t('357 for later', 745, 570, 'lg', 1, 2); s.t('178 validation', 735, 570, 'bold tb', 2); s.t('179 test', 1035, 570, 'bold tc', 2);
    },
  });

  const same = [35.4, 39.3, 46.4], Y = R.map((d) => d.s), rand = Deck.random(4), shuffled = () => { const a = [...Y]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return [a.slice(0, 534), a.slice(534, 712), a.slice(712)].map((p) => 100 * p.reduce((x, y) => x + y) / p.length); };
  S.push({
    id: 'stratified-split', title: 'Stratified split: keep the same mix', steps: 3,
    say: ['The random split of our notebook. The test set has more survivors than the training set.', 'It was only luck. Click “cut again” to see other splits.', 'With stratify, every part has the same mix: about 38% survivors.'],
    notes: 'In our data 38 percent survived. But in the split of the notebook, only 35 percent of the training set survived, and 46 percent of the test set. The parts are small, so the luck is important. A stratified split keeps the same proportion in each part. You write stratify equals labels in the same function. You can also do it for another important column, for example the group of the age.',
    draw(s) {
      const B = ['training', 'validation', 'test'].map((t, i) => { const x = 220 + i * 300; s.t(t, x, 545, 'bold m'); const e = s.g(`<rect class="fb" x="${x - 85}" y="190" width="170" height="310" rx="6"/><rect class="solid-a" x="${x - 85}" width="170" rx="6"/><text class="lg m" x="${x}" style="fill:var(--ground)"></text>`); return e; }); s.g('<path class="s n dash" d="M120,381.2H920"/>'); s.t('38% of all', 940, 390, ''); s.t('% survived', 940, 430, 'sm dim');
      const put = (v) => v.forEach((q, i) => { const y = 500 - q * 3.1, [, r, t] = B[i].children; r.setAttribute('y', y); r.setAttribute('height', 500 - y); t.setAttribute('y', 480); t.textContent = `${Math.round(q)}%`; }), ctl = s.html('<div class="ctl" style="left:940px;top:200px"><button type="button">cut again</button></div>'); ctl.firstChild.addEventListener('click', () => put(shuffled()));
      code(s, 'train_test_split(features, labels, stratify=labels)', 60, 150, 2); s.on((n) => { ctl.style.visibility = n === 1 ? '' : 'hidden'; put(n === 2 ? [38.4, 38.2, 38.5] : same); });
    },
  });

  S.push({
    id: 'data-leakage', title: 'Data leakage: split first, then learn numbers', steps: 4,
    say: ['We filled the ages with the median of all 891 passengers: 28.', 'But the test passengers were part of this median. The training saw a little of the test.', 'The right order: split first, and take the median of the training set: 28.75.', 'A pipeline does this for you. It learns every number from the training set only.'],
    notes: 'This is a correction for the simple way that we used. When I fill the missing values, or when I scale, I learn a number from the data. This number must come only from the training set. If it comes from all the data, the test is not completely new any more. This is called data leakage. Here the difference is very small, 28 or 28.75. But in other problems it can give you a very good result that is not true. The pipeline of scikit-learn is the easy way to be safe, and it also works inside the cross-validation.',
    draw(s) {
      const col = (c, n, x) => s.g(`<path ${dot(c, 15)} d="${dots(Array.from({ length: n }, (_, i) => [(i % 12) * 23, Math.floor(i / 12) * 23]))}"/>`, { 0: { x, y: 215 } }); col('sa', 60, 90); col('sb', 24, 500); col('sc', 24, 900); s.t('training', 215, 180, 'bold m ta'); s.t('validation', 625, 180, 'bold m tb'); s.t('test', 1025, 180, 'bold m tc');
      s.pen('M215,335L560,410', 0, 'sa', 2); s.pen('M625,265V400', 0, 'sb', 2); s.pen('M1025,265L700,410', 0, 'sc', 2); s.t('median = 28', 630, 465, 'lg m', 0, 2); s.g('<circle class="s n sb" style="stroke-width:7" r="60"/><path class="s n sb" style="stroke-width:7" d="M-42,-42L42,42"/>', { 1: { x: 860, y: 340, k: .8 }, 2: { o: 0 } });
      s.pen('M215,335V400', 2, 'sa'); s.t('median = 28.75', 90, 450, 'lg ta', 2); s.pen('M420,436C500,430 600,380 625,285M612,302L625,285L640,300', 2, 'sa'); s.pen('M420,440C700,450 1000,420 1025,285M1012,302L1025,285L1040,300', 2, 'sa'); s.t('use the same number here', 720, 505, 'dim', 2); code(s, "make_pipeline(SimpleImputer(strategy='median'), SVC())", 60, 570, 3);
    },
  });

  const SIX = [['line', 'Logistic regression', 77, 68.7], ['tree', 'Decision tree', 76.4, 67.7], ['svm', 'SVM', 68, 40], ['forest', 'Random forest', 75.8, 68.6], ['boost', 'Gradient boosting', 80.9, 73.8], ['ada', 'AdaBoost', 76.4, 68.7]];
  S.push({
    id: 'train-six-models', title: 'Training: six models, the same two lines', steps: 2,
    say: ['We do not know which model is the best. So we try six of them.', 'For every model, the code is the same: make it, and call fit.'],
    notes: 'This is the part that you know best, you did it since the beginning of the course. We take six different models and train each one on the same training data. We do not change the hyperparameters now. We only want a short list. Scikit-learn makes it easy, because every model has the same methods: fit, predict and score.',
    draw(s) { SIX.forEach(([m, t], i) => { const x = 230 + (i % 3) * 410, y = 200 + Math.floor(i / 3) * 175; s.g(M[m], { 0: { x, y } }, { d: i * 90 }); s.t(t, x, y + 78, 'bold m'); }); code(s, 'model = SVC()', 60, 520, 1); code(s, 'model.fit(features_train, labels_train)', 60, 562, 1); },
  });

  S.push({
    id: 'compare-the-models', title: 'Compare: accuracy and F1 on the validation set', steps: 4, tight: true,
    say: ['The accuracy of the six models on the validation set.', 'Remember the baseline: “everybody died” already gives 61% here.', 'The F1 score shows the difference better. The SVM finds few survivors.', 'Gradient boosting is the best in both. We choose it.'],
    notes: 'These numbers are the output of the notebook. We compare the models on the validation data with two metrics. Look at the SVM: its accuracy is 68 percent and does not look so bad, but its F1 score is only 40 percent. The gradient boosting is the best here. The other models are very close to each other. With only 178 passengers, a difference of one or two percent can be luck.',
    draw(s) {
      const X0 = 340, X1 = 800, k = 3.6; s.t('accuracy', X0, 160, 'bold ta'); s.t('F1 score', X1, 160, 'bold tc', 2); SIX.forEach(([, t, a, f], i) => { const y = 205 + i * 62, o = i === 4 ? 1 : .35; s.g(`<text class="bold">${t}</text>`, { 0: { x: 60, y: y + 10 }, 3: { o } }); s.g(`<rect class="solid-a" x="${X0}" y="${y - 20}" width="${a * k}" height="40" rx="5"/><text class="bold" x="${X0 + a * k + 12}" y="${y + 10}">${Math.round(a)}%</text>`, { 0: {}, 3: { o } }, { d: i * 60 }); s.g(`<rect style="fill:var(--c)" x="${X1}" y="${y - 20}" width="${f * k}" height="40" rx="5"/><text class="bold" x="${X1 + f * k + 12}" y="${y + 10}">${Math.round(f)}%</text>`, { 2: {}, 3: { o } }, { d: i * 60 }); });
      s.g(`<path class="s n sb" style="stroke-width:5" d="M${X0 + 60.7 * k},178V545"/>`, { 1: {} }); s.t('baseline 61%', X0 + 60.7 * k, 580, 'sm bold m tb', 1);
    },
  });

  S.push({
    id: 'test-once', title: 'Testing: one time, at the end', steps: 3,
    say: ['Now we open the test set, for the chosen model only.', 'Gradient boosting: 83% accuracy, and an F1 score of 80%.', 'A simple rule, “women survived, men died”, already gives 79%. Always compare.'],
    notes: 'The test set is data that we have not touched. It tells us if we really did well, or if we overfitted the validation data by accident. The accuracy is 83 percent and the F1 score is 80 percent. Then ask: is this good? The answer depends on what you compare with. The rule with only the sex has an accuracy of 79 percent on the same test set. So the model is better, but only by about four percent. This does not mean that the work is useless. It means that the sex has most of the information.',
    draw(s) {
      s.g(`<path ${dot('sc', 13)} d="${dots(Array.from({ length: 179 }, (_, i) => [Math.floor(i / 15) * 22, (i % 15) * 22]))}"/>`, { 0: { x: 90, y: 180 } }); s.t('179 new passengers', 90, 550, 'bold tc'); s.g(M.boost, { 0: { x: 572, y: 240, k: 1.25 } }); s.pen('M375,240H440M426,228L440,240L426,252', 0, 'sl'); s.t('83%', 700, 270, 'xl ta', 1); s.t('accuracy', 890, 225, 'bold', 1); s.t('F1 score 80%', 890, 265, 'dim', 1);
      s.g(`${at(-40, 0, Pic.person('a'))}${at(40, 0, Pic.person(''))}`, { 2: { x: 572, y: 435, k: 1.1 } }); s.t('79%', 700, 465, 'xl tb', 2); s.t('the simple rule', 890, 460, 'bold', 2);
    },
  });

  /* ---- Tuning ---- */
  const V = ['0.01', '0.1', '1', '10', '100'], RAW = [[64.6, 64.6, 64.6, 64.6, 64.6], [65.7, 64.6, 64.6, 64.6, 64.6], [69.9, 76.4, 72.3, 69.3, 69.7], [80.7, 75.5, 72.3, 69.3, 69.5], [80.3, 74.9, 71.4, 69.5, 69.5]], SCALED = [[64.6, 64.6, 64.6, 64.6, 64.6], [71.9, 72.1, 64.8, 64.6, 64.6], [81.1, 81.6, 78.7, 71.9, 71.2], [83.1, 80.9, 78.5, 71.4, 70.2], [81.3, 78.8, 77.7, 70.8, 70]];
  /* A table of 5 values of C and 5 values of gamma, darker when the score is higher. */
  function table(s, from) {
    const X = (j) => 220 + j * 115, Yy = (i) => 235 + i * 66; s.t('gamma', X(2), 155, 'bold m tc'); s.t('C', 90, Yy(2) + 10, 'bold tc'); V.forEach((v, i) => { s.t(v, X(i), 193, 'sm m dim'); s.t(v, 150, Yy(i) + 9, 'sm e dim'); });
    const C = V.flatMap((_, i) => V.map((_, j) => { s.g('<rect class="s n sl" style="stroke-width:2" x="-54" y="-30" width="108" height="60" rx="5"/>', { 0: { x: X(j), y: Yy(i) } }); return s.g('<rect style="fill:var(--a)" x="-54" y="-30" width="108" height="60" rx="5"/><text class="bold m" y="10"></text>', { [from]: { x: X(j), y: Yy(i) } }, { d: (i * 5 + j) * 60 }); }));
    return { X, Y: Yy, set: (T) => C.forEach((e, k) => { const v = T[Math.floor(k / 5)][k % 5]; e.firstChild.style.opacity = Math.max(.05, (v - 62) / 21) * .55; e.lastChild.textContent = v.toFixed(0); }) };
  }
  S.push({
    part: 'Tuning', icon: ICON.tune, next: 'Next: tune the models', lead: 'We used every model with its default values. Can we do better?',
    id: 'grid-search', title: 'Grid search: try every pair', steps: 4,
    say: ['The SVM was weak: 68% accuracy, 40% F1. But it is a strong model. Maybe we can tune it.', 'It has two important knobs, C and gamma. Five values for each give 25 pairs.', 'Grid search trains the SVM with every pair, and writes a score.', 'The best pair is C = 10 and gamma = 0.01, with a score of 81%.'],
    notes: 'We did not do the tuning before the validation, and we should do it for every good model. I take the SVM as an example, because I expected more from it. The kernel is RBF. C and gamma each have five values: 0.01, 0.1, 1, 10 and 100. So there are 25 combinations. You give the grid and the model to GridSearchCV, you call fit, and it does everything. The numbers here are the mean scores for our training data. What does the score mean? We see it on the next slide.',
    draw(s) {
      const t = table(s, 2); t.set(RAW); s.g(`${M.svm}`, { 0: { x: 960, y: 245, k: 1.5 } }); s.t('68%', 960, 390, 'xl m tb', 0, 1); s.t('5 × 5 = 25 pairs', 960, 380, 'lg m', 1, 3); s.t('81%', 960, 400, 'xl m ta', 3); s.t('C = 10, gamma = 0.01', 960, 450, 'bold m', 3); s.g('<rect class="s n sb" style="stroke-width:7" x="-56" y="-32" width="112" height="64" rx="7"/>', { 3: { x: t.X(0), y: t.Y(3) } }); code(s, 'GridSearchCV(SVC(), grid)', 760, 550, 2);
    },
  });

  const FOLD = [82, 74, 81, 81, 85];
  S.push({
    id: 'five-scores-for-a-pair', title: 'Grid search: five scores for one pair', steps: 4, tight: true,
    say: ['Take one pair. Cut the training data into five parts, train on four, and test on one.', 'Do it five times, each time with another part for the test. The average is the score.', 'This is k-fold cross-validation. For 25 pairs, we train 125 times.', 'Then the best pair is trained again, on all the training data. This is your model.'],
    notes: 'This is what happens inside. For one pair, it makes five models and gets five scores, and it takes the average. The folds are only for the evaluation. In the end, the winner is trained one more time on all the data that you gave to fit. This is the training set, not the validation or the test set. The attribute cv_results_ shows all the scores. The default number of folds in scikit-learn is five, and you can change it with cv.',
    draw(s) {
      FOLD.forEach((v, i) => { const y = 190 + i * 62; for (let j = 0; j < 5; j++) s.g(`<rect class="${i === j ? 'solid-b' : 'fa'}" width="118" height="46" rx="5"/><text class="sm m" x="59" y="31" ${i === j ? 'style="fill:var(--ground);font-weight:700"' : ''}>${i === j ? 'test' : 'train'}</text>`, { [i ? 1 : 0]: { x: 60 + j * 126, y: y - 23 } }, { d: i * 130 + j * 20 }); s.t(`${v}%`, 720, y + 14, 'lg', i ? 1 : 0); });
      s.pen('M825,175H845V455H825', 1, 'sl'); s.t('average', 880, 285, 'bold', 1); s.t('81%', 880, 370, 'xl ta', 1); s.t('25 × 5 = 125', 880, 440, 'lg tc', 2); s.g(`<rect class="solid-a" width="622" height="50" rx="5"/><text class="bold m" x="311" y="35" style="fill:var(--ground)">train on everything</text>`, { 3: { x: 60, y: 500 } }); s.t('+ 1', 720, 540, 'lg ta', 3); code(s, 'cv_results_', 880, 535, 3);
    },
  });

  S.push({
    id: 'scale-the-features', title: 'Scaling: the real problem of the SVM', steps: 4,
    say: ['After the grid search, the SVM has 72% on the validation set. It is still weak. Why?', 'An RBF SVM uses distances. In our data, 22 pounds count much more than man or woman.', 'Scale the features, and the sex counts more than the price. This is what we want.', 'The SVM with default values goes from 68% to 79%. No grid search was needed.'],
    notes: 'I added this slide, because the hyperparameters are not the main reason. The fare goes from 0 to 512, and all the other columns are small numbers. So the distance between two passengers is almost only the fare, and the model does not see the sex. The StandardScaler gives every feature a similar range: it subtracts the mean and divides by the standard deviation. Sex has two one-hot columns here, so the distance is the square root of two before scaling. Trees do not need scaling, and this is why the tree models had no problem.',
    draw(s) {
      const who = (x, c, t, f) => { s.g(Pic.person(c), { 1: { x, y: 240, k: 1.25 } }); s.t(t, x, 330, 'bold m', 1); s.t(f, x, 366, 'sm m dim', 1); }; s.g(M.svm, { 0: { x: 300, y: 340, k: 2.2 }, 1: { o: 0 } }); s.t('68%', 540, 370, 'xl', 0, 1); s.pen('M745,342H860M842,326L860,342L842,358', 0, 'sl', 1); s.t('72%', 890, 370, 'xl tb', 0, 1);
      who(160, 'a', 'woman', 'fare 8'); who(560, '', 'man', 'fare 8'); who(960, '', 'man', 'fare 30'); s.pen('M225,240H495', 1, 'sl'); s.pen('M625,240H895', 1, 'sl'); [['1.4', '22', 1, 2, 'dim', 'tb'], ['3.0', '0.4', 2, 3, 'ta', 'dim']].forEach(([a, b, p, q, c, d]) => { s.t(a, 360, 215, `lg m ${c}`, p, q === 3 ? 99 : q); s.t(b, 760, 215, `lg m ${d}`, p, q === 3 ? 99 : q); }); s.t('distance', 560, 160, 'dim m', 1);
      code(s, 'make_pipeline(StandardScaler(), SVC())', 60, 430, 2); s.t('68%', 60, 555, 'xl tb', 3); s.pen('M265,527H380M362,511L380,527L362,543', 3, 'sl'); s.t('79%', 410, 555, 'xl ta', 3); s.t('validation accuracy', 620, 545, 'bold', 3);
    },
  });

  S.push({
    id: 'scale-then-search', title: 'Grid search again: with scaled features', steps: 3, tight: true,
    say: ['The table without scaling. Only a few pairs work.', 'With scaling, many more pairs are good, and the best one is better.', 'Now 80% on the validation set. The SVM is almost as good as gradient boosting.'],
    notes: 'We do the same grid search after scaling. The good area is much larger, so it is easier to find a good pair. The best pair is again C equals 10 and gamma equals 0.01, and its score is 83 percent in the cross-validation. On the validation set it has 80 percent accuracy and an F1 score of 72 percent. Gradient boosting had 81 and 74. The lesson: before you search for hyperparameters, check that the model gets the data in the right form.',
    draw(s) {
      const t = table(s, 0); s.g('<rect class="s n sb" style="stroke-width:7" x="-56" y="-32" width="112" height="64" rx="7"/>', { 0: { x: t.X(0), y: t.Y(3) } }); const ctl = s.html('<div class="ctl" style="left:800px;top:190px"><button type="button">not scaled</button><button type="button">scaled</button></div>'), B = word(s, 800, 345, 'xl ta'), go = (i) => { t.set(i ? SCALED : RAW); B.textContent = i ? '83%' : '81%'; }, mark = choice(ctl, go); s.t('best score', 1000, 340, 'bold'); s.t('on the validation set:', 800, 435, '', 2); s.t('SVM 80%', 800, 490, 'lg tb', 2); s.t('gradient boosting 81%', 800, 545, 'lg ta', 2); s.on((n) => { mark(+(n > 0)); go(+(n > 0)); });
    },
  });
  void mono;
})();
