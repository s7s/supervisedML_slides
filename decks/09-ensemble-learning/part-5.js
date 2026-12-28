/* Stacking and the review. */
(() => {
  const S = window.SCENES, { cell, at, word, MODEL } = EN, THREE = [MODEL.line, MODEL.tree, MODEL.knn], X = [300, 640, 980];
  S.push({
    part: 'Stacking', icon: `${at(-30, 26, MODEL.line, .4)}${at(30, 26, MODEL.tree, .4)}${at(0, -20, Pic.robot, .55)}<path class="s n sl" style="stroke-width:4" d="M-26,4L-14,-6M26,4L14,-6"/>`, lead: 'We always used a vote or an average. Can a model do this job?',
    id: 'learn-to-mix', title: 'Stacking: a model that mixes the answers', steps: 4,
    say: ['Three models predict the price of a house, in millions.', 'The average is 2.9. But is every model equally good?', 'One model may be better for small houses, and another for large houses.', 'So we train one more model. It learns how to mix them, and it is called the blender.'],
    notes: 'I asked you before if the average is the best way. The average says that all the models are the same, but some are better, and some are better only in a certain range. In stacking, the predictions of the three models are the features of a new model. This model is called the blender, because it mixes the answers of the models below. It can be a linear regression, and then it learns one weight for each model. It can also be a more complex model.',
    draw(s) {
      s.g(Pic.house('c'), { 0: { x: 640, y: 555, k: 1 } }); THREE.forEach((m, i) => { s.pen(`M${640 + (X[i] - 640) * .15},510L${X[i] + (640 - X[i]) * .12},470`, 0, 'sl'); s.g(m, { 0: { x: X[i], y: 425 } }); s.t(['3.1', '2.7', '2.9'][i], X[i], 355, 'lg m ta'); s.pen(`M${X[i] + (640 - X[i]) * .08},318L${640 + (X[i] - 640) * .22},270`, 1, 'sl'); }); s.t('average: 2.9', 640, 215, 'lg m tb', 1, 3); s.g(Pic.robot, { 3: { x: 640, y: 215, k: 1 } }); s.t('the blender', 730, 225, 'lg', 3); s.t('3.0', 500, 230, 'xl m tc', 3); s.t('small houses', X[0], 555, 'bold m tc', 2); s.t('large houses', X[2], 555, 'bold m tc', 2);
    },
  });

  S.push({
    id: 'train-the-blender', title: 'Stacking: train the blender with new data', tight: true, steps: 5,
    say: ['Divide the training data in two parts.', 'Train the three models with part 1.', 'They predict the prices of part 2. They have never seen these houses.', 'Three predictions and the real price: this is the data of the blender.', 'Train the blender. It learns which model to trust.'],
    notes: 'Why do we need the second part? In real life, the models get houses that they have never seen. If the blender learns from houses that the models already know, their predictions look too good. The blender would trust a model that only remembers the training data. So the blender must learn in the same situation as in real use. In scikit-learn, the StackingRegressor and StackingClassifier use cross-validation for this, so all the data is used and nothing is lost.',
    draw(s) {
      const home = (c) => `<g transform="scale(.55)">${Pic.house(c)}</g>`; for (let i = 0; i < 10; i++) s.g(home(i < 5 ? 'a' : 'c'), { 0: { x: (i < 5 ? 90 : 760) + (i % 5) * 56 + (i < 5 ? 0 : 60), y: 175 } }, { d: i * 40 }); s.t('part 1', 400, 187, 'lg ta'); s.t('part 2', 780, 187, 'lg e tc');
      const mx = [130, 280, 430]; THREE.forEach((m, i) => { s.g(m, { 1: { x: mx[i], y: 335, k: 1.05 } }, { d: i * 100 }); }); s.pen('M210,215L170,275M230,215L270,275M250,215L400,275', 1, 'sa'); s.pen('M800,215C740,290 620,335 500,335M518,322L500,335L518,348', 2, 'sc');
      const cols = [640, 760, 880, 1060], D = [['3.1', '2.7', '2.9', '3.0'], ['1.8', '2.2', '2.0', '1.9'], ['4.0', '3.6', '4.4', '4.1']]; ['model 1', 'model 2', 'model 3', 'real price'].forEach((t, i) => s.t(t, cols[i], 415, `sm bold m ${i > 2 ? 'tb' : 'ta'}`, i > 2 ? 3 : 2)); D.forEach((r, j) => r.forEach((v, i) => s.t(v, cols[i], 460 + j * 48, `lg m ${i > 2 ? 'tb' : ''}`, i > 2 ? 3 : 2))); s.g(Pic.robot, { 4: { x: 280, y: 510, k: 1.05 } }); s.pen('M575,505H365M383,492L365,505L383,518', 4, 'sl'); s.t('blender', 145, 520, 'lg m', 4);
    },
  });

  S.push({
    id: 'more-layers', title: 'Stacking: add one more layer', steps: 3,
    say: ['This is what we have: three models, and one blender.', 'We can train three different blenders, and one more model above them.', 'Every layer needs its own part of the data.'],
    notes: 'This is why the name is stacking: we put models on top of models. For two layers of blenders we need three parts of the data. Part one trains the first models, part two trains the blenders, and part three trains the last one. From outside, all of this is only one model. In practice, one blender is usually enough. More layers need more data and more time, and the result is only a little better.',
    draw(s) {
      const row = (y, m, st, k = .95) => m.forEach((p, i) => s.g(p, { [st]: { x: X[i], y, k } }, { d: i * 80 })), web = (a, b, st) => X.forEach((p) => X.forEach((q) => s.pen(`M${p},${a}L${q},${b}`, st, 'sl').style.strokeWidth = 3)); row(530, THREE, 0); s.g(Pic.robot, { 0: { x: 640, y: 355, k: .95 }, 1: { x: 640, y: 180 } }); [0, 1, 2].forEach((i) => s.g(Pic.robot, { 1: { x: X[i], y: 355, k: .8 } }, { d: i * 80 })); X.forEach((p, i) => { s.pen(`M${p},480L${640 + (p - 640) * .1},410`, 0, 'sl', 1); s.pen(`M${p},300L${640 + (p - 640) * .15},235`, 1, 'sl'); void i; }); web(480, 400, 1); ['part 1', 'part 2', 'part 3'].forEach((t, i) => s.t(t, 1200, 540 - i * 175, 'lg e tc', 2));
    },
  });

  /* ---- Review ---- */
  S.push({
    part: 'Review', lead: 'That was the last method. Let us compare, practise and collect.', icon: '<path class="s n sa" style="stroke-width:10" d="M-26,0L-8,20L28,-22"/>',
    id: 'bagging-or-boosting', title: 'Bagging or boosting: what is the difference?', steps: 5,
    say: ['Two ways to combine many trees.', 'In bagging the trees work at the same time. In boosting, one after the other.', 'A forest uses deep trees. Boosting uses very small trees.', 'So bagging fixes overfitting, and boosting fixes underfitting.', 'More trees are safe in a forest. In boosting, too many trees overfit.'],
    notes: 'A deep tree has low bias and high variance. The vote reduces the variance. A stump has high bias, and boosting reduces the bias step by step. So a random forest is not really a group of weak learners, because each tree is strong but unstable. For a table of data, start with a random forest, because it works well without tuning. Then try XGBoost with tuning, because it is often a little better.',
    draw(s) {
      s.t('Bagging', 490, 190, 'lg m ta'); s.t('Boosting', 930, 190, 'lg m tb'); s.t('random forest', 490, 232, 'sm m dim'); s.t('AdaBoost, XGBoost', 930, 232, 'sm m dim'); [['order', 'together', 'one by one'], ['trees', 'deep', 'very small'], ['fixes', 'overfitting', 'underfitting'], ['many trees', 'safe', 'can overfit']].forEach((r, i) => r.forEach((t, j) => s.t(t, [60, 490, 930][j], 320 + i * 82, j ? 'lg m' : 'lg dim', i + 1)));
    },
  });

  S.push({
    id: 'practice-notebooks', title: 'Practice: three notebooks', steps: 1,
    notes: 'In the first notebook you build a forest by hand from three trees, and then with the library. In the second you do the same emails with AdaBoost. In the third you use XGBoost with the age example. The labels in this notebook are a little different from the labels in the slides, so the numbers will not be the same. Draw the regions of every tree, because this is the best way to see what the group does.',
    draw(s) {
      s.say.remove(); const code = (t) => `<span style="font-family:Consolas,monospace;font-weight:700;color:var(--a)">${t}</span>`, link = (p, t) => `<a href="https://colab.research.google.com/github/s7s/machine_learning_1/blob/master/${p}.ipynb" target="_blank" rel="noopener" style="font-size:42px;font-weight:700;letter-spacing:-.02em">${t}</a>`;
      s.html(`<ul class="fill" style="position:absolute;left:60px;right:60px;top:140px">${[['decision_trees/random_forest', 'Random forest', `Use ${code('RandomForestClassifier')} with 5 trees and a depth of 1.`], ['ensemble_methods/AdaBoost', 'AdaBoost', `Use ${code('AdaBoostClassifier')} with 6 learners. Draw each one.`], ['ensemble_methods/XGBoost', 'XGBoost', `Use ${code('XGBRegressor')} with 3 trees, a depth of 2 and a rate of 0.7.`]].map(([p, t, d]) => `<li style="margin-bottom:44px;font-size:32px">${link(p, t)}<br><span style="display:inline-block;margin-top:10px">${d}</span></li>`).join('')}</ul>`);
    },
  });

  const QUIZ = [
    ['100 people vote, but they all copy the same friend. Is the group better than one person?', ['Yes', 'No'], 1, 'The vote helps only when the mistakes are different.'],
    ['Three models give 90%, 40% and 45% for cat. What does soft voting say?', ['Cat', 'Dog'], 0, 'The average is 58%. Hard voting says dog, because two models are below 50%.'],
    ['One sample has the same point three times. Is this bagging or pasting?', ['Bagging', 'Pasting'], 0, 'In bagging we put the ball back, so a point can come again.'],
    ['An AdaBoost model has an accuracy of 50%. How large is its vote?', ['Zero', 'One half'], 0, 'The odds are 1, and the logarithm of 1 is zero. It is like a coin.'],
    ['What does the second tree of XGBoost predict?', ['The label', 'The error that is left'], 1, 'It predicts the residual. Then we add it to the first prediction.'],
    ['The validation error goes up when you add trees. Which model is it?', ['A random forest', 'A boosting model'], 1, 'In a forest, more trees are safe. In boosting, they can learn the noise.'],
    ['Which data trains the blender in stacking?', ['Data the models have seen', 'Data the models have not seen'], 1, 'In real use the models also get new data.'],
  ];
  S.push({
    id: 'check-yourself', title: 'Quiz: check yourself', steps: QUIZ.length,
    notes: 'Let the room answer before you click a choice. The clicker moves to the next question. For the fourth question, ask also what happens with an accuracy of 10 percent. The vote is negative, so we do the opposite of what the model says.',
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
    say: ['A group is better than one model, if the mistakes are different.', 'Voting: different models on the same data. Soft voting uses the probabilities.', 'Bagging: the same model on random samples. With random columns, it is a random forest.', 'AdaBoost: make the wrong points bigger, and give better models a larger vote.', 'XGBoost: each new tree predicts the error that is left.', 'Stacking: one more model learns how to mix the answers.'],
    notes: 'Let us collect what we have. All the methods today combine many models. The difference is how the models become different from each other, and how we mix their answers. If you remember only two things: random forest is the safe first choice for a table of data, and XGBoost is often the strongest when you tune it. The next lecture is the last one. It is about machine learning in practice. Please tell me what was too fast and what was clear.',
    draw(s) {
      const PX = (i) => 230 + (i % 3) * 410, PY = (i) => (i < 3 ? 215 : 440), d = (x, y, l, r = 13) => at(x, y, cell(l, r)), art = [
        `${[-76, -38, 0, 38, 76].map((x, i) => at(x, i % 2 ? -14 : 12, Pic.person(i === 2 ? 'c' : ''), .75)).join('')}`,
        `${at(-74, -20, MODEL.line, .65)}${at(0, -20, MODEL.svm, .65)}${at(74, -20, MODEL.knn, .65)}${d(-74, 46, 1)}${d(0, 46, 1)}${d(74, 46, 0)}`,
        `${at(-78, 0, MODEL.tree, .8)}${at(0, 0, MODEL.tree, .8)}${at(78, 0, MODEL.tree, .8)}`,
        `${d(-88, 4, 1, 9)}${d(-54, 4, 0, 14)}${d(-6, 4, 1, 24)}${d(68, 4, 0, 40)}`,
        '<path class="s n sl" style="stroke-width:4" d="M-90,-58V54H96"/><path class="s n sc" style="stroke-width:7" d="M-90,38H-50V8H-8V-14H36V-34H90"/><path class="s n sb" style="stroke-width:5" d="M-70,38V-6M-28,8V-26M14,-14V-40"/>',
        `${at(-70, 36, MODEL.line, .55)}${at(0, 36, MODEL.tree, .55)}${at(70, 36, MODEL.knn, .55)}${at(0, -36, Pic.robot, .6)}<path class="s n sl" style="stroke-width:4" d="M-62,6L-28,-20M62,6L28,-20"/>`,
      ];
      ['A group', 'Voting', 'Random forest', 'AdaBoost', 'XGBoost', 'Stacking'].forEach((t, i) => s.g(`${art[i]}<text class="m bold" y="108">${t}</text>`, { [i]: { x: PX(i), y: PY(i) } }));
    },
  });
  void word;
})();
