/* Bob's emails: the plot, the step-by-step animation and the live demo. */
(() => {
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const MAX = 30;

  // Bob's last ten emails, in arrival order: day number, size in KB, spam?
  const EMAILS = [[0, 1, 0], [1, 2, 0], [5, 16, 1], [6, 20, 1], [6, 18, 1], [2, 3, 0], [4, 5, 0], [5, 25, 1], [1, 1, 0], [3, 3, 0]]
    .map(([d, s, spam]) => ({ d, s, spam: !!spam }));

  // c = the size above which a rule says spam, at x = Mon edge, Fri edge, Sat edge, Sun edge.
  // Four numbers describe every rule, so one boundary can morph into the next.
  const RULES = [
    { id: 'weekend', text: 'Sent on the weekend', f: (d) => d >= 5, c: [160, 160, -130, -130] },
    { id: 'size', text: '10 KB or more', f: (d, s) => s >= 10, c: [9.5, 9.5, 9.5, 9.5] },
    { id: 'either', text: 'Over 10 KB, or on the weekend', f: (d, s) => s > 10 || d >= 5, c: [10.5, 10.5, -130, -130] },
    { id: 'split', text: 'Over 15 KB on weekdays, over 5 KB on weekends', f: (d, s) => s > (d >= 5 ? 5 : 15), c: [15.5, 15.5, 5.5, 5.5] },
    { id: 'sum', text: 'Day number + size is 12 or more', f: (d, s) => d + s >= 12, c: [12, 7, 7, 5] },
  ];
  const rule = (id) => RULES.find((r) => r.id === id);
  const EDGE = [-0.5, 4.5, 4.5, 6.5];

  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let uid = 0;

  function createPlot(svg, opt) {
    const o = { w: 800, h: 480, l: 60, r: 40, t: 20, b: 60, dot: 11, dur: 800, bleed: false, ...opt };
    svg.setAttribute('viewBox', `0 0 ${o.w} ${o.h}`);
    const X = (d) => o.l + ((d + 0.5) / 7) * (o.w - o.l - o.r);
    const Y = (s) => o.h - o.b - (s / MAX) * (o.h - o.t - o.b);
    const id = 'clip' + uid++;
    const F = o.flood || 0; // how far colour runs past the slide, so it fills any screen shape
    const box = o.bleed ? { x: -F, y: -F, width: o.w + 2 * F, height: o.h + 2 * F } : { x: X(-0.5), y: Y(MAX), width: X(6.5) - X(-0.5), height: Y(0) - Y(MAX) };
    const defs = el('defs', {}, svg), inner = { x: X(-0.5), y: Y(MAX), width: X(6.5) - X(-0.5), height: Y(0) - Y(MAX) };
    el('rect', box, el('clipPath', { id }, defs));
    el('rect', o.lineInPlot ? inner : box, el('clipPath', { id: id + 'l' }, defs)); // where lines may be drawn

    const fields = el('g', { 'clip-path': `url(#${id})` }, svg);
    const hamField = el('path', { class: 'field ham' }, fields);
    const spamField = el('path', { class: 'field spam' }, fields);
    const grid = el('g', { class: 'grid' }, svg);
    for (let s = 0; s <= MAX; s += o.gridStep || 10) el('line', { x1: X(-0.5), x2: X(6.5), y1: Y(s), y2: Y(s) }, grid);
    if (o.gridCols) for (let d = 0; d <= 7; d++) el('line', { x1: X(d - 0.5), x2: X(d - 0.5), y1: Y(0), y2: Y(MAX) }, grid);

    const axisX = el('g', { class: 'axis' }, svg), axisY = el('g', { class: 'axis' }, svg), upright = el('g', { class: 'axis' }, svg), nums = el('g', { class: 'axis num' }, svg);
    el('line', { class: 'base', x1: X(-0.5), x2: X(6.5), y1: Y(0), y2: Y(0) }, axisX);
    el('line', { class: 'base', x1: X(-0.5), x2: X(-0.5), y1: Y(0), y2: Y(MAX) }, upright); // the axis line when size is the only feature
    DAYS.forEach((t, d) => {
      el('text', { x: X(d), y: Y(0) + 28, 'text-anchor': 'middle' }, axisX).textContent = t;
      el('text', { x: X(d), y: Y(0) + 52, 'text-anchor': 'middle' }, nums).textContent = d;
    });
    for (const s of [0, 10, 20, 30]) el('text', { x: X(-0.5) - 10, y: Y(s) + 6, 'text-anchor': 'end' }, axisY).textContent = s === 30 ? '30 KB' : s;

    if (o.names) {
      el('text', { x: X(-0.5) - 10, y: Y(0) + 28, 'text-anchor': 'end' }, axisX).textContent = o.names[0];
      el('text', { transform: `translate(${X(-0.5) - 66},${(Y(0) + Y(MAX)) / 2}) rotate(-90)`, 'text-anchor': 'middle' }, axisY).textContent = o.names[1];
    }

    const ghosts = el('g', { class: 'ghosts', 'clip-path': `url(#${id}l)` }, svg);
    const line = el('path', { class: 'boundary', 'clip-path': `url(#${id}l)` }, svg);

    const pts = (c) => {
      const p = EDGE.map((d, i) => [X(d), Y(c[i])]);
      if (!o.bleed) return p;
      const on = (a, b, x) => a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); // carry the line to the screen edge
      const e = 20 + F;
      return [[-e, on(p[0], p[1], -e)], ...p, [o.w + e, on(p[2], p[3], o.w + e)]];
    };
    const path = (p) => 'M' + p.map((q) => q.map((n) => n.toFixed(1)).join()).join('L');

    // Emails that share a day sit side by side, with their number on the outer side.
    const place = [[0, 1], [-15, -1], [0, 1], [16, 1], [16, 1], [0, 1], [0, 1], [0, 1], [15, 1], [0, 1]];
    // With only the size, emails too close to sit above each other move to the next column.
    const column = [], room = (o.dot * 2 - 6) / (Y(0) - Y(1));
    EMAILS.map((m, i) => i).sort((a, b) => EMAILS[a].s - EMAILS[b].s).forEach((i, k, all) => { let c = 0; while (all.slice(0, k).some((j) => column[j] === c && EMAILS[i].s - EMAILS[j].s < room)) c++; column[i] = c; });
    const dots = EMAILS.map((m, i) => {
      const g = el('g', { class: 'dot ' + (m.spam ? 'spam' : 'ham') }, svg);
      el('path', { class: 'glyph', d: o.glyph(m.spam, o.dot) }, g);
      const side = el('text', { class: 'side', x: place[i][1] * (o.dot + 7), y: i === 1 ? -8 : 6, 'text-anchor': place[i][1] > 0 ? 'start' : 'end' }, g);
      const under = el('g', { class: 'under' }, g);
      el('text', { y: o.dot + 30, 'text-anchor': 'middle' }, under).textContent = DAYS[m.d];
      el('text', { y: o.dot + 54, 'text-anchor': 'middle' }, under).textContent = m.s + ' KB';
      return { g, side, under };
    });

    const mail = el('g', { class: 'mail' }, svg);
    if (o.halo) el('circle', { class: 'halo', r: 34 }, mail);
    el('rect', { x: -19, y: -13, width: 38, height: 26, rx: o.mailRx ?? 3 }, mail);
    el('path', { d: 'M-19,-11L0,4L19,-11' }, mail);

    // Everything that moves is one flat list of numbers: 10 dots (x, y), mail (x, y, o), curve (4), opacities (9).
    const FREE = 23 + 4;
    let cur = null, raf = 0;
    const draw = (v) => {
      cur = v;
      dots.forEach((d, i) => d.g.setAttribute('transform', `translate(${v[i * 2].toFixed(1)},${v[i * 2 + 1].toFixed(1)})`));
      mail.setAttribute('transform', `translate(${v[20].toFixed(1)},${v[21].toFixed(1)})`);
      mail.style.opacity = v[22];
      const p = pts(v.slice(23, 27)), a = p[0][0], b = p[p.length - 1][0];
      line.setAttribute('d', path(p));
      hamField.setAttribute('d', path([...p, [b, o.h + 40 + F], [a, o.h + 40 + F]]) + 'Z');
      spamField.setAttribute('d', path([...p, [b, -40 - F], [a, -40 - F]]) + 'Z');
      [fields, line, axisX, axisY, nums, grid].forEach((e, i) => { e.style.opacity = v[FREE + i]; });
      dots.forEach((d) => { d.under.style.opacity = v[FREE + 6]; d.side.style.opacity = v[FREE + 7]; });
      upright.style.opacity = v[FREE + 8];
    };
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const go = (to, instant) => {
      cancelAnimationFrame(raf);
      if (!cur || instant || still.matches || document.hidden) return draw(to);
      // A hidden line does not turn: a new one appears in its own place, and an old one fades where it is.
      if (cur[FREE + 1] < .05) cur = [...cur.slice(0, 23), ...to.slice(23, 27), ...cur.slice(27)];
      else if (!to[FREE + 1]) to = [...to.slice(0, 23), ...cur.slice(23, 27), ...to.slice(27)];
      const from = cur, t0 = performance.now(), stag = o.dur * 0.045;
      const tick = (now) => {
        let live = false;
        const v = to.map((b, i) => {
          const t = Math.min(1, Math.max(0, (now - t0 - (i < 20 ? (i >> 1) * stag : 0)) / o.dur));
          if (t < 1) live = true;
          return from[i] + (b - from[i]) * ease(t);
        });
        draw(v);
        if (live) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    return {
      X, Y, svg,
      set({ layout = 'plot', side, curve, mailAt, mailSpam, field = 0, boundary = 0, ax = 1, ay = 1, num = 0 }, instant) {
        const seen = {}, v = [];
        EMAILS.forEach((m, i) => {
          if (layout === 'inbox') v.push(X(-0.5) + ((i + 0.5) / 10) * (X(6.5) - X(-0.5)), Y(16));
          else if (layout === 'day') { const n = (seen[m.d] = (seen[m.d] || 0) + 1); v.push(X(m.d), Y(0) - (n - 0.35) * (o.dot * 2 + 8)); }
          else if (layout === 'size') v.push(X(-0.5) + 50 + column[i] * (o.dot * 2 + 52), Y(m.s));
          else v.push(X(m.d) + place[i][0] * (o.spread || 1), Y(m.s));
          const out = layout === 'size' ? 1 : place[i][1];
          for (const [k, w] of Object.entries({ x: out * (o.dot + 7), y: i === 1 && out < 0 ? -8 : 6, 'text-anchor': out > 0 ? 'start' : 'end' })) dots[i].side.setAttribute(k, w);
          dots[i].side.textContent = side ? side(m) : dots[i].side.textContent;
        });
        const at = mailAt || [6, 34];
        v.push(X(at[0]) - 28, Y(at[1]), mailAt ? 1 : 0, ...(curve || rule('sum').c));
        v.push(field, boundary, ax, ay, num, Math.min(ax, ay), layout === 'inbox' ? 1 : 0, side ? 1 : 0, layout === 'size' ? 1 : 0);
        mail.classList.toggle('spam', !!mailSpam);
        mail.classList.toggle('ham', !mailSpam);
        go(v, instant);
      },
      ghosts(list) { ghosts.replaceChildren(...list.map((c) => el('path', { d: path(pts(c)) }))); },
      // Pointer position to the nearest day and size.
      pick(e) {
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
        const d = Math.round(((p.x + 28 - o.l) / (o.w - o.l - o.r)) * 7 - 0.5), s = Math.round(((o.h - o.b - p.y) / (o.h - o.t - o.b)) * MAX);
        return [Math.max(0, Math.min(6, d)), Math.max(1, Math.min(MAX, s))];
      },
    };
  }

  /* ---- Slide 2: from ten emails to a rule, one clicker press per step ---- */
  const sum = (m) => m.d + m.s;
  const STEPS = [
    { say: 'Bob’s last ten emails. Four of them were spam.', eq: {}, plot: { layout: 'inbox', ax: 0, ay: 0 } },
    { say: 'Sort them by day. The day is our first feature.', eq: { a: 'day' }, plot: { layout: 'day', ay: 0 } },
    { say: 'A rule appears: weekend emails are spam.', eq: { a: 'day', cmp: '≥', val: 'Sat', out: 1 }, plot: { layout: 'day', ay: 0, curve: rule('weekend').c, field: 1, boundary: 1 } },
    { say: 'Forget the day. Sort them by size in KB, our second feature.', eq: { b: 'size' }, plot: { layout: 'size', ax: 0, side: (m) => m.s, curve: rule('weekend').c } },
    { say: 'A different rule fits just as well: 10 KB or more is spam.', eq: { b: 'size', cmp: '≥', val: '10', out: 1 }, plot: { layout: 'size', ax: 0, side: (m) => m.s, curve: rule('size').c, field: 1, boundary: 1 } },
    { say: 'Now use both features. Each email also moves to its day.', eq: { a: 'day', plus: 'and', b: 'size' }, plot: { side: (m) => m.s, curve: rule('size').c } },
    { say: 'Number the days 0 to 6, and add the size.', eq: { a: 'day', plus: '+', b: 'size' }, plot: { side: (m) => `${m.d}+${m.s}`, curve: rule('size').c, num: 1 } },
    { say: 'Ham scores 9 or less, spam 21 or more. A cut at 12 tilts the line.', eq: { a: 'day', plus: '+', b: 'size', cmp: '≥', val: '12', out: 1 }, plot: { side: sum, curve: rule('sum').c, field: 1, boundary: 1, num: 1 } },
    { say: 'A new email: Sunday, 19 KB. It scores 25, so we predict spam.', eq: { a: '6', plus: '+', b: '19', cmp: '≥', val: '12', out: 1 }, plot: { side: sum, curve: rule('sum').c, field: 1, boundary: 1, num: 1, mailAt: [6, 19], mailSpam: true } },
  ];

  function animation(section, opt) {
    const plot = createPlot(section.querySelector('svg.plot'), opt);
    const say = section.querySelector('[data-say]'), eq = section.querySelector('[data-eq]');
    eq.innerHTML = '<span data-k="a" class="tok"></span><span data-k="plus" class="tok op">+</span><span data-k="b" class="tok"></span><span data-k="cmp" class="tok op"></span><span data-k="val" class="tok"></span><span data-k="out" class="tok out">→ spam</span>';
    return (n, instant) => {
      const s = STEPS[Math.min(n, STEPS.length - 1)];
      say.textContent = s.say;
      eq.querySelectorAll('.tok').forEach((t) => {
        const v = s.eq[t.dataset.k];
        t.classList.toggle('on', !!v);
        if (typeof v === 'string') t.textContent = v;
      });
      plot.set(s.plot, instant);
    };
  }

  /* ---- Slide 3: the live demo ---- */
  const PRESETS = [[6, 19], [6, 3], [2, 12]];

  function demo(section, opt) {
    const svg = section.querySelector('svg.plot'), plot = createPlot(svg, opt);
    const list = section.querySelector('[data-rules]'), now = section.querySelector('[data-now]'), tally = section.querySelector('[data-tally]');
    let at = PRESETS[0], sel = 'sum';
    list.innerHTML = RULES.map((r) => `<li><button type="button" data-id="${r.id}"><span class="t">${r.text}</span><span class="v"></span></button></li>`).join('');
    const buttons = [...list.querySelectorAll('button')];

    const show = (instant) => {
      const [d, s] = at, votes = RULES.map((r) => r.f(d, s)), n = votes.filter(Boolean).length;
      buttons.forEach((b, i) => {
        b.setAttribute('aria-pressed', b.dataset.id === sel);
        const v = b.querySelector('.v');
        v.textContent = votes[i] ? 'spam' : 'ham';
        v.className = 'v ' + (votes[i] ? 'spam' : 'ham');
      });
      now.textContent = `${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][d]}, ${s} KB`;
      tally.textContent = n === 5 ? 'All five say spam' : n === 0 ? 'All five say ham' : `${n} say spam, ${5 - n} say ham`;
      tally.classList.toggle('split', n > 0 && n < 5);
      plot.set({ curve: rule(sel).c, field: 1, boundary: 1, mailAt: at, mailSpam: rule(sel).f(d, s) }, instant);
      plot.ghosts(RULES.filter((r) => r.id !== sel).map((r) => r.c));
    };

    let drag = false;
    svg.addEventListener('pointerdown', (e) => { drag = true; svg.setPointerCapture(e.pointerId); e.preventDefault(); at = plot.pick(e); show(true); });
    svg.addEventListener('pointermove', (e) => { if (drag) { at = plot.pick(e); show(true); } });
    for (const t of ['pointerup', 'pointercancel']) svg.addEventListener(t, () => { drag = false; });
    svg.tabIndex = 0;
    svg.addEventListener('keydown', (e) => {
      const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!m) return;
      e.preventDefault(); e.stopPropagation();
      at = [Math.max(0, Math.min(6, at[0] + m[0])), Math.max(1, Math.min(MAX, at[1] + m[1]))];
      show(true);
    });
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      sel = b.dataset.id; show();
      if (e.detail) b.blur(); // after a mouse click, give the keyboard back to the clicker
    });
    list.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') e.stopPropagation(); });

    return (n, instant) => { at = PRESETS[Math.min(n, PRESETS.length - 1)]; show(instant); };
  }

  window.Emails = { RULES, EMAILS, animation, demo, steps: STEPS.length, presets: PRESETS.length };
})();
