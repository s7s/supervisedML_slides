/* Welcome, and what learning is. */
(() => {
  const S = (window.SCENES = []);
  const arrow = (x1, y, x2) => `M${x1},${y}H${x2}m-14,-10l14,10l-14,10`;

  S.push({
    part: 'Welcome', intro: true, id: 'welcome', title: 'Supervised Machine Learning', big: true, steps: 2,
    say: ['Lecture 1: Introduction', 'Lecture 1: Introduction. By the end, you will know what this line is.'],
    notes: 'Welcome. This is the first session of the course. Click once and the machine finds a line between the two groups. Finding that line from examples is what the whole course is about.',
    draw(s) {
      const r = Deck.random(4);
      for (let i = 0; i < 44; i++) {
        const b = i % 2, x = 130 + r() * 1020, edge = 640 - (x - 60) * .3, y = b ? 300 + r() * (edge - 365) : edge + 5 + r() * (600 - edge);
        if (y > 610 || y < 285 || Math.abs(y - edge + 30) < 34) continue;
        s.g(b ? '<rect class="solid-b" x="-11" y="-11" width="22" height="22"/>' : '<circle class="solid-a" r="12"/>', { 0: { x, y } });
      }
      s.pen('M60,610L1230,259', 1);
    },
  });

  S.push({
    tight: true, id: 'hear-it-first', title: 'How we will learn: hear the music before the notes', steps: 4,
    say: ['Imagine day one of music lessons: “Memorise these symbols.” It would probably be your last day.', 'A better first day: hear something beautiful.', 'Now you want to know how it works, so the notation makes sense.', 'We do the same here: see why an algorithm is clever, then learn the maths that explains it.'],
    notes: 'If a music teacher starts with symbols to memorise, that is usually your last day. Machine learning often starts the same way, with pages of maths. I prefer to show you first how clever the algorithm is. Once you like it, we open it and take the maths that helps us understand how it works. You can press Play to hear the melody.',
    draw(s) {
      const tune = [0, 2, 4, 7, 6, 4, 2, 4, 1, 0], X = (i) => 190 + i * 100, Y = (p) => 470 - p * 25;
      const r = Deck.random(8), clutter = [];
      for (let i = 0; i < 34; i++) { const x = 90 + i * 33, y = 270 + Math.floor(r() * 9) * 20; clutter.push(`<ellipse class="ink" cx="${x}" cy="${y}" rx="11" ry="8"/><path class="s n" d="M${x + 10},${y}v-54${i % 3 ? '' : 'q16,10 12,28'}"/>`); }
      const staff = (y, gap) => [0, 1, 2, 3, 4].map((i) => `M70,${y + i * gap}H1210`).join('');
      s.g(`<path class="s n sl" d="${staff(270, 40)}"/>${clutter.join('')}`, { 0: {}, 1: { o: 0 } });
      const lines = s.g(`<path class="s n sl" d="${staff(270, 50)}"/>`, { 2: {}, 3: { o: .5 } });
      const bars = tune.map((p, i) => s.g(`<rect class="s ${i % 2 ? 'b' : 'a'}" x="-42" y="-19" width="84" height="38" rx="19"/>`, { 1: { x: X(i), y: Y(p) }, 2: { x: X(i), y: Y(p), k: .55 }, 3: { o: .35 } }, { d: i * 45 }));
      tune.forEach((p, i) => s.g('<ellipse class="ink" rx="15" ry="11" transform="rotate(-18)"/><path class="s n" d="M14,-4v-70"/>', { 2: { x: X(i), y: Y(p) }, 3: { o: .35 } }, { d: i * 45 }));
      s.g('<text class="lg m">1. See the idea work</text>', { 3: { x: 340, y: 190 } });
      s.g('<text class="lg m">2. Learn the maths behind it</text>', { 3: { x: 880, y: 190 } }, { d: 300 });
      const ctl = s.html('<p class="ctl" style="right:60px;top:110px"><button type="button">Play the melody</button></p>');
      s.on((n) => { ctl.style.visibility = n === 1 || n === 2 ? '' : 'hidden'; });
      let audio;
      ctl.querySelector('button').addEventListener('click', () => {
        audio ??= new AudioContext();
        const scale = [0, 2, 4, 5, 7, 9, 11, 12];
        tune.forEach((p, i) => {
          const t = audio.currentTime + .05 + i * .32, o = audio.createOscillator(), g = audio.createGain();
          o.type = 'triangle'; o.frequency.value = 261.63 * 2 ** (scale[p] / 12);
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .5);
          o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .55);
          const e = bars[i].firstElementChild;
          setTimeout(() => { e.style.strokeWidth = 11; setTimeout(() => { e.style.strokeWidth = ''; }, 260); }, 50 + i * 320);
        });
      });
    },
  });

  S.push({
    id: 'how-we-work', title: 'How these sessions work', steps: 4,
    say: ['The goal is to understand. If something is not clear, tell me at any moment.', 'Some lectures explain one algorithm. Others explain an idea that many algorithms share.', 'Questions go both ways: yours to me, and mine to you before I show the answer.', 'Your feedback matters. If something is not working, say so.'],
    notes: 'The goal is understanding, so if you are lost, something is wrong and I need to know. The scope is supervised learning, and today we will see where it sits among the other types. Lectures are of two kinds: one algorithm in depth, or a general concept. I will also ask you to think about something before we see how it really works.',
    draw(s) {
      s.g(Pic.person('a'), { 0: { x: 230, y: 400, k: 2.3 } });
      [[850, 440], [960, 380], [1070, 440], [905, 520], [1015, 520]].forEach(([x, y], i) => s.g(Pic.person(i % 2 ? 'b' : ''), { 0: { x, y, k: 1.15 } }, { d: i * 60 }));
      s.t('me', 230, 520, 'm dim'); s.t('you', 960, 610, 'm dim');
      s.t('Understand', 590, 250, 'xl m', 0, 1);
      s.g('<path class="s n" d="M0,-50V-10M0,-10L-50,30M0,-10L50,30M-50,30L-75,70M-50,30L-25,70M50,30L25,70M50,30L75,70"/><text class="m bold" y="118">One algorithm</text>', { 1: { x: 460, y: 260 }, 2: { o: 0 } });
      s.g('<path class="s n sl" d="M-80,70H80M-80,70V-50"/><path class="s n sb" d="M-70,-40Q-20,90 75,-35"/><text class="m bold" y="118">A shared idea</text>', { 1: { x: 720, y: 260 }, 2: { o: 0 } });
      s.pen('M360,340C480,250 650,250 780,340m-6,-20l6,20l-21,-3', 2, 'sa', 3); s.pen('M780,340C650,250 480,250 360,340m6,-20l-6,20l21,-3', 3, 'sa'); s.pen('M780,470C650,560 480,560 360,470m6,20l-6,-20l21,3', 2, 'sb');
      s.t('What do you think will happen?', 570, 235, 'm', 2, 3); s.t('I did not understand this part.', 570, 585, 'm', 2, 3);
      s.t('This helped.', 570, 235, 'm bold', 3); s.t('This was too fast.', 570, 585, 'm bold', 3);
    },
  });

  S.push({
    tight: true, id: 'course-map', title: 'Course plan: ten lectures, one path', steps: 4,
    say: ['We start today with what learning means.', 'Then we predict numbers, and meet the challenges that every model faces.', 'Then we predict categories, measure how good we are, and compare different kinds of model.', 'Finally we combine small models into a strong one, and do a full project.'],
    notes: 'You may have seen linear regression before, but we will use it to learn as much as we can. Polynomial regression and machine learning challenges is one of the most important lectures. From logistic regression on we work on classification. On the last day we combine small models into a big one and walk through a complete project with its code.',
    draw(s) {
      const names = [['Introduction'], ['Linear', 'Regression'], ['Polynomial', 'Regression'], ['Perceptron and', 'Logistic Regression'], ['Support Vector', 'Machine'], ['Classification', 'Performance'], ['Decision', 'Trees'], ['K-Nearest', 'Neighbors'], ['Ensemble', 'Learning'], ['ML in', 'Practice']];
      const at = [0, 1, 1, 2, 2, 2, 2, 2, 3, 3], P = (i) => [140 + (i < 5 ? i : 9 - i) * 226, i < 5 ? 220 : 470];
      const seg = (i) => { const [x, y] = P(i), [u, v] = P(i + 1); return y === v ? `M${x},${y}H${u}` : `M${x},${y}C${x + 200},${y} ${x + 200},${v} ${u},${v}`; };
      for (let g = 0; g < 4; g++) for (let i = 0; i < 9; i++) if (at[i + 1] === g) s.pen(seg(i), g, 'sl');
      names.forEach((t, i) => { const [x, y] = P(i); s.g(`<circle class="s ${['', 'a', 'b', 'c'][at[i]]}" r="30"/><text class="m bold" y="10">${i + 1}</text>${t.map((w, j) => `<text class="sm m" y="${66 + j * 28}">${w}</text>`).join('')}`, { [at[i]]: { x, y } }, { d: 120 * (i % 5) }); });
    },
  });

  S.push({
    part: 'What learning is', icon: Pic.cat, next: 'Today has six topics', lead: 'We start with the first one: what does it mean to learn?',
    id: 'logic-or-experience', title: 'Machine learning: logic or experience?', steps: 4,
    say: ['I adopted a cat from the street. What should it eat, and how much?', 'I can use logic: it is small, so a small meal.', 'Or I can ask friends who have raised cats. They decide from experience.', 'A machine’s experience is called data. Deciding from data is machine learning.'],
    notes: 'About four years ago I found a cat in the street and took her home. It was my first cat, so I had two ways to decide what to feed her. I could use my own logic: she is small, so a small amount. Or I could show her photo to friends who already have cats and use their experience. When a computer decides based on experience, that is machine learning. We call it experience for people and data for machines.',
    draw(s) {
      s.g(Pic.cat, { 0: { x: 640, y: 350, k: 3.4 }, 1: { x: 640, y: 470, k: 2.3 } });
      s.t('?', 790, 270, 'xl', 0, 1);
      s.t('Logic', 240, 190, 'lg m', 1); s.t('small cat, small meal', 240, 480, 'm', 1);
      s.g('<path class="s fb" d="M-34,-8Q0,-44 34,-8Z"/><path class="s fa" d="M-60,-8H60L44,38H-44Z"/>', { 1: { x: 240, y: 360, k: 1.4 } });
      s.pen('M390,340C450,350 480,390 520,430m-4,-20l4,20l-20,-4', 1);
      s.g('<text class="lg m">Experience</text>', { 2: { x: 1040, y: 190 }, 3: { x: 1040, y: 175, k: .72, o: .55 } });
      s.t('Data', 1040, 240, 'lg m ta', 3);
      [[-105, 0], [0, -14], [105, 0]].forEach(([dx, dy], i) => { s.g(Pic.person(i === 1 ? 'a' : ''), { 2: { x: 1040 + dx, y: 345 + dy, k: 1.1 } }, { d: i * 80 }); s.g(Pic.cat, { 2: { x: 1040 + dx, y: 430 + dy, k: .62 } }, { d: 200 + i * 80 }); });
      s.t('friends who have cats', 1040, 505, 'm', 2);
      s.pen('M890,340C830,350 800,390 760,430m4,-20l-4,20l20,-4', 2, 'sa');
    },
  });

  S.push({
    tight: true, id: 'ml-inside-ai', title: 'Machine learning is one part of AI', steps: 4,
    say: ['A working definition of AI: any task where a computer makes a decision.', 'Machine learning: the tasks where it decides from data.', 'If a person wrote the rules, it is AI without machine learning.', 'If the program found its rules in data, it is machine learning.'],
    notes: 'AI is the bigger idea: any task in which a computer takes a decision. This is a broad working definition, and even a simple if statement would fit it. That is fine for today, because what we need is the difference inside it. When the decision is based on data, we call it machine learning. So machine learning is a part of AI.',
    draw(s) {
      s.g('<ellipse class="s" rx="560" ry="250"/>', { 0: { x: 640, y: 360 } });
      s.g('<ellipse class="s a" rx="270" ry="180"/>', { 1: { x: 860, y: 380 } });
      s.t('Artificial Intelligence', 640, 178, 'lg m'); s.t('Machine Learning', 860, 290, 'lg m', 1);
      [['“If it is colder than 18°,', 'turn on the heater.”', 340, 300], ['A chess program that follows', 'rules written by experts', 370, 440]].forEach(([p, q, x, y], i) => s.g(`<text class="m">${p}</text><text class="m" y="34">${q}</text>`, { 2: { x, y } }, { d: i * 250 }));
      [['A spam filter trained', 'on old emails', 860, 360], ['A price estimate learned', 'from past house sales', 860, 455]].forEach(([p, q, x, y], i) => s.g(`<text class="m">${p}</text><text class="m" y="34">${q}</text>`, { 3: { x, y } }, { d: i * 250 }));
    },
  });

  S.push({
    tight: true, id: 'remember-formulate-predict', title: 'How machines learn: the same three steps as people', steps: 6,
    say: ['You spend a week in a new city, and it rains every day.', 'You form a rule: it rains here most days.', 'So you predict rain tomorrow, and take an umbrella.', 'A machine starts the same way. It remembers old emails.', 'It looks for a rule that separates them. That rule is the model.', 'Then it predicts the next email. The difference is scale: it can study a million examples.'],
    notes: 'We are not inventing something new. We teach the machine the way people learn. You remember the week, you form a rule, and you dress for rain tomorrow. A child learning cat and dog does the same: we name every animal we meet, the child picks up what cats have in common, then names a cat never seen before. The machine follows the same three steps, but it can look at a million pictures in a short time.',
    draw(s) {
      const B = [235, 640, 1050], C = [370, 730, 1080], YOU = 285, M = 510;
      ['Remember', 'Formulate', 'Predict'].forEach((t, i) => s.g(`<text class="lg m">${t}</text>`, { [i]: { x: B[i], y: 180 }, 3: { x: C[i], y: 150, k: .9 } }));
      const heads = [...s.svg.querySelectorAll('.lg')];
      s.on((n) => heads.forEach((e, i) => { e.style.opacity = n % 3 === i ? 1 : .5; }));
      s.t('You', 60, 280, 'bold', 3); s.t('use experience', 60, 312, 'sm dim', 3); s.t('A machine', 60, 505, 'bold', 3); s.t('uses data', 60, 537, 'sm dim', 3);
      const env = (w, h) => `M${-w},${-h}H${w}V${h}H${-w}ZM${-w},${-h + 1}L0,${h * .25}L${w},${-h + 1}`;
      const week = (i, col, y, p, k) => ({ x: col - 1.5 * p + (i < 4 ? i : i - 3.5) * p, y: y + (i < 4 ? 0 : p), k });
      for (let i = 0; i < 7; i++) {
        s.g(Pic.cloud, { 0: week(i, B[0], 330, 92, 1.15), 3: week(i, C[0], YOU - 38, 66, .72) }, { d: i * 40 });
        s.g(Pic.cloud, { 0: { ...week(i, B[0], 330, 92, 1.15), o: 0 }, 1: { x: B[1], y: 365, k: 3.4, o: 1 }, 3: { x: C[1], y: YOU - 8, k: 2 } });
      }
      s.g(Pic.cloud, { 0: { x: B[1], y: 365, k: 3.4, o: 0 }, 2: { x: B[2], y: 285, k: 2, o: 1 }, 3: { x: C[2], y: YOU - 56, k: 1.2 } });
      s.g(Pic.umbrella, { 2: { x: B[2], y: 450, k: 2.4 }, 3: { x: C[2], y: YOU + 36, k: 1.2 } });
      const flow = (a, y, n) => s.pen(arrow(C[a] + 135, y, C[a + 1] - 130), n);
      s.pen(arrow(420, 370, 500), 1, '', 3); s.pen(arrow(785, 370, 865), 2, '', 3); flow(0, YOU, 3); flow(1, YOU, 3); flow(0, M, 4); flow(1, M, 5);
      const spot = [[-78, 40], [-42, 50], [28, -48], [66, -58], [84, -28], [-70, 8], [-18, 26], [46, -14], [-34, 0], [2, 54]];
      for (const [col, n] of [[0, 3], [1, 4]]) {
        s.g('<path class="s n sl" d="M-108,-78V74H112"/>', { [n]: { x: C[col], y: M } });
        Emails.EMAILS.forEach((m, i) => { const p = { x: C[col] + spot[i][0], y: M + spot[i][1] }; s.g(`<path class="s ${m.spam ? 'b' : 'sa'}" d="${env(14, 10)}"/>`, col ? { 3: { ...p, x: C[0] + spot[i][0], o: 0 }, 4: { ...p, o: 1 } } : { 3: p }, { d: i * 40 }); });
      }
      s.pen(`M${C[1] - 70},${M - 72}L${C[1] + 70},${M + 66}`, 4);
      s.g(Pic.mail(52, 36, 'b'), { 5: { x: C[2], y: M - 12, k: 1.2 } }); s.t('spam', C[2], M + 72, 'm bold', 5);
    },
  });

  S.push({
    id: 'a-model-is-a-function', title: 'A model is a function', steps: 4,
    say: ['A child sees an animal in the street.', 'The picture goes in, and a word comes out.', 'A different picture gives a different word.', 'Inside is a set of rules that represent the examples seen before. That is a model.'],
    notes: 'We hear the word model all the time. It is simply a function. My nephew has a place in his head where a picture of an animal goes in and a decision comes out: cat or dog. It takes an input and gives an output, in people and in machines. Inside are the rules he picked up: cats meow, they are smaller, the face and the fur look different.',
    draw(s) {
      const box = (x) => `<path class="s" d="M${x},-130H${-x}V130H${x}Z"/>`;
      s.g(box(-150), { 0: { x: 640, y: 350 }, 3: { k: 1.42 } });
      s.t('model', 640, 365, 'lg m', 0, 3);
      s.g(Pic.cat, { 0: { x: 190, y: 350, k: 2.4 }, 2: { o: 0 } }); s.g(Pic.cat, { 0: { x: 190, y: 350, k: 2.4 }, 1: { x: 600, k: .3, o: 0 } });
      s.g('<text class="xl m">cat</text>', { 0: { x: 680, y: 380, k: .3, o: 0 }, 1: { x: 1080, k: 1, o: 1 }, 2: { y: 250, k: .5, o: .5 } });
      s.g(Pic.dog, { 2: { x: 190, y: 350, k: 2.4 } });
      s.g('<text class="xl m">dog</text>', { 1: { x: 680, y: 380, k: .3, o: 0 }, 2: { x: 1080, k: 1, o: 1 } });
      s.pen(arrow(338, 350, 415), 0); s.pen(arrow(880, 350, 960), 1);
      s.t('Does it meow?', 640, 270, 'm', 3); s.t('Is it small?', 640, 330, 'm', 3); s.t('What shape is the face?', 640, 390, 'm', 3); s.t('How does the fur look?', 640, 450, 'm', 3);
      s.t('input', 190, 500, 'm dim'); s.t('output', 1080, 500, 'm dim', 1);
    },
  });
})();
