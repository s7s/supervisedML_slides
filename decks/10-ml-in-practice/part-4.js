/* Saving and using the model, and the review of the course. */
(() => {
  const S = window.SCENES, { cell, at, code, word, ICON, SHIP, MODEL } = ML, { choice, range, free } = Plot;

  S.push({
    part: 'Launch', icon: ICON.rocket, lead: 'We have a good model. Now somebody must be able to use it.',
    id: 'save-the-model', title: 'Save the model: train once, use it many times', steps: 3,
    say: ['The model lives in the memory. Close the notebook, and it is gone.', 'So we save it in a file. This takes one line.', 'Later, in another program, one line loads it again. No training is needed.'],
    notes: 'We use joblib. The method dump saves the model in a pickle file, and the method load reads it. Save the full pipeline, with the scaling and the filling of missing values, because a new passenger needs the same preparation. Use the same version of scikit-learn when you load it. And open only files that you trust, because a pickle file can run code on your computer.',
    draw(s) {
      s.g(MODEL.boost, { 0: { x: 220, y: 290, k: 1.5 } }); s.t('the trained model', 220, 400, 'bold m'); s.pen('M360,290H490M474,276L490,290L474,304', 1, 'sl'); s.g('<path class="s c" d="M-52,-68H26L52,-42V68H-52Z"/><path class="s n sc" d="M26,-68V-42H52"/><text class="bold m" y="22">.pkl</text>', { 1: { x: 580, y: 290, k: 1.1 } }); s.t('model.pkl', 580, 400, 'bold m tc', 1); s.pen('M670,290H800M784,276L800,290L784,304', 2, 'sl'); s.g(Pic.robot, { 2: { x: 930, y: 300, k: 1.5 } }); s.t('another program', 930, 400, 'bold m', 2); code(s, "joblib.dump(model, 'model.pkl')", 60, 500, 1); code(s, "model = joblib.load('model.pkl')", 60, 555, 2);
    },
  });

  S.push({
    id: 'use-the-model', title: 'Use the model: would you survive?', steps: 4, tight: true,
    say: ['This page loaded a saved gradient boosting model. A man of 25, in third class.', 'The same age and class, but a woman.', 'A woman in first class.', 'Now you. Choose a passenger, and the model answers.'],
    notes: 'This is a real model. I trained it on our training set with the same settings as in the notebook, and I saved it in a file. The page only loads the file and asks it. It has the same accuracy on the test set, 83 percent. Let the students give their own data. Then ask what the model knows and what it does not know. It gives a probability from old data. It does not know the story of one person. The fare here is the usual fare of the class, and the port is Southampton.',
    draw(s) {
      s.g(SHIP, { 0: { x: 270, y: 470, k: 1.35 } }); s.g('<path class="s n sa" style="stroke-width:5" d="M60,560q36,-18 72,0t72,0t72,0t72,0t72,0"/>'); const P = [Pic.person(''), Pic.person('a')].map((m) => s.g(m, { 0: { x: 270, y: 268, k: 1.65 } })), T = word(s, 270, 152, 'bold m');
      const V = word(s, 560, 260, 'xl'), D = word(s, 560, 310, 'bold'); s.g('<rect class="fb" width="600" height="34" rx="6"/>', { 0: { x: 560, y: 335 } }); const bar = s.g('<rect class="solid-a" height="34" rx="6"/>', { 0: { x: 560, y: 335 } }).firstElementChild; s.t('chance to survive, says the model', 760, 255, 'dim');
      const ctl = s.html(`<div class="ctl" style="left:560px;top:395px;flex-direction:column;align-items:flex-start;gap:8px"><span data-s style="display:flex;gap:26px"><button type="button">Man</button><button type="button">Woman</button></span><span data-c style="display:flex;gap:26px"><button type="button">1st class</button><button type="button">2nd class</button><button type="button">3rd class</button></span>${range('a', 'Age', 1, 80, 25, 1, 330)}<span>${range('b', 'SibSp', 0, 5, 0, 1, 130)} &nbsp; ${range('p', 'Parch', 0, 5, 0, 1, 130)}</span></div>`), [a, b, p] = ctl.querySelectorAll('input'); [a, b, p].forEach(free); let f = 0, c = 3;
      const go = () => { const q = Titanic.ask({ f, c, a: +a.value, b: +b.value, p: +p.value, m: [60, 14, 8][c - 1], e: 'S' }), y = q > .5; V.textContent = `${Math.round(q * 100)}%`; V.style.fill = y ? 'var(--a)' : 'var(--b)'; D.textContent = y ? 'survived' : 'died'; bar.setAttribute('width', 600 * q); T.textContent = `${f ? 'woman' : 'man'}, ${a.value}, ${['1st', '2nd', '3rd'][c - 1]} class`; P.forEach((e, i) => { e.style.visibility = i === f ? '' : 'hidden'; }); };
      const m1 = choice(ctl.children[0], (i) => { f = i; go(); }), m2 = choice(ctl.children[1], (i) => { c = i + 1; go(); }); [a, b, p].forEach((e) => e.addEventListener('input', go)); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; f = n === 0 ? 0 : 1; c = n < 2 ? 3 : 1; a.value = 25; b.value = p.value = 0; m1(f); m2(c - 1); go(); });
    },
  });

  const HOOD = (c) => `<path class="s ${c}" d="M-58,58Q-62,-52 0,-60Q62,-52 58,58Z"/>`, WEAR = '<path class="s n" d="M-14,42V62M14,42V62"/>';
  S.push({
    id: 'the-world-changes', title: 'Watch the model: the world changes', steps: 4,
    say: ['We trained a model for cats and dogs, and it works well.', 'Then a new fashion starts: pets with hoodies. The model never saw one.', 'The model did not change, but the world did. The accuracy goes down.', 'So we watch the model, collect new data, and train it again.'],
    notes: 'This is the last step of the checklist. After you launch the model you must keep watching it, because the environment changes. If you see that the results go down, you collect new data and you train again. This change has a name: data drift. The numbers in this picture are only an example. To watch the accuracy you need some true labels from the real use, so plan how you will get them.',
    draw(s) {
      s.g(Pic.cat, { 0: { x: 170, y: 260, k: 1.25 }, 1: { o: 0 } }); s.g(Pic.dog, { 0: { x: 360, y: 260, k: 1.25 }, 1: { o: 0 } }); s.g(`${HOOD('c')}${at(0, 4, Pic.cat, .82)}${WEAR}`, { 1: { x: 170, y: 260, k: 1.35 } }); s.g(`${HOOD('b')}${at(0, 4, Pic.dog, .82)}${WEAR}`, { 1: { x: 360, y: 260, k: 1.35 } }); s.g(Pic.robot, { 0: { x: 265, y: 470, k: 1.3 } }); s.t('?', 345, 460, 'xl tb', 1, 3);
      const g = Plot.axes(s, { x: 600, y: 170, w: 560, h: 340, xs: [0, 12], ys: [50, 100], yt: [60, 80], yl: 'accuracy (example)' }); s.t('months after the launch', 1160, 550, 'sm e dim'); const pen = (P, st, c) => { const e = s.pen('M' + P.map(([a, b]) => `${g.X(a)},${g.Y(b)}`).join('L'), st, c); e.style.strokeWidth = 7; }; pen([[0, 93], [1, 92.500], [2, 93.500], [3, 93]], 0, 'sa'); pen([[3, 93], [4, 90], [5, 84], [6, 77], [7, 72], [8, 69]], 2, 'sb'); pen([[8, 69], [8.300, 92], [9.500, 93], [11, 92.500], [12, 93]], 3, 'sa'); s.t('train again', g.X(8.3) + 14, g.Y(80), 'bold ta', 3);
    },
  });

  /* ---- Review ---- */
  S.push({
    part: 'Review', lead: 'The project is complete. Now it is your turn.', icon: '<path class="s n sa" style="stroke-width:10" d="M-26,0L-8,20L28,-22"/>',
    id: 'practice-notebook', title: 'Practice: do the full project', steps: 1,
    notes: 'The first notebook has the full Titanic project with empty places. You write the pandas code and train the six models. After you finish, do two things more: add the StandardScaler before the SVM, and use the pipeline so that nothing leaks. The checklist in the document has all the questions for each of the eight steps. Use it for your own project. The third link is for the project on the next slide. It was written for an older version of MediaPipe, so install that version, or use the new Face Landmarker.',
    draw(s) {
      s.say.remove(); s.html(`<ul class="fill" style="position:absolute;left:60px;right:60px;top:140px">${[['https://colab.research.google.com/github/s7s/machine_learning_1/blob/master/ML_in_practice/End_to_end_example.ipynb', 'The Titanic project', 'Explore, clean, prepare, train and save. Extra: scale the features before the SVM.'], ['https://docs.google.com/document/d/1z7OD71Tz3yWTnckilMCnPIWYFafK083A9S_ulgsvbsA/edit?usp=sharing', 'The project checklist', 'All the questions for each of the eight steps.'], ['https://colab.research.google.com/github/s7s/machine_learning_1/blob/master/ML_in_practice/ProjectHelper.ipynb', 'The head project: helper notebook', 'Read the points of a face, and draw the three angles.']].map(([u, t, d]) => `<li style="margin-bottom:44px;font-size:32px"><a href="${u}" target="_blank" rel="noopener" style="font-size:42px;font-weight:700;letter-spacing:-.02em">${t}</a><br><span style="display:inline-block;margin-top:10px">${d}</span></li>`).join('')}</ul>`);
    },
  });

  /* A simple head made of points. x goes right, y goes down and z comes to us. */
  const arc = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1))), pi = Math.PI, Zf = (x, y) => Math.sqrt(Math.max(0, 1 - (x / 1.02) ** 2 - (y / 1.32) ** 2)) * .85, on = (L) => L.map(([x, y]) => [x, y, Zf(x, y)]);
  const FACE = [on(arc(17, (t) => [-.9 * Math.cos(pi * t), .05 + 1.12 * Math.sin(pi * t)])), on(arc(9, (t) => [-.86 + 1.72 * t, -.35 - .72 * Math.sin(pi * t)])), ...[-1, 1].flatMap((q) => [on(arc(5, (t) => [q * (.17 + .5 * t), -.45 - .12 * Math.sin(pi * t)])), on(arc(9, (t) => [q * .41 + .16 * Math.cos(2 * pi * t), -.23 + .07 * Math.sin(2 * pi * t)]))]), [[0, -.3, .85], [0, -.12, .95], [0, .06, 1.08], [0, .2, 1.18]], [[-.17, .29, .88], [-.08, .32, .97], [0, .33, 1.02], [.08, .32, .97], [.17, .29, .88]], on(arc(13, (t) => [.31 * Math.cos(2 * pi * t), .64 + .12 * Math.sin(2 * pi * t)])).map(([x, y, z]) => [x, y, z + .05])];
  S.push({
    id: 'project-head-pose', title: 'Your project: where is the head looking?', steps: 5, tight: true,
    say: ['A library finds hundreds of points on a face. Your model reads them and predicts three angles.', 'Yaw: the head turns left or right, like “no”.', 'Pitch: the head goes up or down, like “yes”.', 'Roll: the head leans to one shoulder.', 'Turn the head yourself. The points move, and the angles are your labels.'],
    notes: 'This is the project of the course. The features are the points of the face from MediaPipe, and the labels are three numbers: yaw, pitch and roll. So it is a regression problem with three outputs. The data is AFLW2000, with a file of angles for each photo. Go through the eight steps. Think about the features: the position of the face in the photo and its size should not change the answer. So move the points so that the nose is at zero, and divide by the size of the face. The helper notebook shows how to read the points and how to draw the three axes.',
    draw(s) {
      const lines = FACE.map(() => s.g('<path class="s n sl" style="stroke-width:3"/>').firstElementChild), pts = s.g(`<path ${ML.dot('sa', 9)}/>`).firstElementChild, ax = ['sb', 'sc', 'sa'].map((c) => s.g(`<path class="s n ${c}" style="stroke-width:7"/>`).firstElementChild); [...lines, pts, ...ax].forEach((e) => { e.style.transition = 'none'; });
      const N = ['yaw', 'pitch', 'roll'].map((t, i) => { s.t(t, 740, 220 + i * 80, `lg ${['tc', 'tb', 'ta'][i]}`); return word(s, 1000, 220 + i * 80, 'lg e'); }), cur = [0, 0, 0], cx = 350, cy = 350, k = 165;
      const turn = ([x, y, z]) => { const [a, b, c] = cur.map((v) => v * pi / 180); [x, z] = [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)]; [y, z] = [y * Math.cos(b) - z * Math.sin(b), y * Math.sin(b) + z * Math.cos(b)]; [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)]; return [cx + x * k, cy + y * k]; }, str = (L) => 'M' + L.map((p) => turn(p).map((v) => v.toFixed(1)).join(',')).join('L');
      const draw = () => { FACE.forEach((L, i) => lines[i].setAttribute('d', str(L))); pts.setAttribute('d', ML.dots(FACE.flat().map(turn))); const o = [0, .2, 1.18]; [[.9, .2, 1.18], [0, -.7, 1.18], [0, .2, 2.05]].forEach((e, i) => ax[i].setAttribute('d', str([o, e]))); N.forEach((e, i) => { e.textContent = `${Math.round(cur[i])}°`.replace('-', '−'); }); };
      const ctl = s.html(`<div class="ctl" style="left:740px;top:425px;flex-direction:column;align-items:flex-start;gap:12px">${range('y', 'Yaw', -60, 60, 25, 1, 320)}${range('p', 'Pitch', -40, 40, 10, 1, 320)}${range('r', 'Roll', -40, 40, -10, 1, 320)}</div>`), I = [...ctl.querySelectorAll('input')]; I.forEach((e) => { free(e); e.addEventListener('input', () => { I.forEach((q, i) => { cur[i] = +q.value; }); draw(); }); });
      s.on((n, instant) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; const to = [[0, 0, 0], [40, 0, 0], [0, 25, 0], [0, 0, 25], [25, 10, -10]][n]; I.forEach((e, i) => { e.value = to[i]; }); Plot.glide(s, cur, to, 900, draw, instant); });
    },
  });

  const NEXT = [
    ['Mathematics', 'a', [['https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/', 'MIT 18.06SC: Linear Algebra'], ['https://ocw.mit.edu/courses/18-065-matrix-methods-in-data-analysis-signal-processing-and-machine-learning-spring-2018/', 'MIT 18.065: Matrix Methods']]],
    ['Machine learning', 'b', [['https://www.manning.com/books/grokking-machine-learning', 'Grokking Machine Learning'], ['https://www.oreilly.com/library/view/hands-on-machine-learning/9798341607972/', 'Hands-On Machine Learning, 2025'], ['https://www.coursera.org/specializations/machine-learning-introduction', 'Machine Learning Specialization']]],
    ['Deep learning', 'c', [['https://www.coursera.org/specializations/deep-learning', 'Deep Learning Specialization'], ['https://www.learnpytorch.io/', 'Learn PyTorch, a free online book'], ['https://www.coursera.org/professional-certificates/tensorflow-in-practice', 'TensorFlow Developer']]],
    ['Computer vision', 'ink', [['https://fpcv.cs.columbia.edu/', 'First Principles of Computer Vision'], ['https://cs231n.stanford.edu/', 'Stanford CS231n'], ['https://www.oreilly.com/library/view/practical-machine-learning/9781098102357/', 'Practical ML for Computer Vision']]],
  ];
  S.push({
    id: 'your-next-step', title: 'Your next step: from here to computer vision', steps: 1,
    notes: 'People ask me what to do after the course. If you want to be a computer vision engineer, this is the path: mathematics, machine learning, deep learning and computer vision. For mathematics, the two MIT courses are great, if you want to review. For machine learning, I always recommend the two books we used, and the specialization of Andrew Ng if you like videos. For deep learning you need the science and one tool, PyTorch or TensorFlow. For computer vision, start with the classical ideas and then the deep learning part. Hands-On Machine Learning now has a new edition with PyTorch.',
    draw(s) { s.say.remove(); s.html(`<div class="fill" style="position:absolute;left:60px;right:60px;top:135px;display:grid;grid-template-columns:repeat(auto-fit,minmax(500px,1fr));gap:34px 60px">${NEXT.map(([t, c, L]) => `<div><p style="font-size:40px;font-weight:700;letter-spacing:-.02em;color:var(--${c})">${t}</p>${L.map(([u, n]) => `<p style="margin-top:12px;font-size:29px"><a href="${u}" target="_blank" rel="noopener">${n}</a></p>`).join('')}</div>`).join('')}</div>`); },
  });

  const QUIZ = [
    ['62% of the passengers died. Your model has an accuracy of 63%. Is it good?', ['Yes', 'No'], 1, 'Saying “died” for everybody gives 62%. Always compare with a baseline.'],
    ['Two columns have a correlation of 0. Can they still have a clear relation?', ['Yes', 'No'], 0, 'Correlation sees only straight lines. A ring or a curve can give 0.'],
    ['The ages have some very large wrong values. How do you fill the holes?', ['With the mean', 'With the median'], 1, 'The outliers pull the mean, but not the median.'],
    ['Three cities: Cairo, Giza, Aswan. How do you give them to a linear model?', ['1, 2, 3', 'One-hot encoding'], 1, 'There is no order between cities, so each one gets its own column.'],
    ['When do you compute the median that fills the missing ages?', ['Before the split', 'After the split'], 1, 'Use only the training set. The test set must stay new.'],
    ['Grid search with 4 values of C, 3 of gamma and 5 folds. How many trainings?', ['12', '60, and one more'], 1, '4 × 3 × 5 = 60. Then the best pair is trained again on all the training data.'],
    ['Which model needs scaled features?', ['An RBF SVM', 'A decision tree'], 0, 'The SVM uses distances. A tree only asks if a value is larger than a number.'],
  ];
  S.push({
    id: 'check-yourself', title: 'Quiz: check yourself', steps: QUIZ.length,
    notes: 'Let the room answer before you click a choice. The clicker moves to the next question.',
    draw(s) {
      const box = s.html('<div class="fill" style="position:absolute;left:60px;top:150px;width:1120px"><p class="q" style="font-size:54px;line-height:1.15;font-weight:700;letter-spacing:-.025em;min-height:190px;text-wrap:balance"></p><p class="ctl" style="position:static;gap:60px;font-size:40px"><button type="button"></button><button type="button"></button></p><p class="f" aria-live="polite" style="margin-top:44px;font-size:32px;min-height:90px;max-width:1000px"></p></div>');
      const [q, f, bs] = [box.querySelector('.q'), box.querySelector('.f'), [...box.querySelectorAll('button')]], n9 = s.html('<p class="count" style="position:absolute;right:60px;top:48px;color:var(--dim)"></p>');
      s.say.remove();
      bs.forEach((b, i) => b.addEventListener('click', () => { const [, , right, why] = QUIZ[s.step], ok = right === i; bs.forEach((c, j) => c.setAttribute('aria-pressed', j === i)); f.innerHTML = `<b style="color:var(${ok ? '--a' : '--b'})">${ok ? 'Yes.' : 'Not quite.'}</b> `; f.append(why); }));
      s.on((n) => { q.textContent = QUIZ[n][0]; f.textContent = ''; n9.textContent = `${n + 1} of ${QUIZ.length}`; bs.forEach((b, i) => { b.textContent = QUIZ[n][1][i]; b.setAttribute('aria-pressed', 'false'); }); });
    },
  });

  S.push({
    id: 'summary', title: 'Summary: what to take with you', steps: 6,
    say: ['Frame the problem first, and find a baseline.', 'Look at the data in pictures. They show what the numbers hide.', 'Fix the missing values, and learn every number from the training set only.', 'Give the model good features: one-hot, groups, and the same scale.', 'Compare on validation, tune with cross-validation, and test one time.', 'Save it, use it, and keep watching. The world changes.'],
    notes: 'If you remember only one thing: most of the work is not the model. It is the problem and the data. We changed the scale of the features, and the SVM improved more than with the full grid search. Start simple, compare with a baseline, and keep the test set for the end.',
    draw(s) { [['frame', 'Problem'], ['explore', 'Explore'], ['clean', 'Clean'], ['prepare', 'Features'], ['tune', 'Compare and tune'], ['rocket', 'Launch']].forEach(([k, t], i) => s.g(`${at(0, 0, ICON[k], 1.45)}<text class="m bold" y="108">${t}</text>`, { [i]: { x: 230 + (i % 3) * 410, y: i < 3 ? 215 : 440 } })); },
  });

  const TEN = [['01-introduction', 'Introduction'], ['02-linear-regression', 'Linear Regression'], ['03-polynomial-regression', 'Polynomial Regression'], ['04-logistic-regression', 'Perceptron and Logistic Regression'], ['05-support-vector-machine', 'Support Vector Machine'], ['06-classification-performance', 'Classification Performance'], ['07-decision-trees', 'Decision Trees'], ['08-k-nearest-neighbors', 'K-Nearest Neighbors'], ['09-ensemble-learning', 'Ensemble Learning'], ['10-ml-in-practice', 'ML in Practice']];
  S.push({
    id: 'thank-you', title: 'Ten lectures: thank you!', steps: 1,
    notes: 'This was the last lecture. You started with emails and a simple rule, and you finished with a full project. Every lecture stays online, so you can come back to any slide. Please send me your feedback: what was clear, what was too fast, and what you want to see more. Thank you, and good luck with your projects.',
    draw(s) { s.say.remove(); s.html(`<div class="fill" style="position:absolute;left:60px;right:60px;top:150px;display:grid;grid-template-columns:repeat(auto-fit,minmax(500px,1fr));gap:28px 40px;font-size:30px">${TEN.map(([u, t], i) => `<p><b style="display:inline-block;width:48px;color:var(--${'abc'[i % 3]})">${i + 1}</b><a href="../${u}/" style="font-weight:700">${t}</a></p>`).join('')}</div>`); },
  });
  void cell;
})();
