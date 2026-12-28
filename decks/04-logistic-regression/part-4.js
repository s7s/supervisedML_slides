/* The review. */
(() => {
  const S = window.SCENES;
  S.push({
    part: 'Review', lead: 'That was the last new idea. Let us practise, then see what stays with us.', icon: '<path class="s n sa" style="stroke-width:10" d="M-26,0L-8,20L28,-22"/>',
    id: 'practice-notebooks', title: 'Practice: write both models yourself', steps: 1,
    notes: 'There are two notebooks. In the first one you write the perceptron: the step function, the score, the prediction, the error, the trick, and the loop that repeats it. In the second one you write logistic regression, and you will see how little changes: the sigmoid, the prediction and the log loss. After that both notebooks use scikit-learn, with the same class and a different loss. At the end of the second one there is real data about breast cancer. Try it with one feature, then with all the features, and then with the features on the same scale, and compare the results.',
    draw(s) {
      s.say.remove();
      const base = 'https://colab.research.google.com/github/s7s/machine_learning_1/blob/master/', code = (t) => `<span style="font-family:Consolas,monospace;font-weight:700;color:var(--a)">${t}</span>`, link = (p, t) => `<a href="${base}${p}" target="_blank" rel="noopener" style="font-size:44px;font-weight:700;letter-spacing:-.02em">${t}</a>`;
      s.html(`<ul class="fill" style="position:absolute;left:60px;right:60px;top:135px"><li style="margin-bottom:10px">${link('perceptron_algorithm/Coding_perceptron_algorithm.ipynb', '1. The perceptron')}</li><li style="margin-bottom:34px;font-size:32px">${code('step')}, ${code('score')}, ${code('prediction')}, ${code('error')}, then the trick and the loop.</li><li style="margin-bottom:10px">${link('logistic_regression/Coding_logistic_regression.ipynb', '2. Logistic regression')}</li><li style="margin-bottom:34px;font-size:32px">${code('sigmoid')}, ${code('prediction')}, ${code('log_loss')}, then the trick again.</li><li style="margin-bottom:16px;font-size:32px"><b>Then scikit-learn:</b> ${code('SGDClassifier')} with ${code('loss="perceptron"')} or ${code('loss="log_loss"')}</li><li style="font-size:32px"><b>Real data:</b> breast cancer, with one feature and with all of them.</li></ul>`);
    },
  });

  const QUIZ = [
    ['The boundary is x₁ + 2x₂ − 4 = 0. What does the perceptron say for the point (1, 1)?', ['1, happy', '0, sad'], [1], 'The score is 1 + 2 − 4 = −1. It is negative, so the step function gives 0.'],
    ['A perceptron classifies a point correctly. What does the line do?', ['It stays', 'It moves away'], [0], 'y − ŷ is 0, so nothing changes. In logistic regression it would move away a little.'],
    ['The score of a point is 0. What does logistic regression answer?', ['0', '0.5'], [1], 'The point is on the boundary, so the model has no preference.'],
    ['An alien is happy. Which prediction has the larger log loss?', ['0.4', '0.01'], [1], '−ln(0.4) is 0.92, but −ln(0.01) is 4.61. A confident mistake is very expensive.'],
    ['One-vs-one with 10 classes. How many models do you train?', ['10', '45'], [1], '10 · 9 / 2 = 45. With one-vs-rest it would be 10.'],
    ['Which models learn with w + η (y − ŷ) x?', ['The perceptron', 'Logistic regression'], [0, 1], 'Linear regression uses it too. Only the way to compute ŷ is different.'],
  ];
  S.push({
    id: 'check-yourself', title: 'Quiz: check yourself', steps: QUIZ.length,
    notes: 'Let the room answer before you click a choice. The clicker moves to the next question. For the first question ask someone to compute the score aloud. For the last question both answers are right, and there is even a third model that belongs to the list.',
    draw(s) {
      const box = s.html('<div class="fill" style="position:absolute;left:60px;top:150px;width:1120px"><p class="q" style="font-size:54px;line-height:1.15;font-weight:700;letter-spacing:-.025em;min-height:190px;text-wrap:balance"></p><p class="ctl" style="position:static;gap:60px;font-size:40px"><button type="button"></button><button type="button"></button></p><p class="f" aria-live="polite" style="margin-top:44px;font-size:32px;min-height:90px;max-width:1000px"></p></div>');
      const [q, f, bs] = [box.querySelector('.q'), box.querySelector('.f'), [...box.querySelectorAll('button')]], count = s.html('<p class="count" style="position:absolute;right:60px;top:48px;color:var(--dim)"></p>');
      s.say.remove();
      bs.forEach((b, i) => b.addEventListener('click', () => { const [, , right, why] = QUIZ[s.step], ok = right.includes(i); bs.forEach((c, j) => c.setAttribute('aria-pressed', j === i)); f.innerHTML = `<b style="color:var(${ok ? '--a' : '--b'})">${right.length > 1 ? 'Both.' : ok ? 'Yes.' : 'Not quite.'}</b> `; f.append(why); }));
      s.on((n) => { q.textContent = QUIZ[n][0]; f.textContent = ''; count.textContent = `${n + 1} of ${QUIZ.length}`; bs.forEach((b, i) => { b.textContent = QUIZ[n][1][i]; b.setAttribute('aria-pressed', 'false'); }); });
    },
  });

  S.push({
    id: 'summary', title: 'Summary: what to take with you', steps: 6,
    say: ['A classifier draws a boundary between the classes. The sign of the score tells the side.', 'The perceptron answers only yes or no. It learns from its mistakes, and then it stops.', 'Logistic regression answers with a probability. We choose where to cut.', 'Log loss makes a confident mistake very expensive.', 'Linear regression, the perceptron and logistic regression all learn with the same rule.', 'For many classes: one-vs-rest, one-vs-one, or one model with softmax.'],
    notes: 'Let us collect what we have. We started with aliens and a line. We measured the mistakes with the score, because counting them gives no slope. Then we made the step smooth, and the model could tell us how sure it is. We built the log loss from the probability of the truth. And we saw that the update rule is the same as before. In the next lecture we ask a new question: many lines can separate the same data without a mistake, so which one is the best? That is the support vector machine. Please tell me what was too fast and what was clear.',
    draw(s) {
      const X = (i) => 230 + (i % 3) * 410, Y = (i) => (i < 3 ? 215 : 440), at = (x, y, l, k = .62) => `<g transform="translate(${x},${y}) scale(${k})">${Pic.alien(l)}</g>`;
      const art = [
        `<path class="s n" style="stroke-width:6" d="M-60,58L60,-58"/>${at(-52, -22, 1, .85)}${at(52, 26, 0, .85)}`,
        '<path class="s n sa" style="stroke-width:7" d="M-100,45H0V-45H100"/>',
        '<path class="s n sa" style="stroke-width:7" d="M-100,45C-10,45 10,-45 100,-45"/><path class="s n sl dash" d="M0,-58V58"/>',
        '<path class="s n sl" d="M-95,-55V52H100"/><path class="s n sb" style="stroke-width:7" d="M-84,-52C-76,20 -30,42 92,48"/>',
        '<text class="lg m" style="font-size:44px" y="14">η <tspan style="fill:var(--c)">(y − ŷ)</tspan> x</text>',
        '<circle class="s a" cx="-70" cy="18" r="26"/><rect class="s b" x="-24" y="-8" width="50" height="50" rx="4"/><path class="s c" d="M74,-14L104,18L74,50L44,18Z"/>',
      ];
      ['The boundary', 'Perceptron: yes or no', 'Logistic: how sure', 'Log loss', 'One update rule', 'Many classes'].forEach((t, i) => s.g(`${art[i]}<text class="m bold" y="108">${t}</text>`, { [i]: { x: X(i), y: Y(i) } }));
    },
  });
})();
