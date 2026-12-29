/* The types of learning. */
(() => {
  const S = window.SCENES;
  const arrow = (x1, y, x2) => `M${x1},${y}H${x2}m-14,-10l14,10l-14,10`;
  const MARK = ['M-11,0a11,11 0 1 0 22,0a11,11 0 1 0 -22,0Z', 'M-10,-10H10V10H-10Z', 'M0,-13L12,10H-12Z', 'M0,-14L14,0L0,14L-14,0Z'];
  const HUE = ['solid-a', 'solid-b', 'solid-c', 'ink'];
  const blob = (r, x, y, sx, sy = sx) => ({ x: x + Deck.normal(r) * sx, y: y + Deck.normal(r) * sy });
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

  S.push({
    part: 'Types of learning', icon: Pic.robot, lead: 'We can name the data. Now we see which way of learning fits which problem.',
    id: 'types-of-learning', title: 'Types of learning: one way does not fit all', steps: 4,
    say: ['Would you learn all four of these in the same way?', 'Supervised learning: learn from examples that come with the answer. This is our course.', 'Unsupervised learning: no answers, so look for structure in the data.', 'Reinforcement learning: act, collect rewards, and improve.'],
    notes: 'Think about how you would learn each one: the price of a house, whether an email is spam, which films people may like, and how to play chess. You would learn them in different ways, so the machine needs different ways too. The three types are supervised, unsupervised and reinforcement learning. We study only the first in this course, and we look at the other two quickly so you know where our limits are. Real recommendation systems often mix these types.',
    draw(s) {
      const X = [235, 640, 1045];
      const jobs = [['Price a house', 160, 0, 475], ['Catch spam', 480, 0, 515], ['Group similar films', 800, 1, 475], ['Play chess', 1120, 2, 475]];
      jobs.forEach(([t, x, g, y], i) => s.g(`<text class="m bold">${t}</text>`, { 0: { x, y: 480 }, [g + 1]: { x: X[g], y } }, { d: i * 50 }));
      [Pic.house('a'), Pic.mail(40, 28, 'b'), '<rect class="s c" x="-42" y="-30" width="84" height="60"/><path class="ink" d="M-10,-14L16,0L-10,14Z"/>', '<path class="s" d="M-26,40H26L16,18Q8,0 14,-10A16,16 0 1 0 -14,-10Q-8,0 -16,18Z"/>'].forEach((p, i) => s.g(p, { 0: { x: jobs[i][1], y: 350, k: 1.8 }, 1: { x: jobs[i][1], y: 350, k: 1.2, o: 0 } }));
      ['Supervised', 'Unsupervised', 'Reinforcement'].forEach((t, i) => s.t(t, X[i], 170, 'lg m', i + 1));
      s.g(Pic.cat + '<text class="m bold" y="72">cat</text>', { 1: { x: 165, y: 300, k: 1.15 } }); s.g(Pic.dog + '<text class="m bold" y="72">dog</text>', { 1: { x: 305, y: 300, k: 1.15 } });
      const r = Deck.random(11);
      [[560, 270], [715, 280], [640, 370]].forEach(([x, y]) => { for (let i = 0; i < 7; i++) s.g('<circle class="none" r="9"/>', { 2: blob(r, x, y, 20) }); s.g('<circle class="s n dash" r="56"/>', { 2: { x, y } }, { d: 400 }); });
      s.g(Pic.robot, { 3: { x: 960, y: 335, k: 1.2 } }); s.g(Pic.chest, { 3: { x: 1140, y: 340, k: 1.1 } }); s.pen('M1000,275Q1055,225 1115,275m-3,-18l3,18l-19,-3', 3);
      s.pen('M90,540H380', 1, 'sa'); s.t('this course', 235, 572, 'sm m ta bold', 1);
    },
  });

  S.push({
    at: ['Supervised'], icon: Pic.dog, id: 'supervised-learning', title: 'Supervised learning uses labelled examples', steps: 4,
    say: ['Remember: examples come in pairs, a picture and its label.', 'Formulate: find what separates one label from the other.', 'Predict: give a label to an animal it has never seen.', 'If the label is categorical data, it is classification. If it is numerical data, it is regression.'],
    notes: 'The data must come in pairs: the features and the label. The model looks at all the pictures and picks up rules: dogs have certain details, cats have others. Then a new animal arrives, and from its shape the model says dog. Labels are of two kinds, so supervised learning has two kinds. Categorical data is a name from a list, like cat or dog, and it gives classification. Numerical data is a quantity, like a price or a weight, and it gives regression. Features can be categorical or numerical too, but only the label decides the type of problem. Ask for examples around us: Face ID, or a camera separating the person from the background, are classification.',
    draw(s) {
      const pairs = [['cat', 130, 210], ['dog', 300, 210], ['dog', 130, 370], ['cat', 300, 370], ['cat', 130, 530], ['dog', 300, 530]];
      const to = [[655, 195], [805, 320], [705, 440], [530, 310], [440, 440], [605, 550]];
      pairs.forEach(([k, x, y], i) => s.g(`${Pic[k]}<text class="m bold" y="70">${k}</text>`, { 0: { x: x + 340, y: y - 10, k: 1.1 }, 1: { x: to[i][0], y: to[i][1] - 10, k: .95 }, 2: { x: to[i][0] - 290, k: .95 }, 3: { o: 0 } }, { d: i * 60 }));
      s.pen('M480,560L800,190', 1, '', 2); s.pen('M190,560L510,190', 2, '', 3);
      s.g(Pic.dog, { 2: { x: 830, y: 330, k: 2.1 }, 3: { o: 0 } }); s.pen(arrow(962, 340, 1030), 2, '', 3); s.t('dog', 1135, 365, 'xl m ta', 2, 3); s.t('new', 830, 450, 'm dim', 2, 3);
      s.t('Classification', 330, 190, 'lg m', 3); s.t('Regression', 950, 190, 'lg m', 3);
      s.t('categorical data', 330, 234, 'm bold', 3); s.t('numerical data', 950, 234, 'm bold', 3);
      s.t('Which category?', 330, 274, 'm dim', 3); s.t('How much?', 950, 274, 'm dim', 3);
      const r = Deck.random(21);
      for (let i = 0; i < 9; i++) { s.g('<circle class="solid-a" r="11"/>', { 3: blob(r, 235, 440, 34) }); s.g('<rect class="solid-b" x="-10" y="-10" width="20" height="20"/>', { 3: blob(r, 430, 350, 32) }); s.g('<circle class="solid-c" r="11"/>', { 3: { x: 770 + i * 44, y: 480 - i * 21 + Deck.normal(r) * 15 } }); }
      s.pen('M240,300L430,500', 3); s.pen('M740,495L1160,295', 3);
      s.t('spam or ham, Face ID', 330, 570, 'm', 3); s.t('house price, animal weight', 950, 570, 'm', 3);
    },
  });

  S.push({
    tight: true, at: ['Supervised'], id: 'steering', title: 'Regression or classification: steering a car', steps: 4,
    film: { id: 'xXKP2CojTKk', title: 'Learning end-to-end driving: predicting steering wheel angles' },
    say: ['A camera records the road while a person drives. The label is the steering angle.', 'Regression: the model gives an exact angle. Drag the slider to bend the road.', 'Classification: the same road, but one of five answers. Coarser, and sometimes enough.', 'A real one: the model sees the road and predicts the steering angle.'],
    notes: 'In this project they put a camera in a car and a person drove. They recorded the picture of the road and the steering angle together, and trained a model on them. Then a motor on the steering wheel followed the model, like a small self-driving car. Is it classification or regression? Both are possible. Regression is better here, but you could divide the angle into hard left, left, straight, right and hard right. It depends on the performance your project needs. The last step plays a real example. Press again to move on.',
    draw(s) {
      const road = s.g('', { 0: {} });
      const wheel = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      wheel.innerHTML = Pic.wheel; s.g('', { 0: { x: 950, y: 270 } }).append(wheel);
      const num = s.g('<text class="xl m"></text>', { 1: { x: 950, y: 455 }, 2: { x: 950, y: 440, k: .55 } }).firstElementChild;
      const names = ['hard left', 'left', 'straight', 'right', 'hard right'].map((t, i) => s.g(`<text class="m bold">${t}</text>`, { 2: { x: [720, 840, 945, 1055, 1180][i], y: 530 } }));
      const pin = s.g('<path class="solid-a" d="M0,0L12,18H-12Z"/>', { 2: {} });
      const ctl = s.html('<p class="ctl" style="left:110px;top:560px;align-items:center"><label>Bend the road <input type="range" min="-60" max="60" value="24" style="width:270px;vertical-align:middle;accent-color:var(--a)"></label></p>');
      const input = ctl.querySelector('input');
      const show = () => {
        const a = +input.value, v = 340 + a * 4, cls = a < -36 ? 0 : a < -12 ? 1 : a <= 12 ? 2 : a <= 36 ? 3 : 4;
        const q = (x, e) => `${x},530Q${x + (340 - x) * .55},360 ${v + e},230`;
        road.innerHTML = `<path class="s n sl" d="M60,230H620"/><path class="s" style="fill:var(--line);opacity:.45;stroke:none" d="M${q(130, -9)}H${v + 9}Q${550 + (340 - 550) * .55},360 550,530Z"/><path class="s n" d="M${q(130, -9)}M${q(550, 9)}"/><path class="s n" style="stroke-dasharray:16 18" d="M340,530Q340,360 ${v},230"/><text class="m dim" x="340" y="190">what the camera sees</text>`;
        wheel.setAttribute('transform', `rotate(${a})`);
        num.textContent = `${a > 0 ? '+' : a < 0 ? '−' : ''}${Math.abs(a)}°`;
        names.forEach((e, i) => { e.firstElementChild.style.fill = i === cls ? 'var(--a)' : 'var(--dim)'; });
        pin.innerHTML = `<path class="solid-a" d="M0,0L12,18H-12Z" transform="translate(${[720, 840, 945, 1055, 1180][cls]},545)"/>`;
      };
      input.addEventListener('input', show); input.addEventListener('change', () => { if (!input.matches(':focus-visible')) input.blur(); });
      s.on((n) => { input.value = [-14, 24, 45, 45][n]; show(); });
    },
  });

  S.push({
    at: ['Unsupervised', 'Clustering'], next: 'Next: unsupervised learning', lead: 'Supervised learning had the answers. Now the data comes without labels.',
    icon: '<circle class="none" cx="-22" cy="-14" r="9"/><circle class="none" cx="-4" cy="-26" r="9"/><circle class="none" cx="-2" cy="-4" r="9"/><circle class="none" cx="20" cy="16" r="9"/><circle class="none" cx="32" cy="-2" r="9"/>',
    id: 'clustering', title: 'Clustering finds groups without labels', steps: 3,
    say: ['More emails from Bob, by day and size, but with no labels. Do you see groups?', 'Each centre collects the nearest emails, then moves to their middle, until nothing changes.', 'It gives as many groups as you ask for. Choosing the number is our job.'],
    notes: 'Now the model gets features without labels. It says these look alike and those look alike, but it does not know what they are. If I plot my emails and they fall into groups, I can call each one a cluster. Ask for other examples: ads are a good one. If you start watching certain ads, you get more from the same group. Use the buttons to ask for two, three or four groups. The axes are the same as in Bob’s graph. Inside a day, further right means later that day. The emails are invented.',
    draw(s) {
      const X = (d) => 144 + (d + .5) * 152, Y = (k) => 545 - k * 13.8, r = Deck.random(7), pts = [];
      [[.6, 6], [2.9, 22], [5.4, 13]].forEach(([d, k]) => { for (let n = 0; n < 13;) { const p = blob(r, X(d), Y(k), 78, 46); if (p.x > 170 && p.x < 1184 && p.y > 146 && p.y < 526 && pts.every((q) => Math.abs(q.x - p.x) > 36 || Math.abs(q.y - p.y) > 26)) { pts.push(p); n++; } } });
      s.g(`<g class="grid">${[5, 10, 15, 20, 25, 30].map((k) => `<line x1="144" x2="1208" y1="${Y(k)}" y2="${Y(k)}"/>`).join('')}${[0, 1, 2, 3, 4, 5, 6, 7].map((d) => `<line x1="${X(d - .5)}" x2="${X(d - .5)}" y1="${Y(0)}" y2="${Y(30)}"/>`).join('')}</g><g class="axis"><line class="base" x1="144" x2="1208" y1="545" y2="545"/></g>`);
      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((d, i) => s.t(d, X(i), 575, 'sm m dim')); s.t('Day', 134, 575, 'sm e dim');
      [0, 10, 20, 30].forEach((k) => s.t(k === 30 ? '30 KB' : k, 134, Y(k) + 7, 'sm e dim')); s.g('<text class="sm m dim" transform="rotate(-90)">Size</text>', { 0: { x: 72, y: 338 } });
      const LOOK = [['--ground', '--a'], ['--b', '--ink'], ['--cf', '--c'], ['--line', '--ink']]; // groups differ in lightness, not only in colour
      const dots = pts.map((p) => s.g('<path d="M-17,-12H17V12H-17ZM-17,-11L0,3L17,-11" style="stroke-width:2.5;stroke-linejoin:round"/>', { 0: p }).firstElementChild);
      const mids = [0, 1, 2, 3].map((i) => { const e = s.g(`<path class="s n" style="stroke-width:7" d="M-18,-18L18,18M18,-18L-18,18"/>`); return e; });
      const ctl = s.html('<p class="ctl" style="right:70px;top:42px">Groups: <button type="button">2</button><button type="button">3</button><button type="button">4</button></p>'), bs = [...ctl.querySelectorAll('button')];
      let timer = 0;
      const paint = (c, own) => {
        own.forEach((k, i) => { const [f, l] = k < 0 ? ['--ground', '--dim'] : LOOK[k]; dots[i].dataset.group = k; dots[i].style.fill = `var(${f})`; dots[i].style.stroke = `var(${l})`; });
        mids.forEach((e, i) => { e.style.opacity = c[i] ? 1 : 0; if (c[i]) e.style.transform = `translate(${c[i].x}px,${c[i].y}px)`; });
      };
      const run = (k, instant) => {
        clearTimeout(timer);
        bs.forEach((b) => b.setAttribute('aria-pressed', +b.textContent === k));
        let c = [[480, 500], [600, 440], [800, 500], [560, 170]].slice(0, k).map(([x, y]) => ({ x, y })), own = pts.map(() => -1);
        if (!k) return paint([], own);
        const step = () => {
          const next = pts.map((p) => c.reduce((b, q, i) => (dist(p, q) < dist(p, c[b]) ? i : b), 0)), done = next.every((v, i) => v === own[i]);
          own = next; paint(c, own);
          if (done) return true;
          c = c.map((q, i) => { const m = pts.filter((_, j) => own[j] === i); return m.length ? { x: m.reduce((t, p) => t + p.x, 0) / m.length, y: m.reduce((t, p) => t + p.y, 0) / m.length } : q; });
        };
        if (instant) { while (!step()); return; }
        paint(c, own);
        const tick = () => { if (!step()) timer = setTimeout(() => { paint(c, own); timer = setTimeout(tick, 650); }, 500); };
        timer = setTimeout(tick, 700);
      };
      bs.forEach((b) => b.addEventListener('click', () => run(+b.textContent)));
      s.on((n, instant) => run([0, 3, 4][n], instant));
    },
  });

  S.push({
    at: ['Unsupervised', 'Anomaly detection'], id: 'anomaly-detection', title: 'Anomaly and novelty detection: spot the odd one', steps: 4,
    say: ['A camera in a car records only normal rides. The model learns what normal looks like.', 'A new moment close to what it has seen: no alert.', 'Something it has never seen: alert. Drag the point to try. This is novelty detection.', 'Anomaly detection is close, but here the training data may already hide a few odd cases.'],
    notes: 'Suppose we want to notice violence inside a car. We put a camera there and record normal rides, the ordinary things that happen. When the new events look like the old ones, the model stays quiet. When it sees something strange, it raises an alert, and a security person looks at the screen. We never told it what violence is. Learning from clean data is called novelty detection. In anomaly detection, the training data may already contain some outliers.',
    draw(s) {
      const r = Deck.random(15), R = 50, pts = Array.from({ length: 42 }, () => blob(r, 440, 370, 125, 78)).filter((p) => p.y > 150 && p.y < 560 && p.x > 215);
      s.g('<path class="s n sl" d="M90,130V590H1190"/>'); s.t('Noise in the car', 104, 146, 'sm dim'); s.t('Movement', 1190, 622, 'sm e dim');
      s.g(pts.map((p) => `<circle class="fa" cx="${p.x}" cy="${p.y}" r="${R}"/>`).join(''), { 0: {}, 3: { o: 0 } });
      pts.forEach((p) => s.g('<circle class="solid-a" r="9"/>', { 0: p }));
      [[880, 230], [960, 500], [190, 190]].forEach(([x, y]) => s.g('<circle class="solid-a" r="9"/><circle class="s n sb" r="28"/>', { 3: { x, y } }, { d: 250 }));
      s.t('already in the data', 920, 300, 'm tb', 3);
      const me = s.g('<circle r="44" fill="transparent"/><path class="s" style="stroke-width:5" d="M0,-20L20,0L0,20L-20,0Z"/>', { 1: { x: 470, y: 340 }, 3: { o: 0 } });
      const word = s.g('<text class="lg m"></text>', { 1: { x: 1000, y: 200 }, 3: { o: 0 } }).firstElementChild, body = me.children[1];
      const put = (x, y, instant) => {
        x = Math.max(110, Math.min(1190, x)); y = Math.max(140, Math.min(580, y));
        const odd = Math.min(...pts.map((p) => dist(p, { x, y }))) > R;
        me.style.transition = instant ? 'none' : ''; me.style.transform = `translate(${x}px,${y}px)`;
        word.textContent = odd ? 'Alert: this is new' : 'Normal'; word.style.fill = odd ? 'var(--b)' : 'var(--a)';
        body.style.fill = odd ? 'var(--b)' : 'var(--ground)';
      };
      s.drag(me, (x, y) => put(x, y, true));
      s.on((n, instant) => put(...(n < 2 ? [470, 340] : [880, 420]), instant));
    },
  });

  S.push({
    tight: true, at: ['Unsupervised', 'Dimensionality reduction'], id: 'fewer-features', title: 'Dimensionality reduction: use fewer features', steps: 5,
    say: ['Five features describe a house.', 'Many of them say the same thing, so two can carry most of the story.', 'Fewer features also help us see. Here is data with three features.', 'Squeeze it to two, and we can draw it on a flat page.', 'Points that stay neighbours tell us something. Gaps between groups can mislead: these two were far apart in depth.'],
    notes: 'This is dimensionality reduction. Size, bedrooms and bathrooms can become one general size; crime rate and distance to school can become neighbourhood quality. Usually the new features have no clear name. It helps with visualization: a neural network may give 1024 numbers for each picture, and nobody can draw 1024 axes, so we reduce them to two. If similar pictures land together, that is a good sign. But it is not proof, because these plots can distort the distances between groups.',
    draw(s) {
      [['Size', 0], ['Bedrooms', 0], ['Bathrooms', 0], ['Crime rate', 1], ['Distance to school', 1]].forEach(([t, g], i) => s.g(`<text class="lg m">${t}</text>`, { 0: { x: 330, y: 180 + i * 90 }, 1: { x: 800, y: g ? 495 : 270, k: .4, o: 0 } }, { d: i * 60 }));
      s.pen('M470,270H690m-14,-10l14,10l-14,10', 1, 'sa', 2); s.pen('M530,490H690m-14,-10l14,10l-14,10', 1, 'sb', 2);
      [['Size', 0], ['Bedrooms', 0], ['Bathrooms', 0], ['Crime rate', 1], ['Distance to school', 1]].forEach(([t, g], i) => s.t(t, 330, (g ? 470 + (i - 3) * 50 : 220 + i * 50), 'm dim', 1, 2));
      s.t('General size', 920, 280, 'lg m ta', 1, 2); s.t('Neighbourhood', 920, 505, 'lg m tb', 1, 2);
      const r = Deck.random(5), three = (c) => Deck.normal(r) * 26 + c, P = [];
      [[-190, 60, 0], [120, -55, 210], [165, -20, -210]].forEach(([x, y, z], g) => { for (let i = 0; i < 26; i++) P.push({ g, x: three(x), y: three(y), z: three(z) }); });
      const box = s.g('', { 2: { x: 640, y: 360 } }), NSV = 'http://www.w3.org/2000/svg';
      const axes = box.appendChild(document.createElementNS(NSV, 'path')); axes.setAttribute('class', 's n sl');
      const dots = P.map((p) => { const e = document.createElementNS(NSV, 'path'); e.setAttribute('d', MARK[p.g]); e.setAttribute('class', HUE[p.g]); e.style.transition = 'none'; box.append(e); return e; });
      let flat = 0, turn = .7, last = 0;
      const draw = () => {
        const a = turn * (1 - flat), c = Math.cos(a), n = Math.sin(a), up = .26 * (1 - flat);
        const to = (x, y, z) => { z *= 1 - flat; const u = x * c + z * n, w = -x * n + z * c; return [u * 1.35, y * 1.35 - w * up, w]; };
        P.forEach((p, i) => { const [u, v, w] = to(p.x, p.y, p.z); dots[i].setAttribute('transform', `translate(${u.toFixed(1)},${v.toFixed(1)}) scale(${(1 + w / 900).toFixed(3)})`); });
        const o = [-250, 122, -250], L = [[250, 122, -250], [-250, -90 - 60 * flat, -250], [-250, 122, 250]].map((q) => `M${to(...o).slice(0, 2)}L${to(...q).slice(0, 2)}`);
        axes.setAttribute('d', L.join(''));
      };
      s.loop((t) => { if (flat < 1) turn += Math.min(.05, t - last) * .35; last = t; if (s.step >= 2) draw(); });
      s.on((n, instant) => { const from = flat, to = n >= 3 ? 1 : 0; last = 0; s.tween(1400, (q) => { flat = from + (to - from) * q; draw(); }, instant || n < 2); });
      s.g('<ellipse class="s n" rx="150" ry="112" style="stroke-dasharray:4 10"/>', { 4: { x: 832, y: 308 } });
      s.t('far apart in 3D', 1010, 260, 'bold', 4);
    },
  });

  S.push({
    tight: true, at: ['Unsupervised', 'Dimensionality reduction'], id: 't-sne', title: 't-SNE: see what a classifier has learned', steps: 7, thumb: 5,
    say: ['A classifier, trained on many photos like those in ImageNet, names what it sees.', 'Just before the answer, it describes the picture with many numbers: its embedding.', 'Now take many pictures. t-SNE first puts each one at a random place.', 'The two dogs have similar embeddings, so they pull together. The car is different, so it is pushed away.', 'After many small moves, similar pictures are neighbours.', 'Add the class names. Groups match classes, and dogs are nearer to cats than to cars.', 'This cat landed among the dogs. The model may confuse it with a dog.'],
    notes: 'This is a drawn example, not real results. ImageNet is a famous set of photos with many classes. A classifier trained on it turns each photo into a long list of numbers, often about two thousand, just before the answer. This list is called an embedding. We cannot draw two thousand axes. t-SNE gives each picture only two numbers, x and y, so that pictures with similar embeddings are close on the page. It starts from random places and moves the points little by little. It does not see the class names. We add them after, to check. Clear groups mean that the model has learned useful features. A picture in the wrong group shows where the model may get confused. Be careful: the size of a group and the distance between far groups do not mean much.',
    draw(s) {
      const wheels = (x, y) => [-x, x].map((v) => `<circle class="s" cx="${v}" cy="${y}" r="9"/>`).join('');
      const ICON = {
        dog: Pic.dog, cat: Pic.cat,
        bird: '<path class="s fc" d="M-46,12L-16,4Q-16,-32 14,-32Q30,-32 32,-18L48,-12L32,-6Q30,28 0,28Q-22,28 -46,12Z"/><circle class="ink" cx="18" cy="-18" r="4.500"/><path class="s n" d="M-10,6Q8,16 14,-4"/>',
        plane: '<path class="s fa" transform="rotate(60)" d="M0,-46Q8,-36 8,-14L46,12V22L8,12L6,30L18,40V46L0,42L-18,46V40L-6,30L-8,12L-46,22V12L-8,-14Q-8,-36 0,-46Z"/>',
        car: `<path class="s fc" d="M-44,16V-2L-28,-6L-14,-26H14L28,-6L44,-2V16Z"/>${wheels(23, 17)}`,
        truck: `<path class="s fb" d="M-46,-30H8V16H-46ZM8,-12H28L44,2V16H8Z"/>${wheels(25, 17)}`,
      };
      // Where each group ends, and where its name goes. The places are drawn by hand, not calculated.
      const GROUP = { dog: [200, 235, 'ta', 200, 128], cat: [440, 300, 'tb', 440, 408], bird: [225, 480, 'tc', 395, 500], plane: [710, 225, 'ta', 710, 128], car: [830, 465, 'tc', 660, 480], truck: [1080, 330, 'tb', 1080, 222] };
      const r = Deck.random(11), P = [], EACH = 13, clear = (x, y, key, d) => P.every((p) => !p[key] || Math.hypot(p[key][0] - x, p[key][1] - y) > d);
      Object.keys(GROUP).forEach((k) => { for (let i = 0; i < EACH; i++) P.push({ k }); });
      const pick = (k, i) => P.filter((p) => p.k === k)[i], odd = pick('cat', 0), D1 = pick('dog', 0), D2 = pick('dog', 1), C = pick('car', 0);
      odd.b = [232, 262]; D1.a = [330, 330]; D2.a = [800, 270]; C.a = [905, 400];
      P.forEach((p) => {
        const [cx, cy] = GROUP[p.k];
        for (let i = 0; !p.b; i++) { const x = cx + Deck.normal(r) * 52, y = cy + Deck.normal(r) * 32; if (Math.abs(x - cx) < 125 && Math.abs(y - cy) < 72 && clear(x, y, 'b', i < 400 ? 42 : 34)) p.b = [x, y]; }
        for (let i = 0; !p.a; i++) { const x = 70 + r() * 1140, y = 135 + r() * 425; if (clear(x, y, 'a', i < 400 ? 62 : 45)) p.a = [x, y]; }
      });
      const gone = { 2: { o: 0 } }, col = [[0, 5], [90, 4], [180, 3]].map(([x, n]) => Array.from({ length: n }, (_, i) => [x, (i - (n - 1) / 2) * 62]));
      s.g(`<rect class="s" x="-108" y="-108" width="216" height="216"/><g transform="translate(0,6) scale(1.900)">${Pic.dog}</g>`, { 0: { x: 170, y: 340 }, ...gone });
      s.g(`<path class="s n sl" style="stroke-width:1.5" d="${[0, 1].map((k) => col[k].map((p) => col[k + 1].map((q) => `M${p}L${q}`).join('')).join('')).join('')}"/>${col.flat().map(([x, y]) => `<circle class="s a" cx="${x}" cy="${y}" r="17"/>`).join('')}<text class="m bold" x="90" y="205">classifier</text>`, { 0: { x: 400, y: 340 }, ...gone });
      s.pen(arrow(300, 340, 362), 0, '', 2); s.pen(arrow(615, 340, 1040), 0, '', 1); s.pen(arrow(615, 340, 675), 1, '', 2); s.pen(arrow(985, 340, 1040), 1, '', 2);
      s.t('dog', 1140, 362, 'xl m ta', 0, 2);
      const N = [0, 1.3, .2, .8, 0, 2.1, 0, .4, .9, 1.7, 0, .1, .6, 0, 1.1, 0, 2.4, .3];
      s.g(`${N.map((v, i) => `<text class="sm e" x="${-52 + (i % 3) * 82}" y="${-124 + Math.floor(i / 3) * 44}">${v.toFixed(1)}</text>`).join('')}<text class="m bold" x="10" y="140">…</text><text class="m bold" y="205">embedding</text>`, { 1: { x: 840, y: 340 }, 2: { x: D1.a[0], y: D1.a[1], k: .05, o: 0 } });

      const map = s.g('', { 2: {} }), NSV = 'http://www.w3.org/2000/svg', few = [D1, D2, C], HUES = { ta: 'var(--a)', tb: 'var(--b)', tc: 'var(--c)' };
      P.forEach((p) => {
        p.e = document.createElementNS(NSV, 'g'); p.e.innerHTML = ICON[p.k]; p.late = r() * .35; map.append(p.e);
        if (p.k === 'cat') p.e.lastChild.remove();
        p.e.querySelectorAll('.s').forEach((q) => { q.style.strokeWidth = 4; });
      });
      let pos = 0, near = 0;
      const put = () => P.forEach((p) => {
        const u = Math.max(0, Math.min(1, (pos - p.late) / .65)), q = u * u * (3 - 2 * u), k = .36 + (few.includes(p) ? near * .5 : 0);
        p.e.setAttribute('transform', `translate(${(p.a[0] + (p.b[0] - p.a[0]) * q).toFixed(1)},${(p.a[1] + (p.b[1] - p.a[1]) * q).toFixed(1)}) scale(${k.toFixed(3)})`);
      });
      s.on((n, instant) => {
        // Before the names are added, every picture has the same plain colour, because t-SNE does not see them.
        ['--af', '--bf', '--cf'].forEach((v) => { if (n < 5) map.style.setProperty(v, 'var(--ground)'); else map.style.removeProperty(v); });
        P.forEach((p) => { p.e.style.transition = instant ? 'none' : 'opacity .5s'; p.e.style.opacity = n === 3 && !few.includes(p) ? .1 : 1; p.e.querySelectorAll('.s').forEach((q) => { q.style.stroke = n > 4 ? HUES[GROUP[p.k][2]] : ''; }); });
        const p0 = pos, n0 = near, p1 = n > 3 ? 1 : 0, n1 = n === 3 ? 1 : 0;
        s.tween(p0 === p1 ? 500 : 3200, (q) => { pos = p0 + (p1 - p0) * q; near = n0 + (n1 - n0) * Math.min(1, q * (p0 === p1 ? 1 : 6)); put(); }, instant || n < 2 || (p0 === p1 && n0 === n1));
      });
      // An arrow from one point towards another.
      const go = ([x, y], [u, v], from, to) => { const l = Math.hypot(u - x, v - y), a = (u - x) / l, c = (v - y) / l, X = x + a * to, Y = y + c * to; return `M${x + a * from},${y + c * from}L${X},${Y}M${X - a * 14 - c * 10},${Y - c * 14 + a * 10}L${X},${Y}L${X - a * 14 + c * 10},${Y - c * 14 - a * 10}`; };
      const away = [C.a[0] * 2 - D2.a[0], C.a[1] * 2 - D2.a[1]];
      s.pen(go(D1.a, D2.a, 62, 190), 3, 'sa', 4); s.pen(go(D2.a, D1.a, 62, 190), 3, 'sa', 4); s.pen(go(C.a, away, 52, 150), 3, 'sb', 4);
      s.t('similar: pull', 560, 245, 'm bold ta', 3, 4); s.t('different: push', 1000, 390, 'bold tb', 3, 4);
      Object.entries(GROUP).forEach(([k, g]) => s.t(k, g[3], g[4], `m bold ${g[2]}`, 5));
      s.g('<circle class="s n" style="stroke-width:5" r="27"/>', { 6: { x: odd.b[0], y: odd.b[1] } });
      s.t('drawn example, not real results', 1220, 62, 'sm e dim', 2);
    },
  });

  S.push({
    at: ['Unsupervised', 'Association rules'], id: 'association-rules', title: 'Association rules: find what goes together', steps: 4,
    say: ['Six customers, six shopping baskets.', 'Bread appears in five of them.', 'Four of those five also have cheese.', 'A rule: who buys bread often buys cheese. Put them side by side and sales can grow.'],
    notes: 'This is association rule learning. If you like this, you will probably like that. A shop can use it to put products that sell together next to each other and increase sales. The baskets are invented, and the count is simple: of the five baskets with bread, four also have cheese.',
    draw(s) {
      const B = [['bread', 'cheese', 'tea'], ['bread', 'cheese'], ['milk', 'tea'], ['bread', 'milk'], ['bread', 'cheese', 'milk'], ['bread', 'cheese', 'eggs']];
      B.forEach((items, i) => {
        const x = 150 + i * 196;
        s.g('<path class="s" d="M-78,-8H78L62,176H-62Z"/><path class="s n" d="M-46,-8Q-46,-72 0,-72Q46,-72 46,-8"/>', { 0: { x, y: 230 } }, { d: i * 50 });
        items.forEach((t, j) => {
          const e = s.t(t, x, 280 + j * 46, 'm bold', 0).firstElementChild;
          s.on((n) => { const hit = (t === 'bread' && n >= 1) || (t === 'cheese' && items.includes('bread') && n >= 2); e.style.fill = hit ? `var(${t === 'bread' ? '--a' : '--b'})` : n >= 1 ? 'var(--dim)' : ''; e.style.opacity = hit || !n ? 1 : .6; });
        });
      });
      s.t('bread: 5 of 6 baskets', 640, 500, 'lg m ta', 1, 2);
      s.t('cheese too: 4 of those 5', 640, 500, 'lg m tb', 2, 3);
      s.t('bread', 500, 510, 'xl e ta', 3); s.pen(arrow(545, 485, 720), 3); s.t('cheese', 760, 510, 'xl tb', 3); s.t('4 times out of 5', 632, 580, 'm', 3);
    },
  });

  S.push({
    at: ['Unsupervised', 'Generative algorithms'], id: 'generative-algorithms', title: 'Generative algorithms: new data that looks real', steps: 4,
    say: ['These points are real data.', 'The model learns where real points usually fall.', 'Then it creates new points in the same places. None of them existed before.', '“Generative” describes the output. Such models may learn with labels or without them.'],
    notes: 'The last idea is to generate data that looks like the real data but does not exist. Some companies sell pictures of people who are not real, so you can use a face in an advertisement without needing the consent of a person or having legal problems. We list generative algorithms here with unsupervised learning, but some of them learn from labels. The word describes what comes out, not how it was supervised. Click the words Faces that do not exist to open the face generator in a window over the slide. Close the window to come back.',
    draw(s) {
      const make = (r) => { const t = Math.PI * (1.12 + r() * .76), k = 1 + Deck.normal(r) * .07; return { x: 640 + Math.cos(t) * 400 * k, y: 660 + Math.sin(t) * 420 * k }; };
      s.pen('M268,505A400,420 0 0 1 1012,505', 1, 'sc', 3); s.svg.lastElementChild.setAttribute('style', 'stroke:var(--cf);stroke-width:110;stroke-linecap:round');
      const r = Deck.random(2); for (let i = 0; i < 46; i++) s.g('<circle class="solid-a" r="10"/>', { 0: make(r), 2: { o: .35 }, 3: { o: 0 } });
      const layer = s.g('', { 2: {}, 3: { o: 0 } }), q = Deck.random(77);
      const more = (n) => { for (let i = 0; i < n; i++) { const p = make(q); layer.insertAdjacentHTML('beforeend', `<path class="s c" d="${MARK[3]}" transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) scale(1.1)"/>`); } while (layer.children.length > 160) layer.firstElementChild.remove(); };
      more(24);
      const ctl = s.html('<p class="ctl" style="right:60px;top:116px"><button type="button">Generate 10 more</button><a href="https://generated.photos/face-generator" target="_blank" rel="noopener" data-window>Faces that do not exist</a></p>');
      ctl.querySelector('button').addEventListener('click', () => more(10));
      s.on((n) => { ctl.style.visibility = n >= 2 ? '' : 'hidden'; ctl.firstElementChild.style.display = n > 2 ? 'none' : ''; });
      s.g('<circle class="solid-a" r="10"/><text x="24" y="9">real</text>', { 0: { x: 560, y: 480 }, 3: { o: 0 } }); s.g(`<path class="s c" d="${MARK[3]}"/><text x="24" y="9">generated</text>`, { 2: { x: 560, y: 530 }, 3: { o: 0 } });
      [['Without labels', 275, ['', '', ''], 'any animal'], ['With labels', 470, ['cat', 'dog', 'cat'], 'ask for a “cat”']].forEach(([t, y, names, ask], j) => {
        s.t(t, 60, y + 10, 'bold', 3);
        ['cat', 'dog', 'cat'].forEach((k, i) => s.g(`${Pic[k]}<text class="m bold" y="72">${names[i]}</text>`, { 3: { x: 390 + i * 150, y, k: 1.1 } }, { d: j * 400 + i * 80 }));
        s.pen(arrow(790, y, 970), 3); s.t(ask, 875, y - 26, 'm', 3);
        s.g(`<circle class="s c" r="62"/>${j ? Pic.cat : Pic.dog}<text class="m bold tc" y="92">new</text>`, { 3: { x: 1070, y } }, { d: 400 + j * 400 });
      });
    },
  });

  S.push({
    at: ['Semi-supervised'], next: 'Next: semi-supervised learning', lead: 'What if only a few examples have labels?',
    icon: '<circle class="solid-a" cx="-26" cy="-16" r="10"/><rect class="solid-b" x="16" y="8" width="20" height="20"/><circle class="none" cx="-4" cy="-28" r="9"/><circle class="none" cx="-8" cy="0" r="9"/><circle class="none" cx="12" cy="-10" r="9"/><circle class="none" cx="36" cy="-10" r="9"/>',
    id: 'partly-labelled-data', title: 'Semi-supervised learning: a few labels go far', steps: 5,
    say: ['Labelling everything is slow and expensive, so we label only a few points.', 'Train on those few, predict the rest, and keep only the predictions the model is confident about.', 'Those predictions become labels. Train again, and repeat.', 'Now every point has a label.', 'Confident is not the same as correct. The circled points are wrong, and their mistakes spread.'],
    notes: 'This is semi-supervised learning, between supervised and unsupervised. One way is to cluster the data first and then name each cluster. Another way is self-training. Annotation costs time and money, so we annotate a small part, train a model, and try it on the rest. We keep the predictions with high confidence as labels, add them to the training data, and repeat. We cannot say high accuracy, because unlabelled data has no answers to check against.',
    draw(s) {
      const r = Deck.random(1), pts = [];
      for (let i = 0; i < 34; i++) { pts.push({ ...blob(r, 400, 340, 105, 72), g: 0 }); pts.push({ ...blob(r, 780, 370, 135, 82), g: 1 }); }
      pts.forEach((p) => { p.y = Math.max(140, Math.min(585, p.y)); });
      // Real self-training with the nearest labelled point. "Confident" means that point is close.
      const own = pts.map(() => -1), when = pts.map(() => 9);
      for (const g of [0, 1]) for (const [x, y] of g ? [[850, 330], [740, 440]] : [[340, 310], [440, 390]]) { const i = pts.map((p, j) => [p.g === g && own[j] < 0 ? dist(p, { x, y }) : 1e9, j]).sort((a, b) => a[0] - b[0])[0][1]; own[i] = g; when[i] = 0; }
      for (let round = 1; own.includes(-1); round++) {
        const have = pts.map((p, i) => ({ p, g: own[i] })).filter((q) => q.g >= 0);
        const near = pts.map((p, i) => own[i] < 0 && have.map((q) => [dist(p, q.p), q.g]).sort((a, b) => a[0] - b[0])[0]);
        const left = near.filter(Boolean).map((n) => n[0]).sort((a, b) => a - b), cut = round >= 3 ? Math.max(62, left[0]) : left[Math.floor(left.length * .38)];
        near.forEach((n, i) => { if (n && n[0] <= cut) { own[i] = n[1]; when[i] = Math.min(3, round); } });
      }
      s.wrong = pts.filter((p, i) => p.g !== own[i]).length;
      pts.forEach((p, i) => {
        const e = s.g(`<path class="none" d="${MARK[0]}"/>`, { 0: { x: p.x, y: p.y } }, { d: 0 }).firstElementChild;
        s.on((n) => { const k = n >= when[i] ? own[i] : -1; e.setAttribute('class', k < 0 ? 'none' : HUE[k]); e.setAttribute('d', MARK[k < 0 ? 0 : k]); });
        if (!when[i]) s.g('<circle class="s n" r="22"/>', { 0: { x: p.x, y: p.y }, 4: { o: 0 } });
        if (p.g !== own[i]) s.g('<circle class="s n" r="21"/>', { 4: { x: p.x, y: p.y } });
      });
      s.section.dataset.wrong = s.wrong;
      s.t('labelled by hand', 1165, 150, 'm e', 0, 4); s.g('<circle class="s n" r="16"/>', { 0: { x: 1195, y: 141 }, 4: { o: 0 } });
    },
  });

  S.push({
    tight: true, at: ['Reinforcement'], next: 'Next: reinforcement learning', icon: Pic.robot, lead: 'The next type does not start from examples. It learns by acting.',
    id: 'reinforcement-learning', title: 'Reinforcement learning: try, and get rewards', steps: 4,
    say: ['The robot must reach the treasure without hitting a mountain or a dragon.', 'At first it moves at random and makes mistakes.', 'Good moves earn rewards and bad moves cost points. After 30 tries it is still learning.', 'After 1,000 tries it has found a good path. Nobody showed it the way.'],
    notes: 'We use this mostly with robots and games. I want the robot to get there without hitting a mountain or a dragon. I let it move freely, at random. When it moves well I give it a reward, and when it moves badly I give it a punishment. In the end both become simple numbers. At first it bumps into things, but with rewards and punishments it learns which path is good. The learning here is real and runs in the browser, so you can press the buttons.',
    draw(s) {
      const MAP = ['....m...G', '..m.m.D..', '..m......', '....m.D..', 'S.m......'], W = 9, H = 5, K = 86, X = (c) => 100 + c * K, Y = (r) => 180 + r * K;
      s.g(`<path class="s n sl" style="stroke-width:1.5" d="${Array.from({ length: H + 1 }, (_, i) => `M${X(0) - K / 2},${Y(i) - K / 2}H${X(W) - K / 2}`).join('')}${Array.from({ length: W + 1 }, (_, i) => `M${X(i) - K / 2},${Y(0) - K / 2}V${Y(H) - K / 2}`).join('')}"/>`);
      MAP.forEach((row, r) => [...row].forEach((c, i) => { if ('mDG'.includes(c)) s.g({ m: Pic.mountain, D: Pic.dragon, G: Pic.chest }[c], { 0: { x: X(i), y: Y(r), k: .85 } }); }));
      const trail = s.g('<path class="s n sa" style="stroke-width:6;opacity:.7" d=""/>').firstElementChild;
      const bot = s.g(Pic.robot, { 0: { x: X(0), y: Y(4) + 6, k: .72 } });
      s.t('Each try', 920, 180, 'bold'); [['treasure', '+20', 'ta'], ['dragon', '−20', 'tb'], ['mountain', '−5', 'tb'], ['each move', '−1', '']].forEach(([t, v, c], i) => { s.t(t, 920, 225 + i * 42); s.t(v, 1190, 225 + i * 42, 'e bold ' + c); });
      const tries = s.g('<text class="lg"></text>', { 1: { x: 920, y: 445 } }).firstElementChild, score = s.g('<text></text>', { 1: { x: 920, y: 490 } }).firstElementChild;
      const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      const move = (c, r, a) => { const x = c + D[a][0], y = r + D[a][1]; if (x < 0 || y < 0 || x >= W || y >= H) return [c, r, -1, 0]; const t = MAP[y][x]; return t === 'm' ? [c, r, -6, 0] : [x, y, t === 'G' ? 19 : t === 'D' ? -21 : -1, 'GD'.includes(t)]; };
      const train = (n, q, rnd) => { for (let e = 0; e < n; e++) { let c = 0, r = 4; for (let t = 0; t < 120; t++) { const o = q[r * W + c], a = rnd() < .25 ? Math.floor(rnd() * 4) : o.indexOf(Math.max(...o)), [x, y, g, end] = move(c, r, a); o[a] += .3 * (g + (end ? 0 : .97 * Math.max(...q[y * W + x])) - o[a]); c = x; r = y; if (end) break; } } };
      const walk = (q, eps, rnd) => { let c = 0, r = 4, sum = 0; const p = [[c, r]]; for (let t = 0; t < 45; t++) { const o = q[r * W + c], [x, y, g, end] = move(c, r, rnd() < eps ? Math.floor(rnd() * 4) : o.indexOf(Math.max(...o))); sum += g; c = x; r = y; p.push([c, r]); if (end) break; } return { p, sum }; };
      const fresh = () => Array.from({ length: W * H }, () => [0, 0, 0, 0]);
      let q = fresh(), rnd = Deck.random(6), done = 0, timer = 0;
      const play = (eps, instant) => {
        clearInterval(timer);
        const { p, sum } = walk(q, eps, rnd), last = p[p.length - 1], end = MAP[last[1]][last[0]];
        const at = (i) => { bot.style.transition = instant ? 'none' : 'transform .11s linear'; bot.style.transform = `translate(${X(p[i][0])}px,${Y(p[i][1]) + 6}px) scale(.72)`; trail.setAttribute('d', 'M' + p.slice(0, i + 1).map(([c, r]) => `${X(c)},${Y(r)}`).join('L')); };
        tries.textContent = done ? `After ${done.toLocaleString('en')} tries` : 'First try';
        const finish = () => { score.textContent = `${end === 'G' ? 'Reached the treasure' : end === 'D' ? 'Met a dragon' : 'Got lost'}: ${sum < 0 ? '−' : '+'}${Math.abs(sum)}`; };
        if (instant) { at(p.length - 1); return finish(); }
        score.textContent = ''; let i = 0; at(0);
        timer = setInterval(() => { if (++i >= p.length) { clearInterval(timer); return finish(); } at(i); }, 120);
      };
      const ctl = s.html('<p class="ctl" style="left:920px;top:520px"><button type="button">100 more tries</button><button type="button">Forget</button></p>'), [go, reset] = ctl.querySelectorAll('button');
      go.addEventListener('click', () => { train(100, q, rnd); done += 100; play(0); });
      reset.addEventListener('click', () => { q = fresh(); done = 0; play(1); });
      s.on((n, instant) => {
        ctl.style.visibility = n ? '' : 'hidden'; q = fresh(); rnd = Deck.random(6); done = [0, 0, 30, 1000][n];
        if (!n) { clearInterval(timer); trail.setAttribute('d', ''); return; }
        train(done, q, rnd); play([1, 1, .15, 0][n], instant);
      });
    },
  });

  S.push({
    tight: true, at: ['Reinforcement'], id: 'learning-a-game', title: 'Reinforcement learning: a game without a teacher', steps: 4,
    film: { id: 'y6x5z-H_zO4', title: 'Super Mario Bros played by a reinforcement learning neural network', ratio: 4 / 3 },
    say: ['The car copied a human driver. This player has no teacher, so its first tries fail.', 'After many tries it finds its own way, sometimes with risks a person would not take.', 'It ignores the coins, because the reward was only to stay alive and move forward.', 'A real one: a program that learned to play Super Mario Bros by reinforcement learning.'],
    notes: 'People hacked the game Super Mario and let the computer play it with reinforcement learning, first with random moves. Notice the difference from the car: the car model learned from a person, so it copies how that person drives. Here the program learns from its own experience, so it may do things you would not do, and it takes risks. It also does not collect the gold, because nobody put gold in the reward. The last step plays the video. It is 23 minutes long, so show a short part and press again to move on.',
    draw(s) {
      s.g('<path class="s fa" d="M-40,520H470V680H-40ZM610,520H860V680H610ZM980,520H1330V680H980Z" style="stroke:var(--a)"/><path class="s" d="M250,520v-60h64v60Z"/><path class="s" d="M690,520v-110h64v110Z"/>');
      s.g('<path class="s n" d="M0,0V-190"/><path class="s b" d="M0,-190L76,-160L0,-130Z"/>', { 0: { x: 1170, y: 520 } });
      [[800, 275], [890, 235], [980, 275]].forEach(([x, y]) => { s.g('<circle class="s" r="19"/><path class="s n" d="M0,-8V8"/>', { 0: { x, y } }); s.g('<circle class="s n sb" r="34"/>', { 2: { x, y } }); });
      s.t('coins: no reward', 1250, 262, 'tb e', 2);
      s.pen('M90,475H200Q280,330 350,475H440Q500,430 540,600', 0, 'sb', 1);
      s.pen('M90,475H200Q280,330 350,475H430Q540,310 640,475L650,475Q720,240 790,475H830Q920,320 1010,475H1130', 1, 'sa');
      s.g(Pic.robot, { 0: { x: 540, y: 585, k: .8, r: 70 }, 1: { x: 1110, y: 482, k: .85, r: 0 } });
      s.say.style.cssText = 'top:112px;bottom:auto;right:620px';
    },
  });

  // A tiny language model: which word came after which in these seven sentences.
  const TEXT = ['the cat drinks milk', 'the cat eats fish', 'the cat sleeps', 'the dog eats meat', 'the dog sleeps', 'my cat eats fish', 'my dog drinks water'];
  const after = (w) => { const c = {}; TEXT.forEach((t) => { const q = t.split(' '), i = q.indexOf(w); if (i >= 0 && q[i + 1]) c[q[i + 1]] = (c[q[i + 1]] || 0) + 1; }); const n = Object.values(c).reduce((a, b) => a + b, 0); return Object.entries(c).map(([k, v]) => [k, v / n]).sort((a, b) => b[1] - a[1]); };

  S.push({
    tight: true, at: ['Self-supervised'], next: 'Next: self-supervised learning', lead: 'One question is left, and you will hear it often: what about ChatGPT?',
    icon: '<path class="s n" style="stroke-width:6" d="M-44,12H-30M-22,12H-4"/><rect class="s b" x="6" y="-20" width="38" height="34"/>',
    id: 'self-supervised-learning', title: 'Self-supervised learning: where does ChatGPT fit?', steps: 4,
    say: ['ChatGPT writes one small piece of text at a time. So first it must learn to guess what comes next.', 'Hide the next word. The text itself gives the label, so nobody writes labels by hand.', 'This tiny model only counted words in seven sentences. Choose the next word and write with it.', 'Then people help: they write good example answers, and they compare its answers.'],
    notes: 'Students always ask where ChatGPT fits, so answer it here. We take a text, hide the next word, and ask the model to guess it. The hidden word is the label, so every page of text gives thousands of free examples. That is self-supervised learning. The small model on the slide only counts which word came after which. It can write a sentence that is not in its data, such as the dog eats fish, and it can also be wrong. ChatGPT works with pieces of words, looks at much more than the last word, and learned from a huge amount of text. After that it uses the two types we already know: supervised learning on example answers, and reinforcement learning, where the reward comes from people who compare answers.',
    draw(s) {
      s.t('The cat drinks', 610, 330, 'xl e', 0, 1); s.g('<rect class="s b" x="0" y="-72" width="250" height="92"/>', { 0: { x: 650, y: 330 }, 1: { o: 0 } }); s.t('?', 775, 330, 'xl m tb', 0, 1);
      s.t('What the model sees', 640, 180, 'e dim', 1, 2); s.t('Label', 780, 180, 'tb bold', 1, 2);
      [['the', 'cat'], ['the cat', 'drinks'], ['the cat drinks', 'milk']].forEach(([a, b], i) => { s.g(`<text class="lg e">${a}</text>`, { 1: { x: 640, y: 265 + i * 95 }, 2: { o: 0 } }, { d: i * 350 }); s.g(`<rect class="s b" x="-14" y="-46" width="170" height="64"/><text class="lg">${b}</text>`, { 1: { x: 780, y: 265 + i * 95 }, 2: { o: 0 } }, { d: i * 350 + 180 }); });
      s.t('All it has read', 60, 175, 'bold', 2, 3); TEXT.forEach((t, i) => s.t(t, 60, 225 + i * 46, 'dim', 2, 3));
      const line = s.g('<text class="lg"></text>', { 2: { x: 480, y: 215 }, 3: { o: 0 } }).firstElementChild, bars = s.g('', { 2: { x: 480, y: 300 }, 3: { o: 0 } });
      const ctl = s.html('<p class="ctl" style="left:480px;top:500px"></p>'); let words = [];
      const show = () => {
        const o = words.length ? after(words[words.length - 1]) : [['the', 5 / 7], ['my', 2 / 7]], end = !o.length;
        line.textContent = words.length ? words.join(' ') + (end ? '.' : ' …') : '…';
        bars.innerHTML = end ? `<text>${TEXT.includes(words.join(' ')) ? 'This sentence was in its data.' : 'A new sentence. It was not in its data.'}</text>` : o.map(([w, p], i) => `<text class="bold" y="${i * 56}">${w}</text><rect class="solid-a" x="130" y="${i * 56 - 24}" width="${p * 420}" height="30"/><text x="${145 + p * 420}" y="${i * 56}">${Math.round(p * 100)}%</text>`).join('');
        ctl.replaceChildren(...[...o.map(([w]) => w), 'Start again'].map((w, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = w; b.addEventListener('click', () => { words = i < o.length ? [...words, w] : []; show(); }); return b; }));
      };
      s.on((n) => { ctl.style.visibility = n === 2 ? '' : 'hidden'; words = ['the', 'dog']; show(); });
      [['Read a lot of text', 'guess the next word', 'Self-supervised', 'c'], ['Study good answers', 'written by people', 'Supervised', 'a'], ['Get rewards', 'people compare its answers', 'Reinforcement', 'b']].forEach(([a, b, t, c], i) => {
        const pic = ['<path class="s" d="M-58,-68H30L58,-40V68H-58Z"/><path class="s n sl" d="M-34,-30H20M-34,-4H34M-34,22H34"/><rect class="s c" x="4" y="36" width="34" height="20"/>', Pic.person('a') + '<path class="s n" d="M52,-30H124V20H86L70,38V20H52Z"/><path class="s n sa" d="M72,-6L84,6L106,-18"/>', Pic.robot + '<path class="s n sb" style="stroke-width:6" d="M58,0H86M72,-14V14"/>'][i];
        s.g(`<g transform="translate(${i ? -24 : 0},0) scale(1.15)">${pic}</g><text class="lg m t${c}" y="-125">${t}</text><text class="m bold" y="140">${a}</text><text class="m" y="178">${b}</text>`, { 3: { x: 225 + i * 415, y: 330 } }, { d: i * 350 });
        if (i) s.pen(arrow(i * 415 - 28, 330, i * 415 + 42), 3);
      });
    },
  });
})();
