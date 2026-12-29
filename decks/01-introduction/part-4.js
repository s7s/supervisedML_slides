/* Two more ways to divide machine learning, then the close. */
(() => {
  const S = window.SCENES;
  const TRI = 'M0,-14L13,11H-13Z', SQ = 'M-11,-11H11V11H-11Z';

  S.push({
    tight: true, part: 'Two more ways to divide it', next: 'Next: two more ways to divide it', lead: 'We divided learning by what the data gives us. There are two more ways.',
    icon: `<path class="s fa" d="M-38,-24Q30,-44 38,4Q24,42 -18,34Q-52,18 -38,-24Z"/><path class="solid-a" d="${TRI}"/>`,
    id: 'batch-or-online', title: 'Batch or online learning: train once, or keep going', steps: 4,
    say: ['Batch learning: train on the data we have, then use the model as it is.', 'The world changes, but the model does not. To update it, we train again from the start.', 'Online learning: the model keeps learning, a little each time new data arrives.', 'A decision tree is built again from all the data. A neural network can change its weights a little.'],
    notes: 'This is another way to divide machine learning. In batch learning I train the model on the data I have. If I like it I use it, and if the data changes I must build it again. In online learning new data comes and the model keeps learning from it. This is good for systems that receive data as a flow and must adapt quickly. A normal decision tree cannot simply be adjusted, because new data can change its first question, so we build it again. There are special trees that can learn from a stream, but we do not use them here. A neural network has weights, and each new example can move them a little, so it can learn online. We can also train it once and stop, and then it is batch learning.',
    draw(s) {
      const CUT = { 3: { o: 0 } };
      const r = Deck.random(12), P = Array.from({ length: 54 }, (_, i) => { const x = 110 + i * 20, m = x < 520 ? 450 : x < 760 ? 450 - (x - 520) * .85 : 246; return { x, y: m + Deck.normal(r) * 17 }; });
      s.g('<path class="s n sl" d="M80,130V570H1210"/>', { 0: {}, ...CUT }); s.t('Time', 1210, 602, 'sm e dim', 0, 3); s.t('Value', 94, 146, 'sm dim', 0, 3);
      P.forEach((p, i) => s.g('<circle class="solid-a" r="8"/>', { [p.x < 500 ? 0 : 1]: p, ...CUT }, { d: p.x < 500 ? i * 15 : (i - 20) * 28 }));
      s.pen('M100,450H500', 0, 'sb', 1); s.pen('M100,450H1190', 1, 'sb', 3);
      s.t('batch model', 1185, 490, 'e bold tb', 1, 3);
      let w = 450; const line = P.map((p) => { w += .3 * (p.y - w); return `${p.x},${w.toFixed(1)}`; });
      s.pen('M' + line.join('L'), 2, 'sc', 3); s.svg.lastElementChild.style.strokeWidth = 6;
      s.t('online model', 1185, 172, 'e bold tc', 2, 3);
      s.g('<path class="s n" d="M0,0V-140m-9,14l9,-14l9,14M0,0m-9,-14l9,14l9,-14"/>', { 1: { x: 960, y: 435 }, ...CUT }); s.t('error', 980, 375, '', 1, 3);

      // New data arrives: the tree is replaced by another tree, the network keeps its shape and only its weights move.
      const tree = (dots, links) => `<path class="s n" d="${links.map(([a, b]) => `M${dots[a].slice(0, 2)}L${dots[b].slice(0, 2)}`).join('')}"/>${dots.map(([x, y, c]) => (c ? `<rect class="s ${c}" x="${x - 17}" y="${y - 17}" width="34" height="34"/>` : `<circle class="s" cx="${x}" cy="${y}" r="19"/>`)).join('')}`;
      const A = [[0, -100], [-60, 0, 'a'], [60, 0], [15, 100, 'b'], [105, 100, 'a']], B = [[0, -100], [-60, 0], [60, 0], [-95, 100, 'b'], [-30, 100, 'a'], [30, 100, 'b'], [95, 100, 'a']];
      const L = [[-72, [-80, 0, 80]], [0, [-80, 0, 80]], [72, [-40, 40]]], W = [2, 5, 1.5, 6, 2, 3, 1.5, 4, 7, 3, 6, 2, 5, 1.5, 4], V = [4, 3, 2.5, 7, 1.5, 5, 2.5, 2, 6, 5, 4, 3, 7, 2.5, 2];
      const net = (w, c) => { let i = 0; return [0, 1].map((k) => L[k][1].map((y) => L[k + 1][1].map((v) => `<path class="s n ${c}" style="stroke-width:${w[i++]}" d="M${L[k][0]},${y}L${L[k + 1][0]},${v}"/>`).join('')).join('')).join('') + L.map(([x, ys]) => ys.map((y) => `<circle class="s" cx="${x}" cy="${y}" r="19"/>`).join('')).join(''); };
      s.t('Batch: decision tree', 325, 165, 'lg m tb', 3); s.t('Online: neural network', 950, 165, 'lg m tc', 3);
      [[tree(A, [[0, 1], [0, 2], [2, 3], [2, 4]]), tree(B, [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]), 155, 'a new tree', 'tb'], [net(W, ''), net(V, 'sc'), 780, 'same network, new weights', 'tc']].forEach(([one, two, x, t, c], i) => {
        const late = i * 1300;
        s.g(one, { 3: { x, y: 345 } }, { d: late });
        s.g('<path class="s n" d="M-45,0H45m-14,-10l14,10l-14,10"/><text class="sm m" y="-22">new data</text>', { 3: { x: x + 170, y: 345 } }, { d: late + 400 });
        s.g(two, { 3: { x: x + 340, y: 345 } }, { d: late + 800 });
        s.g(`<text class="m bold ${c}">${t}</text>`, { 3: { x: x + 170, y: 535 } }, { d: late + 800 });
      });
    },
  });

  S.push({
    id: 'instance-or-model', title: 'Instance-based or model-based: what do we keep?', steps: 4,
    say: ['Triangles and squares, and one new point. Which is it?', 'Instance based: compare it with the stored examples. Two of the nearest three are triangles.', 'Model based: first turn the examples into a boundary. Inside is triangle, outside is square.', 'Afterwards we can throw the examples away. The boundary is all we keep.'],
    notes: 'In instance-based learning I always carry the whole dataset. I put the new point among the old ones and see what it is closest to. Here two triangles and one square are nearest, so it is a triangle. In model-based learning I train a model first, and I only need to keep that shape: whatever falls inside is a triangle, whatever falls outside is a square. In this course the clear instance-based example is K-nearest neighbours, in lecture 8. Most of the others are model based. An SVM with a kernel is a little of both, because it keeps some of the examples, as we will see in lecture 5.',
    draw(s) {
      const N = { x: 700, y: 340 };
      const T = [[655, 300], [680, 405], [560, 330], [500, 270], [590, 430], [480, 400], [600, 235], [400, 340], [530, 490], [440, 470]], Q = [[772, 308], [830, 400], [860, 260], [790, 500], [940, 350], [700, 165], [960, 480], [300, 190], [250, 380], [310, 545], [860, 180], [660, 580], [1040, 280]];
      s.g('<path class="fa" d="M390,250C470,170 700,190 735,300C765,400 690,470 610,545C555,596 350,560 335,420C325,340 345,290 390,250Z"/>', { 2: {} });
      T.forEach(([x, y]) => s.g(`<path class="solid-a" d="${TRI}"/>`, { 0: { x, y, k: 1.2 }, 3: { o: .08 } })); Q.forEach(([x, y]) => s.g(`<path class="solid-b" d="${SQ}"/>`, { 0: { x, y, k: 1.2 }, 3: { o: .08 } }));
      s.pen('M390,250C470,170 700,190 735,300C765,400 690,470 610,545C555,596 350,560 335,420C325,340 345,290 390,250Z', 2);
      s.g('<circle class="s n dash" r="84"/>', { 1: N, 2: { o: 0 } });
      [T[0], T[1], Q[0]].forEach(([x, y]) => s.pen(`M${N.x},${N.y}L${x},${y}`, 1, '', 2));
      s.g('<circle class="s" r="17" style="stroke-width:5"/>', { 0: N, 1: { o: 0 } }); s.g(`<path class="s a" style="stroke-width:5;stroke:var(--ink)" d="${TRI}"/>`, { 1: { ...N, k: 1.6 } });
      s.t('?', 700, 310, 'lg m', 0, 1);
      s.t('2 triangles, 1 square', 1210, 200, 'e bold', 1, 2); s.t('inside: triangle', 1210, 200, 'e bold', 2);
    },
  });

  const QUIZ = [
    ['We use the size of a house to predict its price. Which one is the label?', ['Size', 'Price'], [1], 'The label is the value we want to predict. The size is a feature.'],
    ['A news site groups its articles by topic. Nobody told it the topics.', ['Supervised', 'Unsupervised'], [1], 'There are no labels, so the site is looking for groups. This is clustering.'],
    ['A bank looks for fraud, using old payments marked “fraud” or “normal”.', ['Supervised', 'Unsupervised'], [0], 'The old payments are labelled. Without those marks, it could use anomaly detection instead.'],
    ['A shop estimates how much money a visitor will spend.', ['Classification', 'Regression'], [1], 'The answer is a number.'],
    ['A phone turns your speech into text.', ['Classification', 'Regression'], [0], 'It chooses each piece of text from a known list, so each choice is a category.'],
    ['A social network suggests people you may know.', ['Supervised', 'Unsupervised'], [0, 1], 'Both can work. It can learn from past accepted requests, or look for groups of connected people.'],
    ['A robot learns to walk by trying, falling and trying again.', ['Supervised', 'Reinforcement'], [1], 'It learns from the results of its own actions, not from labelled examples.'],
    ['A model is trained again on all the data every month. Between trainings it does not change.', ['Batch', 'Online'], [0], 'It learns only when we train it again. An online model learns a little from each new example.'],
    ['A model keeps all the old examples and compares each new one with them.', ['Instance based', 'Model based'], [0], 'It needs the examples to answer. A model-based method keeps only what it learned from them.'],
  ];
  S.push({
    part: 'Review', lead: 'That was the last new idea. Let us see what stays with us.',
    icon: '<path class="s n sa" style="stroke-width:10" d="M-26,0L-8,20L28,-22"/>',
    id: 'check-yourself', title: 'Quiz: check yourself', steps: QUIZ.length,
    notes: 'Let the room answer before you click a choice. The clicker moves to the next question. For the friends question both answers can be right, so ask people to explain why they picked theirs. That explanation matters more than the answer.',
    draw(s) {
      const box = s.html('<div class="fill" style="position:absolute;left:60px;top:150px;width:1120px"><p class="q" style="font-size:54px;line-height:1.15;font-weight:700;letter-spacing:-.025em;min-height:190px;text-wrap:balance"></p><p class="ctl" style="position:static;gap:60px;font-size:40px"><button type="button"></button><button type="button"></button></p><p class="f" aria-live="polite" style="margin-top:44px;font-size:32px;min-height:90px;max-width:1000px"></p></div>');
      const [q, f, bs] = [box.querySelector('.q'), box.querySelector('.f'), [...box.querySelectorAll('button')]];
      const count = s.html('<p class="count" style="position:absolute;right:60px;top:48px;color:var(--dim)"></p>');
      s.say.remove();
      bs.forEach((b, i) => b.addEventListener('click', () => {
        const [, , right, why] = QUIZ[s.step], ok = right.includes(i);
        bs.forEach((c, j) => c.setAttribute('aria-pressed', j === i));
        f.innerHTML = `<b style="color:var(${ok ? '--a' : '--b'})">${right.length > 1 ? 'It depends.' : ok ? 'Yes.' : 'Not quite.'}</b> `; f.append(why);
      }));
      s.on((n) => { q.textContent = QUIZ[n][0]; f.textContent = ''; count.textContent = `${n + 1} of ${QUIZ.length}`; bs.forEach((b, i) => { b.textContent = QUIZ[n][1][i]; b.setAttribute('aria-pressed', 'false'); }); });
    },
  });

  S.push({
    tight: true, id: 'summary', title: 'Summary: what to take with you', steps: 6,
    say: ['Machine learning is the part of AI that decides from data.', 'People and machines remember, formulate and predict.', 'Features go in, a prediction comes out, and the label tells us how close it was.', 'Supervised, unsupervised and reinforcement learning fit different problems.', 'Supervised learning predicts a category or a number.', 'Models also differ in when they learn, and in what they keep.'],
    notes: 'We said why I like to teach this way: hear the music first. Machine learning is a part of AI. Machines and people learn in the same way: remember, formulate, predict. Data can be labelled or unlabelled, and labels can be categorical or numerical. We saw the difference between data, labels, predictions and features, the three types of learning, and two more ways to divide them. Next time: linear regression.',
    draw(s) {
      const X = (i) => 230 + (i % 3) * 410, Y = (i) => (i < 3 ? 215 : 440);
      const dot = (x, y, c = 'solid-a') => `<circle class="${c}" cx="${x}" cy="${y}" r="9"/>`, sq = (x, y) => `<rect class="solid-b" x="${x - 9}" y="${y - 9}" width="18" height="18"/>`;
      const art = [
        '<ellipse class="s" rx="125" ry="66"/><ellipse class="s a" cx="42" cy="8" rx="66" ry="42"/><text class="m bold" x="-66" y="9">AI</text><text class="m bold" x="42" y="18">ML</text>',
        `<g transform="translate(-105,0) scale(1.15)">${Pic.cloud}</g><g transform="translate(0,0) scale(1.7)">${Pic.cloud}</g><g transform="translate(112,4) scale(1.15)">${Pic.umbrella}</g>`,
        `<g transform="translate(-105,0) scale(1.1)">${Pic.house('a')}</g><path class="s n" d="M-48,0H14m-12,-9l12,9l-12,9"/><text class="lg m" x="82" y="-6">$94k</text><text class="sm m dim" x="82" y="34">label: $90k</text>`,
        `<g transform="translate(-125,0)">${dot(-26, 26)}${dot(-6, 4)}${sq(16, -28)}${sq(32, -6)}<path class="s n" d="M-34,-32L36,36"/></g><g transform="translate(0,0)">${[[-24, -16], [-10, -30], [16, 20], [30, 8]].map(([x, y]) => dot(x, y, 'none')).join('')}<circle class="s n dash" cx="-17" cy="-23" r="25"/><circle class="s n dash" cx="23" cy="14" r="25"/></g><g transform="translate(118,6)">${Pic.robot}</g>`,
        `<g transform="translate(-82,0)">${dot(-34, 28)}${dot(-12, 40)}${dot(-40, 2)}${sq(14, -30)}${sq(36, -8)}${sq(34, -40)}<path class="s n" d="M-44,-42L44,44"/></g><g transform="translate(82,0)">${[-44, -22, 0, 22, 44].map((x, i) => dot(x, -x * .7 + (i % 2 ? 12 : -8), 'solid-c')).join('')}<path class="s n" d="M-56,40L56,-40"/></g>`,
        `<path class="s n sb" d="M-140,24H-30"/><path class="s n sc" d="M-140,24C-90,24 -80,-30 -30,-32"/><path class="s fa" d="M40,-34Q120,-54 126,4Q110,50 62,40Q22,20 40,-34Z"/><path class="solid-a" d="${TRI}" transform="translate(82,0)"/>`,
      ];
      ['Decide from data', 'Three steps', 'Features, prediction, label', 'Three types of learning', 'Category or number', 'When it learns, what it keeps'].forEach((t, i) => s.g(`${art[i]}<text class="m bold" y="108">${t}</text>`, { [i]: { x: X(i), y: Y(i) } }));
    },
  });

  S.push({
    id: 'books-and-tools', title: 'Books and tools', steps: 1,
    notes: 'I start from three sources. Grokking Machine Learning, by Luis Serrano, is the one I recommend to beginners, because it takes one idea and explains it deeply from start to end. Hands-On Machine Learning covers many more ideas with less depth. I also checked the Stanford course to make sure we are not missing anything. For tools you need only your laptop, because we work in Google Colab.',
    draw(s) {
      s.say.remove();
      s.html(`<ul class="fill" style="position:absolute;left:60px;right:60px;top:135px">${[
        ['Grokking Machine Learning', 'https://www.manning.com/books/grokking-machine-learning', 'Luis Serrano. Start here: fewer ideas, explained deeply.'],
        ['Hands-On Machine Learning', 'https://github.com/ageron/handson-mlp', 'Aurélien Géron, 2025 edition. Many more ideas, less depth. The link opens its code.'],
        ['Stanford CS229', 'https://cs229.stanford.edu/', 'The university course, with more of the maths.'],
        ['Google Colab', 'https://colab.research.google.com/', 'Where we write code. You need only a laptop and a browser.'],
      ].map(([t, u, d]) => `<li style="margin-bottom:34px"><a href="${u}" target="_blank" rel="noopener" style="font-size:44px;font-weight:700;letter-spacing:-.02em">${t}</a><br>${d}</li>`).join('')}</ul>`);
    },
  });
})();
