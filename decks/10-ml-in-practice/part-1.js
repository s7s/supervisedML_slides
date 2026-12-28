/* Welcome, the project checklist, and exploring the data. */
(() => {
  const S = (window.SCENES = []), { choice, range, free, glide } = Plot, R = Titanic.rows;
  /* Survived is a blue circle, died is an orange square. */
  const cell = (l, r = 14) => (l ? `<circle class="s a" r="${r}"/>` : `<rect class="s b" x="${-r + 1}" y="${-r + 1}" width="${2 * r - 2}" height="${2 * r - 2}"/>`);
  const at = (x, y, m, k = 1) => `<g transform="translate(${x},${y}) scale(${k})">${m}</g>`;
  const mono = 'style="font-family:Consolas,\'Courier New\',monospace;font-weight:700"';
  /* One line of Python. */
  const code = (s, str, x, y, from = 0, to = 99, cls = 'ta') => s.g(`<text class="${cls}" ${mono}>${str}</text>`, { [from]: { x, y }, [to]: { o: 0 } });
  const word = (s, x, y, cls, k = { 0: {} }) => s.g(`<text class="${cls}"></text>`, Object.fromEntries(Object.entries(k).map(([n, v], i) => [n, i ? v : { x, y, ...v }]))).firstElementChild;
  /* Many small dots in one path: round for survived, square for died. */
  const dots = (P) => P.map(([x, y]) => `M${x.toFixed(1)},${y.toFixed(1)}h.01`).join('');
  const dot = (cls, w, square) => `class="s n ${cls}" style="stroke-width:${w};stroke-linecap:${square ? 'square' : 'round'};vector-effect:none"`;
  const share = (list) => (list.length ? 100 * list.filter((d) => d.s).length / list.length : 0);
  const SHIP = '<path class="s" d="M-120,10H128L104,56H-92Z"/><path class="s a" d="M-84,-16H88V10H-84Z"/><path class="s b" d="M-58,-62H-36V-16H-58ZM-12,-62H10V-16H-12ZM34,-62H56V-16H34Z"/><path class="s n" d="M-100,30H112" style="stroke-width:2.500"/>';
  const ICE = '<path class="s a" d="M-70,50L-44,-20L-22,-6L6,-62L34,-14L50,-26L78,50Z"/><path class="s n sa" style="stroke-width:2.500" d="M6,-62L-2,-10L14,20M-44,-20L-34,20"/>';
  const ICON = {
    frame: '<path class="s n" d="M-36,-18V-36H-18M18,-36H36V-18M36,18V36H18M-18,36H-36V18"/><path class="s n sb" style="stroke-width:7" d="M-9,-9C-9,-22 11,-22 11,-9C11,0 0,0 0,10M0,21V21.1"/>',
    data: '<path class="s a" d="M-32,-24V24C-32,42 32,42 32,24V-24"/><ellipse class="s a" cy="-24" rx="32" ry="13"/><path class="s n sa" d="M-32,0C-32,17 32,17 32,0"/>',
    explore: '<circle class="s a" cx="-8" cy="-8" r="26"/><path class="s n" style="stroke-width:9" d="M12,12L36,36"/><path class="s n sb" style="stroke-width:5" d="M-20,2V-6M-8,2V-18M4,2V-11"/>',
    prepare: '<path class="s c" d="M-38,-34H38L10,2V36L-10,24V2Z"/>',
    models: '<path class="s n sl" style="stroke-width:4" d="M-38,-36V36H40"/><path class="s n sa" style="stroke-width:7" d="M-30,26L34,-26"/><path class="s n sb" style="stroke-width:6" d="M-30,-12C-8,-34 6,34 34,12"/>',
    tune: '<path class="s n sl" style="stroke-width:6" d="M-36,-24H36M-36,2H36M-36,28H36"/><circle class="s c" cx="-12" cy="-24" r="10"/><circle class="s c" cx="18" cy="2" r="10"/><circle class="s c" cx="-2" cy="28" r="10"/>',
    present: '<path class="s" d="M-40,-34H40V18H-40Z"/><path class="s n" d="M0,18V30M-20,40L0,28L20,40"/><path class="s n sa" style="stroke-width:7" d="M-24,6V-6M-6,6V-16M12,6V-10M28,6V-24"/>',
    watch: '<path class="s" d="M-44,0Q0,-46 44,0Q0,46 -44,0Z"/><circle class="s a" r="17"/><circle class="ink" r="6"/>',
    clean: '<path class="s n" d="M14,-40L-4,2"/><path class="s b" d="M-24,2H16L24,38H-34Z"/><path class="s n sb" style="stroke-width:3" d="M-16,18L-20,36M-4,18V36M8,18L12,36"/>',
    rocket: '<path class="s a" d="M0,-46C22,-28 20,4 14,20H-14C-20,4 -22,-28 0,-46Z"/><circle class="s" cy="-14" r="8"/><path class="s b" d="M-14,6L-30,28L-12,22ZM14,6L30,28L12,22ZM-8,24L0,46L8,24Z"/>',
  };
  window.ML = { R, cell, at, mono, code, word, dots, dot, share, SHIP, ICE, ICON };

  S.push({
    part: 'Welcome', intro: true, id: 'welcome', title: 'Machine Learning in Practice', big: true, steps: 3,
    say: ['Lecture 10', 'We know the models. But the model is only one part of the work.', 'Today we do one full project, from a table of data to a model that answers.'],
    notes: 'Today we put everything together. We take one project and go from the beginning to the end, and we see how the work should go. Most of the lecture is about the steps before the model, because you already know the models.',
    draw(s) {
      s.g(ICON.data, { 0: { x: 170, y: 390, k: 1.9 } }); s.g(Pic.robot, { 0: { x: 1110, y: 390, k: 1.7 } });
      s.pen('M252,390H296M424,390H438M562,390H578M702,390H718M842,390H858M982,390H1035M1021,378L1035,390L1021,402', 2, 'sl').style.strokeWidth = 5; ['explore', 'clean', 'prepare', 'models', 'tune'].forEach((k, i) => s.g(ICON[k], { [k === 'models' ? 0 : 1]: { x: 360 + i * 140, y: 390, k: 1.05, ...(k === 'models' ? {} : {}) } }, { d: i * 90 }));
    },
  });

  /* ---- The project ---- */
  const EIGHT = [['frame', 'Frame'], ['data', 'Get data'], ['explore', 'Explore'], ['prepare', 'Prepare'], ['models', 'Try models'], ['tune', 'Tune'], ['present', 'Present'], ['watch', 'Launch']];
  S.push({
    part: 'Project', icon: ICON.frame, next: 'Today has eight topics', lead: 'First: what are the steps of a project?',
    id: 'eight-steps', title: 'ML project: the eight steps', steps: 8,
    say: ['Frame the problem. Know exactly what you want to predict, and why.', 'Get the data: collect it, find it online, or take it from the client.', 'Explore the data, to understand what is inside.', 'Prepare the data, so that a model can use it.', 'Train many models, and keep a short list of the good ones.', 'Tune the best models, and maybe combine them.', 'Present the solution to the people who need it.', 'Launch it, watch it, and train it again when the world changes.'],
    notes: 'This checklist is from the book of Aurélien Géron. If you start a project, these are the steps you go through. The book writes about each step in detail, and I put the details in a document for you. You find the link on the practice slide at the end. It is not a straight road: you often go back, for example from the models to the data.',
    draw(s) {
      const X = (i) => 185 + (i % 4) * 305, Y = (i) => (i < 4 ? 235 : 445); EIGHT.forEach(([k, t], i) => { s.g(ICON[k], { [i]: { x: X(i), y: Y(i), k: 1.35 } }); s.t(`${i + 1}. ${t}`, X(i), Y(i) + 105, 'bold m', i); if (i % 4) s.pen(`M${X(i) - 215},${Y(i)}H${X(i) - 90}`, i, 'sl'); });
    },
  });

  S.push({
    id: 'frame-the-problem', title: 'Frame the problem: ask before you code', steps: 4, tight: true,
    say: ['A client says: “Tell us what the driver is doing in the car.”', 'Which classes do they need? Driving, on the phone, drinking, asleep?', 'What happens with the answer? An alarm in the car must be fast.', 'What do they do today? Your model must be better than that.'],
    notes: 'Suppose somebody wants a model that knows what the driver does inside the car. Before you write any code you must understand the problem: what are the classes, how does the data look, and what do they want to do with the answer. An alarm in the car and a report at the end of the month are two different projects. Also ask how they solve the problem today. This gives you a baseline.',
    draw(s) {
      s.g(`<path class="s" d="M-190,110H190V40Q180,10 140,0L90,-90H-90L-140,0Q-180,10 -190,40Z"/><path class="s fa" d="M-78,-76H78L112,-4H-112Z"/><circle class="s" cx="-115" cy="112" r="30"/><circle class="s" cx="115" cy="112" r="30"/>${at(40, -28, Pic.person('b'), .85)}<path class="s n" style="stroke-width:6" d="M-14,-32L-2,2"/>`, { 0: { x: 285, y: 330, k: 1.15 } });
      s.g(`${Pic.robot}`, { 0: { x: 285, y: 165, k: .6 } }); s.t('Which classes?', 580, 200, 'lg tb', 1); ['driving', 'phone', 'drinking', 'asleep'].forEach((t, i) => s.g(`<text class="bold ${i ? '' : 'ta'}">${t}</text>`, { 1: { x: [580, 720, 840, 990][i], y: 252 } }, { d: i * 120 })); s.t('What do they do with the answer?', 580, 345, 'lg tb', 2); s.t('an alarm in one second, or a report every month', 580, 397, '', 2); s.t('What do they do today?', 580, 490, 'lg tb', 3); s.t('this is the baseline', 580, 542, '', 3);
    },
  });

  /* ---- Explore ---- */
  S.push({
    part: 'Explore', icon: ICON.explore, next: 'Next: explore the data', lead: 'We have a plan. Now let us meet our data.',
    id: 'meet-the-titanic', title: 'Titanic data: who survived?', steps: 3, tight: true,
    say: ['In April 1912, the Titanic hit an iceberg and sank.', 'We have a table with 891 of the passengers.', 'Our problem: from the facts about a passenger, predict if they survived.'],
    notes: 'I know that you know this dataset. This is good, because we can think about the steps and not about the data. It is a classification problem with two classes: survived is 1, and did not survive is 0. The table has 891 passengers. There were more people on the ship, but we have the answer only for these.',
    draw(s) {
      s.g(SHIP, { 0: { x: 400, y: 275, k: 1.7 }, 1: { x: 330, k: 1.3, y: 290 } }); s.g(ICE, { 0: { x: 960, y: 300, k: 1.6 }, 1: { x: 1200, o: 0 } }); s.g('<path class="s n sa" style="stroke-width:5" d="M60,0q36,-20 72,0t72,0t72,0t72,0t72,0t72,0t72,0t72,0t72,0t72,0t72,0t72,0t72,0t72,0t72,0t72,0"/>', { 0: { y: 385 } });
      s.t('891', 930, 290, 'xl m ta', 1); s.t('passengers', 930, 340, 'bold m', 1); s.g(Pic.person('c'), { 2: { x: 380, y: 500, k: 1.3 } }); s.pen('M445,500H560M545,488L560,500L545,512', 2, 'sl'); s.g(cell(1, 26), { 2: { x: 630, y: 500 } }); s.t('survived', 675, 510, 'bold ta', 2); s.t('or', 830, 510, 'dim m', 2); s.g(cell(0, 26), { 2: { x: 900, y: 500 } }); s.t('died', 945, 510, 'bold tb', 2);
    },
  });

  const COLS = [['PassengerId', '1', 'a number for each passenger'], ['Name', 'Braund, Mr. Owen Harris', 'the full name'], ['Sex', 'male', 'male or female'], ['Age', '22', 'the age in years'], ['Pclass', '3', 'the ticket class: 1, 2 or 3'], ['SibSp', '1', 'brothers, sisters, husband or wife on board'], ['Parch', '0', 'parents and children on board'], ['Ticket', 'A/5 21171', 'the ticket number'], ['Fare', '7.25', 'the price of the ticket, in pounds'], ['Cabin', '', 'the cabin number. Here it is missing.'], ['Embarked', 'S', 'the port: S, C or Q'], ['Survived', '0', 'our label: 1 survived, 0 died']];
  S.push({
    id: 'the-columns', title: 'Titanic data: twelve columns', steps: 4, tight: true,
    say: ['One passenger. First: who is this person?', 'The class of the ticket, and the family on board.', 'The ticket, the price, the cabin and the port.', 'And the answer. This is the column we want to predict.'],
    notes: 'SibSp counts siblings and spouses. Parch counts parents and children. Embarked is the port where the passenger got on: C is Cherbourg, Q is Queenstown and S is Southampton. The age is not always a whole number, because babies have an age like 0.42, which is five months. Ask the room now: which columns will help us, and which will not?',
    draw(s) { COLS.forEach(([a, b, c], i) => { const n = i < 4 ? 0 : i < 7 ? 1 : i < 11 ? 2 : 3, y = 150 + i * 37; s.g(`<text class="sm ${i === 11 ? 'tb' : 'ta'}" ${mono}>${a}</text><text class="sm" x="215">${b}</text><text class="sm dim" x="560">${c}</text>`, { [n]: { x: 60, y } }, { d: (i % 4) * 60 }); }); },
  });

  const ROWS = [['Braund', 'male', '22', '3', '0'], ['Cumings', 'female', '38', '1', '1'], ['Heikkinen', 'female', '26', '3', '1'], ['Futrelle', 'female', '35', '1', '1'], ['Allen', 'male', '35', '3', '0']], HEAD = ['Name', 'Sex', 'Age', 'Pclass', 'Survived'], CX = [70, 330, 560, 740, 960];
  S.push({
    id: 'read-with-pandas', title: 'Pandas: read the table', steps: 4,
    say: ['Pandas is a Python library for tables. One line reads the file.', 'The full table is a DataFrame.', 'One column is a Series.', 'With a list of names, you get more than one column.'],
    notes: 'We use pandas to read and explore the data. The function read_csv reads the file. In the notebook, the first cell downloads the file for you. There are two important types of objects. The DataFrame is the full table, with rows and columns. The Series is one column. They are different types, but most methods work on both. Look at the double brackets for two columns: you give a list.',
    draw(s) {
      s.g(`<rect class="fa" x="50" y="245" width="1110" height="315" rx="8"/>`, { 1: {}, 2: { o: 0 } }); s.g('<rect class="fa" x="535" y="245" width="130" height="315" rx="8"/>', { 2: {} }); s.g('<rect class="fa" x="50" y="245" width="220" height="315" rx="8"/>', { 3: {} });
      code(s, "raw_data = pd.read_csv('./titanic.csv')", 60, 180, 0, 1); code(s, 'raw_data', 60, 180, 1, 2); s.t('DataFrame', 900, 180, 'lg tc', 1, 2); code(s, "raw_data['Age']", 60, 180, 2, 3); s.t('Series', 900, 180, 'lg tc', 2, 3); code(s, "raw_data[['Name', 'Age']]", 60, 180, 3);
      HEAD.forEach((t, i) => s.t(t, CX[i], 288, 'bold')); s.pen('M60,308H1150', 0, 'sl'); ROWS.forEach((r, j) => r.forEach((t, i) => s.g(`<text>${t}</text>`, { 0: { x: CX[i], y: 352 + j * 48 } }, { d: j * 70 })));
    },
  });

  const INFO = [['PassengerId', 891, 1], ['Survived', 891, 1], ['Pclass', 891, 1], ['Name', 891, 0], ['Sex', 891, 0], ['Age', 714, 1], ['SibSp', 891, 1], ['Parch', 891, 1], ['Ticket', 891, 0], ['Fare', 891, 1], ['Cabin', 204, 0], ['Embarked', 889, 0]];
  S.push({
    id: 'explore-with-info', title: 'Explore with .info(): what is missing?', steps: 3, tight: true,
    say: ['For each column, .info() counts the values that are not empty.', 'There are 891 rows. So three columns have missing values.', 'It also gives the type. Five columns are text, and models need numbers.'],
    notes: 'This is the first step to understand the data. It tells me how many values each column has, and the type of each column. Age has some missing values, Cabin has many, and Embarked has two. Also, not all columns are numbers. Remember that in the end the models understand only numbers. So we have two problems to solve: the missing values and the text. Older versions of pandas write object for text, and new versions write str.',
    draw(s) {
      code(s, 'raw_data.info()', 60, 145); INFO.forEach(([t, n, num], i) => { const y = 192 + i * 34, w = n * .55; s.g(`<text class="sm" ${mono}>${t}</text>`, { 0: { x: 60, y } }); s.g(`<rect class="fa" y="-17" width="490" height="22" rx="4" style="opacity:.4"/><rect class="solid-a" y="-17" width="${w}" height="22" rx="4"/>`, { 0: { x: 270, y } }, { d: i * 40 }); s.t(n, 780, y, 'sm'); if (n < 891) s.g(`<text class="sm bold tb">${891 - n} missing</text>`, { 1: { x: 850, y } }); s.g(`<text class="sm ${num ? 'dim' : 'bold tc'}">${num ? 'number' : 'text'}</text>`, { 2: { x: 1060, y } }, { d: i * 40 }); });
    },
  });

  const AGES = R.filter((d) => d.a !== null).map((d) => d.a), FARES = R.map((d) => d.m);
  S.push({
    id: 'explore-with-describe', title: 'Explore with .describe(): the ages in numbers', steps: 4, tight: true,
    say: ['Each dot is one passenger. We know the age of 714 of them.', 'The youngest was a baby of five months, and the oldest was 80.', 'A quarter were younger than 20, half younger than 28, and three quarters younger than 38.', 'The average age was about 30.'],
    notes: 'The method describe gives a summary of each column with numbers. Look at the age. The average is about 30. The smallest is 0.42, so a baby of five months. The 25 percent line means that a quarter of the people are younger than about 20. The 50 percent line is the median, and it is 28. So you already know a little about who was on the ship.',
    draw(s) {
      code(s, 'raw_data.describe()', 60, 145); const g = Plot.axes(s, { x: 90, y: 170, w: 1080, h: 370, xs: [0, 82], ys: [0, 50], xt: [0, 10, 20, 30, 40, 50, 60, 70, 80] }); s.t('age', 1200, 540, 'sm dim', 0); const n = {}; s.g(`<path ${dot('sa', 5)} d="${dots(AGES.map((a) => { const b = Math.floor(a / 1.6); n[b] = (n[b] || 0) + 1; return [g.X(b * 1.6 + .8), 534 - (n[b] - 1) * 5.6]; }))}"/>`);
      const mark = (v, t, st, y, c = 'tb', k = 'sb') => { s.pen(`M${g.X(v)},540V${y + 10}`, st, k); s.t(t, g.X(v), y, `bold m ${c}`, st); }; mark(.42, '0.42', 1, 380); mark(80, '80', 1, 380); mark(20.1, '20', 2, 215, 'tc', 'sc'); mark(28, '28', 2, 215, 'tc', 'sc'); mark(38, '38', 2, 215, 'tc', 'sc'); mark(29.7, 'mean 29.7', 3, 172);
    },
  });

  S.push({
    id: 'explore-with-hist', title: 'Explore with .hist(): see the shape', steps: 4,
    say: ['A histogram counts the passengers in each group of ages.', 'With more bins you see more details. Most passengers were young adults.', 'The fares are different. Many cheap tickets, and a few very expensive ones.', 'Change the number of bins. Too few hide the shape, too many show noise.'],
    notes: 'The visualization is very important. The histogram of the age tells me that most people on the ship were young. The histogram of the class or of the port tells me which group is the largest. For the fare, look at the long tail on the right: the most expensive ticket is 512 pounds, and the median is only 14. Remember this column, it makes a problem for one of our models later.',
    draw(s) {
      const C = word(s, 60, 145, 'ta'); C.setAttribute('style', 'font-family:Consolas,monospace;font-weight:700'); const g = Plot.axes(s, { x: 90, y: 180, w: 1080, h: 350, xs: [0, 1], ys: [0, 1] }), bars = s.g('<path class="fa" style="stroke:var(--a);stroke-width:2"/>').firstElementChild, T = [0, 1, 2, 3, 4].map((i) => word(s, g.X(i / 4), 565, 'sm m dim')), top = word(s, 1170, 235, 'sm e dim');
      const ctl = s.html(`<div class="ctl" style="left:560px;top:150px"><button type="button">Age</button><button type="button">Fare</button>${range('b', 'Bins', 2, 100, 50, 1, 260)}</div>`), b = ctl.querySelector('input'); free(b); let f = 0;
      const go = () => { const V = f ? FARES : AGES, max = f ? 520 : 80, N = +b.value, c = Array(N).fill(0); V.forEach((v) => c[Math.min(N - 1, Math.floor(v / max * N))]++); const m = Math.max(...c); bars.setAttribute('d', c.map((v, i) => (v ? `M${g.X(i / N).toFixed(1)},${g.Y(0)}V${g.Y(v / m * .92).toFixed(1)}H${g.X((i + 1) / N).toFixed(1)}V${g.Y(0)}Z` : '')).join('')); T.forEach((e, i) => { e.textContent = f ? i * 130 : i * 20; }); top.textContent = `highest bar: ${m} passengers`; C.textContent = `raw_data['${f ? 'Fare' : 'Age'}'].hist(bins=${N})`; };
      const mark = choice(ctl, (i) => { f = i; go(); }); b.addEventListener('input', go); s.on((n) => { ctl.style.visibility = n === 3 ? '' : 'hidden'; b.value = [8, 50, 50, 50][n]; f = +(n === 2); mark(f); go(); });
    },
  });

  S.push({
    id: 'count-the-survivors', title: 'Explore the label: how many survived?', steps: 3, tight: true,
    say: ['The label is a column of zeros and ones. Here are the 891 passengers.', 'A survivor is a one, so the sum is the number of survivors: 342.', 'Say “died” for everybody, and you are right 62% of the time. This is our baseline.'],
    notes: 'The label is one for survived, so I can take the sum of the column and I get 342 from 891. You can also use value_counts. Always look at the balance of the classes before you train. A model that says that everybody died has an accuracy of about 62 percent, and it is useless. So an accuracy of 65 percent would not be a good result here. This is why we also look at the F1 score.',
    draw(s) {
      const P = Array.from({ length: 891 }, (_, i) => [70 + Math.floor(i / 25) * 17.5, 150 + (i % 25) * 17.5]); s.g(`<path ${dot('sl', 11)} d="${dots(P)}"/>`, { 0: {}, 1: { o: 0 } }); s.g(`<path ${dot('sa', 11)} d="${dots(P.slice(0, 342))}"/><path ${dot('sb', 9, true)} d="${dots(P.slice(342))}"/>`, { 1: {} });
      s.t('0, 1, 1, 1, 0, 0, …', 780, 300, 'lg dim', 0, 1); code(s, "raw_data['Survived'].sum()", 760, 190, 1); s.t('342', 780, 290, 'xl ta', 1); s.t('survived', 950, 290, 'bold ta', 1); s.t('549', 780, 395, 'xl tb', 1); s.t('died', 950, 395, 'bold tb', 1); s.t('549 / 891 = 62%', 780, 500, 'lg', 2); s.t('the baseline', 780, 545, 'dim', 2);
    },
  });

  const COR = [['Fare', .257], ['Parch', .082], ['PassengerId', -.005], ['SibSp', -.035], ['Age', -.077], ['Pclass', -.338]];
  S.push({
    id: 'explore-correlation', title: 'Correlation: which numbers go with survival?', steps: 4, tight: true,
    say: ['Correlation is between −1 and 1. Zero means no straight-line relation.', 'A higher fare goes with more survivors. A higher class number goes with fewer.', 'But one important column is not here. Which one?', 'Sex is text, so pandas cannot use it. As a number, it is the strongest of all.'],
    notes: 'The method corr gives the correlation between the columns with numbers. We look at the row of Survived. The passenger number has no relation, and this is what we expect. But be careful: this table is not the full story, for two reasons. First, it ignores the text columns, and the sex is the most important one here. In new versions of pandas you must write numeric_only equals True, or you get an error. The second reason is on the next slide.',
    draw(s) {
      code(s, "raw_data.corr(numeric_only=True)['Survived']", 60, 145); const X0 = 650; s.g(`<path class="s n sl" d="M${X0},235V560"/>`); COR.forEach(([t, v], i) => { const y = 265 + i * 54, w = Math.abs(v) * 760, o = i % 5 === 0; s.g(`<text ${mono}>${t}</text>`, { 0: { x: 60, y: y + 9 } }); s.g(`<rect class="${v > 0 ? 'solid-a' : 'solid-b'}" x="${v > 0 ? X0 : X0 - w}" y="${y - 17}" width="${Math.max(3, w)}" height="34" rx="4"/>`, { 0: {}, 1: { o: o ? 1 : .3 } }, { d: i * 60 }); s.t(v.toFixed(2).replace('-', '−'), v > 0 ? X0 + w + 14 : X0 - w - 14, y + 9, v > 0 ? 'bold' : 'bold e'); });
      s.t('?', X0 + 16, 217, 'lg tc', 2, 3); s.g(`<text ${mono} class="tc">Sex</text>`, { 3: { x: 60, y: 212 } }); s.g(`<rect style="fill:var(--c)" x="${X0}" y="186" width="${.543 * 760}" height="34" rx="4"/>`, { 3: {} }); s.t('0.54', X0 + .543 * 760 + 14, 212, 'bold tc', 3); s.t('woman = 1', 180, 212, 'sm dim', 3);
    },
  });

  const corr = (P) => { const n = P.length, a = P.reduce((t, p) => t + p[0], 0) / n, b = P.reduce((t, p) => t + p[1], 0) / n; let u = 0, v = 0, w = 0; for (const [x, y] of P) { u += (x - a) * (y - b); v += (x - a) ** 2; w += (y - b) ** 2; } return u / Math.sqrt(v * w || 1); };
  /* One cloud of points that changes its shape. shapes[n] is a list of [x, y] between 0 and 1. */
  function cloud(s, g, shapes, out) {
    const p = s.g(`<path ${dot('sa', 13)}/>`).firstElementChild; p.style.transition = 'none'; const cur = shapes[0].flat(), draw = () => { const P = []; for (let i = 0; i < cur.length; i += 2) P.push([g.X(cur[i]), g.Y(cur[i + 1])]); p.setAttribute('d', dots(P)); };
    s.on((n, instant) => { const r = corr(shapes[n]); out.textContent = `r = ${(Math.abs(r) < .05 ? '0.0' : r.toFixed(2).replace(/0$/, '')).replace('-', '−')}`; glide(s, cur, shapes[n].flat(), 900, draw, instant); });
  }
  const r1 = Deck.random(8), Z = Array.from({ length: 160 }, (_, i) => ({ u: (i + .5) / 160, e: Deck.normal(r1), f: Deck.normal(r1), q: r1() }));
  S.push({
    id: 'correlation-sees-lines', title: 'Correlation sees only straight lines', steps: 5,
    say: ['All the points are on one line. The correlation is 1.', 'A less steep line. The correlation is still 1: it does not measure the slope.', 'Points around a line. The correlation is between 0 and 1.', 'A clear curve. But the correlation is 0!', 'A clear ring, and again 0. So always look at a picture too.'],
    notes: 'The correlation is a little misleading. It sees only linear relations. Here there is a clear relation between x and y, but it is not linear, so the correlation cannot see it. Do not use the numbers of the correlation alone. You also need to see the data, one column against the other.',
    draw(s) {
      const g = Plot.axes(s, { x: 90, y: 150, w: 700, h: 400, xs: [0, 1], ys: [0, 1], xl: '', yl: '' }), a = 2 * Math.PI;
      cloud(s, g, [Z.map((z) => [.05 + z.u * .9, .05 + z.u * .9]), Z.map((z) => [.05 + z.u * .9, .35 + z.u * .3]), Z.map((z) => [.05 + z.u * .9, .5 + (z.u - .5) * .6 + z.e * .1]), Z.map((z) => [.05 + z.u * .9, .1 + 3.2 * (z.u - .5) ** 2]), Z.map((z) => [.5 + .4 * Math.cos(a * z.u), .5 + .4 * Math.sin(a * z.u)])], word(s, 850, 350, 'xl ta'));
    },
  });

  S.push({
    id: 'scatter-plots', title: 'Scatter plots: find the useful feature', steps: 3,
    say: ['Another problem: the price of a house. With the income of the area, the price goes up.', 'With the number of rooms, the relation is weak.', 'With the age of the house, there is almost nothing to see.'],
    notes: 'This is how you explore a regression problem: draw every feature against the value you want to predict. The function scatter_matrix in pandas draws all of them together. When I look at these pictures, the income of the people is the best feature to predict the price of the house where they live. This gives you an intuition about which features are important, before any model. These points are simulated, to show the idea of the picture in the book.',
    draw(s) {
      const g = Plot.axes(s, { x: 90, y: 150, w: 700, h: 390, xs: [0, 1], ys: [0, 1], yl: 'price' }), L = word(s, 790, 575, 'bold e'), y = (z) => .12 + .76 * z.q, c = (v) => Math.max(.03, Math.min(.97, v)); s.t('simulated houses', 850, 545, 'sm dim');
      cloud(s, g, [Z.map((z) => [c(y(z) + z.e * .07), y(z)]), Z.map((z) => [c(.32 + .22 * (y(z) - .5) + z.e * .11), y(z)]), Z.map((z) => [.04 + .92 * z.u, y(z)])], word(s, 850, 350, 'xl ta')); s.on((n) => { L.textContent = ['income of the area', 'number of rooms', 'age of the house'][n]; });
    },
  });

  const bin = (d) => Math.max(0, Math.min(7, Math.ceil(d.a / 10) - 1)), known = R.filter((d) => d.a !== null);
  S.push({
    id: 'survival-by-age', title: 'Bar charts: who survived at each age?', steps: 5, tight: true,
    say: ['First, my guess: children and old people are weak, so few of them survived.', 'The real data is different. Children survived more than adults.', 'Only the men: after the age of ten, very few survived.', 'Only the women: most of them survived, at every age.', 'Choose a group. A bar with few people does not tell you much.'],
    notes: 'For classification I draw the classes against each feature. Blue survived and orange died. I expected that young adults survived the most, but the picture did not show it. So I made the same picture for men and for women alone. Now it is clear. They saved the women first, like in the film, and the women took their children with them. The men stayed. The data told us about something that really happened. This is why you sit with the data before you train. Look also at the number of people under each bar: in the last group there are only five.',
    draw(s) {
      const g = Plot.axes(s, { x: 90, y: 150, w: 780, h: 360, xs: [0, 8], ys: [0, 100], yt: [50, 100] }), B = Array.from({ length: 8 }, (_, i) => { const x = g.X(i) + 9, w = 780 / 8 - 18; s.t(['0–10', '10–20', '20–30', '30–40', '40–50', '50–60', '60–70', '70–80'][i], x + w / 2, 542, 'sm m'); return [s.g(`<rect class="solid-b" x="${x}" width="${w}" rx="4"/><rect class="solid-a" x="${x}" width="${w}" rx="4"/>`, { 1: {} }), word(s, x + w / 2, 576, 'sm m dim', { 1: {} })]; }); s.t('age', 890, 542, 'sm dim'); s.t('people', 890, 576, 'sm dim', 1);
      s.g(`<path class="s n sc" style="stroke-width:7" d="M${g.X(.3)},${g.Y(12)}C${g.X(2)},${g.Y(20)} ${g.X(2)},${g.Y(82)} ${g.X(3.6)},${g.Y(82)}S${g.X(5.500)},${g.Y(12)} ${g.X(7.700)},${g.Y(6)}"/>`, { 0: {}, 1: { o: 0 } }); s.t('my guess', g.X(3.6), g.Y(90), 'bold m tc', 0, 1); s.t('% survived', 104, 140, 'sm dim');
      const W = word(s, 930, 200, 'lg', { 1: {} }); s.g(`${cell(1, 14)}<text x="28" y="10" class="sm">survived</text>${at(0, 42, cell(0, 14))}<text x="28" y="52" class="sm">died</text>`, { 1: { x: 945, y: 250 } });
      const ctl = s.html(`<div class="ctl" style="left:930px;top:345px;flex-direction:column;align-items:flex-start;gap:10px"><span data-g style="display:flex;gap:24px"><button type="button">All</button><button type="button">Men</button><button type="button">Women</button></span><span data-c style="display:flex;gap:24px"><button type="button">Any</button><button type="button">1st</button><button type="button">2nd</button><button type="button">3rd</button></span></div>`); let who = 0, cls = 0;
      const go = () => { const G = known.filter((d) => (!who || d.f === who - 1) && (!cls || d.c === cls)); W.textContent = ['All', 'Men', 'Women'][who]; B.forEach(([e, n], i) => { const L = G.filter((d) => bin(d) === i), y = g.Y(share(L)), [o, b] = e.children; e.style.visibility = L.length ? '' : 'hidden'; o.setAttribute('y', g.Y(100)); o.setAttribute('height', Math.max(0, y - g.Y(100))); b.setAttribute('y', y); b.setAttribute('height', g.Y(0) - y); n.textContent = L.length; }); };
      const m1 = choice(ctl.children[0], (i) => { who = i; go(); }), m2 = choice(ctl.children[1], (i) => { cls = i; go(); }); s.on((n) => { ctl.style.visibility = n === 4 ? '' : 'hidden'; who = [0, 0, 1, 2, 0][n]; cls = 0; m1(who); m2(0); go(); });
    },
  });

  S.push({
    id: 'sex-and-class', title: 'Explore two columns together: sex and class', steps: 3,
    say: ['74% of the women survived, but only 19% of the men.', 'Now add the class. In first class, 97% of the women survived.', 'In third class it was only 50%. The two columns are stronger together.'],
    notes: 'I added this picture. One column alone gives a part of the story, and two columns together give more. A woman in first class almost always survived, and a man in third class almost never. This is what a decision tree does: it asks about the sex, and then about the class. So after exploring we already have an idea about what a good model should learn.',
    draw(s) {
      s.g('<path class="s n sl" d="M60,520H1220"/>'); const H = 3.3, bar = (l, x, w, st, off, t) => { const v = Math.round(share(R.filter(l))); s.g(`<rect class="solid-a" x="${-w / 2}" y="${-v * H}" width="${w}" height="${v * H}" rx="6"/><text class="lg m ta" y="${-v * H - 16}">${v}%</text>${t ? `<text class="bold m" y="40">${t}</text>` : ''}`, { [st]: { x, y: 520 }, ...(off ? { [off]: { o: 0 } } : {}) }); };
      s.g(Pic.person('a'), { 0: { x: 130, y: 220, k: 1 } }); s.t('women', 130, 290, 'bold m'); s.g(Pic.person(''), { 0: { x: 720, y: 220, k: 1 } }); s.t('men', 720, 290, 'bold m');
      [1, 0].forEach((f, j) => { bar((d) => d.f === f, 360 + j * 600, 200, 0, 1, ''); [1, 2, 3].forEach((c, i) => bar((d) => d.f === f && d.c === c, 250 + j * 600 + i * 125, 96, 1, 0, ['1st', '2nd', '3rd'][i])); }); s.g('<circle class="s n sb" style="stroke-width:6" r="66"/>', { 2: { x: 500, y: 325 } });
    },
  });
})();
