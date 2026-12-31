/* The ten lectures: name, folder, description and drawing. Used by the main page and by the end of lecture 10. Needs pictures.js. */
window.Lectures = (() => {
  // Small drawings, one for each lecture, on a 320 x 180 frame. Class a is a blue circle, class b a red square, as in the slides.
  const at = (x, y, m, k = 1) => `<g transform="translate(${x},${y}) scale(${k})">${m}</g>`;
  const a = (...p) => p.map(([x, y]) => `<circle class="solid-a" cx="${x}" cy="${y}" r="8.5"/>`).join('');
  const b = (...p) => p.map(([x, y]) => `<rect class="solid-b" x="${x - 7.5}" y="${y - 7.5}" width="15" height="15"/>`).join('');
  const line = (d, c = '') => `<path class="s n ${c}" d="${d}"/>`;
  const axes = line('M30,12V160H300');
  const houses = [[60, 112], [100, 132], [140, 76], [180, 102], [220, 46], [262, 66]], fit = (x) => 89 - .327 * (x - 160.3);
  const bend = [[52, 58], [84, 96], [118, 128], [156, 136], [196, 112], [232, 72], [266, 26]];
  // Motion for one part of a drawing. It plays when the mouse is over the card and always ends in the drawing as it stands.
  const move = (kind, wait, m) => `<g class="${kind}" style="--wait:${wait}s">${m}</g>`;
  // A small tree: three circles, then two answers under each side. It grows from the top, starting after `wait`.
  const tree = (r = 13, wait = 0) => move('down', wait + .15, line('M0,-50L-44,0M0,-50L44,0')) + move('down', wait + .5, line('M-44,0L-66,50M-44,0L-22,50M44,0L22,50M44,0L66,50'))
    + [[0, -50], [-44, 0], [44, 0]].map(([x, y], i) => move('pop', wait + (i && .35), `<circle class="s" cx="${x}" cy="${y}" r="${r}"/>`)).join('')
    + move('pop', wait + .7, [-66, 22].map((x) => `<circle class="s a" cx="${x}" cy="50" r="${r}"/>`).join('') + [-22, 66].map((x) => `<rect class="s b" x="${x - r + 1}" y="${50 - r + 1}" width="${2 * r - 2}" height="${2 * r - 2}"/>`).join(''));
  const cell = (x, y, c, good) => `<rect class="s ${c}" x="${x}" y="${y}" width="82" height="66"/>` + (good ? line(`M${x + 25},${y + 34}l11,12 22,-25`) : line(`M${x + 30},${y + 22}l22,22m0,-22l-22,22`));
  const list = [
    ['Introduction', '01-introduction', 'What learning is, data and labels, and the types of learning', line('M134,92H176M164,82L176,92L164,102') + move('nod', .75, at(236, 98, Pic.robot, 1.3)) + move('send', 0, at(76, 92, Pic.mail(42, 29)))],
    ['Linear Regression', '02-linear-regression', 'Fit a line, measure the error, and reduce it step by step', axes + move('show', 1, houses.map(([x, y]) => line(`M${x},${y}V${fit(x)}`, 'sb')).join('')) + move('turn', 0, line(`M40,${fit(40)}L290,${fit(290)}`)) + a(...houses)],
    ['Polynomial Regression', '03-polynomial-regression', 'Fit a curve without overfitting, and trust the score', axes + move('along', 0, line('M42,44C82,112 116,140 152,138C206,134 238,72 274,14')) + a(...bend)],
    ['Perceptron and Logistic Regression', '04-logistic-regression', 'From a yes or no answer to a probability', axes + move('along', 0, line('M34,144C130,144 140,136 165,86C190,36 200,28 296,28')) + move('pop', .15, at(82, 100, Pic.alien(false), .85)) + move('pop', .8, at(250, 76, Pic.alien(true), .85))],
    ['Support Vector Machine', '05-support-vector-machine', 'The widest margin between two classes, and kernels', line('M100,170L220,10') + move('left', .1, `<path class="s n dash" d="M56,170L176,10"/>`) + move('right', .1, `<path class="s n dash" d="M144,170L264,10"/>`) + b([48, 46], [84, 28], [52, 98], [116, 90], [94, 62], [36, 138]) + a([204, 90], [272, 80], [232, 122], [282, 134], [192, 150], [256, 42])],
    ['Classification Performance', '06-classification-performance', 'When accuracy misleads: precision, recall and ROC', [cell(74, 20, 'a', true), cell(164, 20, '', false), cell(74, 94, '', false), cell(164, 94, 'a', true)].map((m, i) => move('pop', i * .2, m)).join('')],
    ['Decision Trees', '07-decision-trees', 'Ask one question at a time, and choose the best one', at(160, 90, tree(11), 1.25)],
    ['K-Nearest Neighbors', '08-k-nearest-neighbors', 'Look at the closest examples and let them vote', move('grow', 0, `<circle class="s n dash" cx="164" cy="92" r="62"/>`) + move('grow', .6, line('M164,92L132,64M164,92L204,72M164,92L176,136')) + a([132, 64], [204, 72], [70, 40], [252, 34], [96, 20]) + b([176, 136], [60, 128], [262, 128], [98, 158], [276, 84]) + `<circle class="s c" cx="164" cy="92" r="12"/>`],
    ['Ensemble Learning', '09-ensemble-learning', 'Many weak models together make a strong one', [56, 160, 264].map((x, i) => at(x, 62, move('pop', i * .25, tree(14)), .62) + move('down', .9, line(`M${x},108L${160 + (x - 160) * .16},138`))).join('') + move('pop', 1.25, `<circle class="s a" cx="160" cy="154" r="15"/>`)],
    ['ML in Practice', '10-ml-in-practice', 'A full project from raw data to launch, on the Titanic', move('sail', 0, `<path class="s" d="M88,84h144v26h-144z"/>` + [97, 130, 163, 196].map((x) => `<path class="s b" d="M${x},84l4,-46h16l3,46z"/>`).join('') + `<path class="s a" d="M34,110H292L262,152H62Z"/>` + [92, 126, 160, 194, 228].map((x) => `<circle class="s" cx="${x}" cy="129" r="6"/>`).join('')) + move('wave', 0, line('M14,160q18,-12 36,0t36,0 36,0 36,0 36,0 36,0 36,0 36,0', 'sa'))],
  ];
  return { list, a, b };
})();
