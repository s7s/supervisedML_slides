/* Builds a reveal.js deck from a list of scenes.

   A scene is { id, title, steps, say, notes, draw(s) }.
   - id     the slide's link: decks/01-introduction/#/<id>
   - steps  how many moments it has. Each clicker press plays the next one.
   - part   starts a new group in the slide menu
   - at     [branch, leaf] inside its topic, for the map (see map.js, also for lead, icon, next, intro)
   - thumb  the moment shown in the slide menu, when the last one is not the best
   - tight  true when larger phone labels would collide, so they grow less
   - film   { id, title, ratio } plays a YouTube video as the last moment
   - say    one caption per moment (a missing entry keeps the previous caption)
   - draw   adds pictures with s.g(), s.t() and s.pen(). Each picture lists where it is
            at each step, so going forward, going back and opening a link all give the same frame.
   A link with data-site in a scene opens its website inside the slide. For a website that forbids this,
   data-window opens it in a window over the slide. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* A YouTube video that fills the frame at one step. It is loaded only then, and removed afterwards so the sound stops.
     YouTube refuses to play in a page opened as a file, so there (or offline) the link shows instead. */
  function film({ id, title, ratio = 16 / 9 }, at, section) {
    const box = Object.assign(document.createElement('div'), { className: 'film', innerHTML: `<a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Watch it on YouTube</a>` });
    box.style.setProperty('--ratio', ratio);
    section.append(box);
    let frame = null;
    const stop = () => { clearInterval(watch); frame?.remove(); frame = null; };
    // Some hosts block other sites inside the page.
    document.addEventListener('securitypolicyviolation', (e) => { if (frame && e.blockedURI.startsWith(new URL(frame.src).origin)) stop(); });
    // After a mouse click inside the video, give the keyboard back to the clicker. Tab can still enter the video.
    let tabbed = false, watch = 0;
    addEventListener('keydown', (e) => { tabbed = e.key === 'Tab'; }, true);
    const free = () => { if (!tabbed && document.activeElement === frame) { frame.blur(); window.focus(); } };
    const load = () => {
      frame = Object.assign(document.createElement('iframe'), { title, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin' });
      frame.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&autoplay=${navigator.userActivation?.hasBeenActive ? 1 : 0}`;
      box.append(frame);
      watch = setInterval(free, 400);
    };
    return {
      stop,
      show(n) {
        section.classList.toggle('filming', n === at);
        if (n !== at) return stop();
        if (frame || !(location.protocol.startsWith('http')) || !navigator.onLine || /[?&]receiver/.test(location.search)) return;
        load();
      },
    };
  }

  /* Opens the website of a data-site link inside the slide. The button or any step closes it. */
  let site = null;
  function openSite(link, section) {
    site?.close();
    const box = Object.assign(document.createElement('div'), { className: 'film site', innerHTML: '<p>This website cannot open here. Check the internet connection.</p><button type="button">Back to the slide</button>' });
    const frame = Object.assign(document.createElement('iframe'), { title: link.textContent, src: link.href });
    // It works as usual but cannot open windows or replace the lecture.
    frame.sandbox = 'allow-scripts allow-same-origin allow-forms';
    // Some hosts, such as the preview on claude.ai, block other websites inside the page.
    const blocked = (e) => { if (e.blockedURI.startsWith(new URL(link.href).origin)) { frame.remove(); box.firstChild.textContent = 'This copy of the course cannot show other websites.'; } };
    // The website keeps the keyboard, for its own menus, until the mouse leaves it.
    const free = () => { if (document.activeElement === frame) { frame.blur(); window.focus(); } };
    document.addEventListener('securitypolicyviolation', blocked); addEventListener('pointermove', free);
    site = { close() { document.removeEventListener('securitypolicyviolation', blocked); removeEventListener('pointermove', free); box.remove(); section.classList.remove('filming', 'browsing'); site = null; } };
    box.lastChild.addEventListener('click', () => { site?.close(); link.focus({ preventScroll: true }); link.blur(); });
    if (navigator.onLine) box.append(frame);
    section.append(box); section.classList.add('filming', 'browsing');
  }

  /* A window over the picture area, for websites that forbid being shown inside a page. Any step closes it.
     On a phone, or when the browser refuses, the link opens a new tab as usual. */
  let over = null;
  function openWindow(e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || matchMedia('(pointer: coarse)').matches) return;
    const r = document.querySelector('.slides').getBoundingClientRect(), edge = Math.max(0, (outerWidth - innerWidth) / 2);
    const [w, h] = [r.width * .92, r.height * .8].map(Math.round);
    const left = Math.round(screenX + edge + r.left + r.width * .04), top = Math.round(screenY + Math.max(0, outerHeight - innerHeight - edge) + r.top + r.height * .12);
    over?.close();
    over = window.open('', '_blank', `popup,width=${w},height=${h},left=${left},top=${top}`);
    if (!over) return;
    e.preventDefault(); over.location.href = e.currentTarget.href;
  }

  /* On a phone held upright, a lecture that the browser cannot turn is drawn sideways: its top is at the right edge of the screen.
     These give the size of the lecture, and where a finger is, as the reader of the lecture sees them. */
  let turned = false;
  const size = () => (turned ? [innerHeight, innerWidth] : [innerWidth, innerHeight]);
  const place = (e) => (turned ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]);
  /* Where a finger or the mouse is inside a picture, in the picture's own units. */
  function pointIn(svg, e) {
    if (turned) {
      // Safari's getScreenCTM leaves out the turn, so measure from the picture's box on the screen.
      const b = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, k = Math.min(b.height / v.width, b.width / v.height);
      return [v.x + v.width / 2 + (e.clientY - b.top - b.height / 2) / k, v.y + v.height / 2 - (e.clientX - b.left - b.width / 2) / k];
    }
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [p.x, p.y];
  }

  function scene(def) {
    const section = document.createElement('section');
    section.id = def.id;
    if (def.tight || def.map) section.className = def.map ? 'route' : 'tight';
    const title = document.createElement(def.big ? 'h1' : 'h2');
    title.textContent = def.title;
    const svg = document.createElementNS(NS, 'svg');
    for (const [k, v] of Object.entries({ width: 1280, height: 720, viewBox: '0 0 1280 720', 'aria-hidden': 'true' })) svg.setAttribute(k, v);
    const say = Object.assign(document.createElement('p'), { className: 'say' });
    say.setAttribute('aria-live', 'polite');
    const notes = Object.assign(document.createElement('aside'), { className: 'notes', textContent: def.notes });
    section.append(title, svg, say, notes);

    const acts = [], pens = [], fns = [];
    let raf = 0, loop = 0, tick = null, arrive = null;
    const s = {
      svg, section, step: 0, say,
      /* A picture. keys = { step: { x, y, k: scale, r: rotation, o: opacity } }. Values carry on until changed. */
      g(markup, keys = { 0: {} }, { c = '', d = 0, into = svg } = {}) {
        const e = document.createElementNS(NS, 'g');
        e.setAttribute('class', 'act ' + c);
        e.innerHTML = markup;
        into.append(e);
        acts.push({ e, d, keys: Object.entries(keys).map(([k, v]) => [+k, v]).sort((p, q) => p[0] - q[0]) });
        return e;
      },
      /* Text shown from one step until another. */
      t: (str, x, y, c = '', from = 0, to = 99) => s.g(`<text class="${c}">${str}</text>`, { [from]: { x, y }, [to]: { o: 0 } }),
      /* A line that draws itself at a step. An arrow is a path with a second part, its head: each part waits for
         the one before it, so the head comes after the line. Returns the first part; the others copy its width. */
      pen(d, from = 0, c = '', to = 99) {
        let end = null;
        const parts = d.split(/(?=[Mm])/).map((v) => {
          const e = document.createElementNS(NS, 'path');
          e.setAttribute('d', end && v[0] === 'm' ? `M${end.x},${end.y}${v}` : v); e.setAttribute('pathLength', 1); e.setAttribute('class', 'pen ' + c);
          svg.append(e);
          if (d.lastIndexOf('m') > 0) end = e.getPointAtLength(e.getTotalLength());
          return e;
        });
        pens.push({ parts, from, to });
        return parts[0];
      },
      html(markup) { const t = document.createElement('div'); t.innerHTML = markup; const e = t.firstElementChild; section.append(e); return e; },
      on(fn) { fns.push(fn); },
      /* Runs fn(0..1) over ms. */
      tween(ms, fn, instant) {
        cancelAnimationFrame(raf);
        if (instant || still.matches || document.hidden) return fn(1);
        const t0 = performance.now();
        const go = (now) => { const t = Math.min(1, Math.max(0, (now - t0) / ms)); fn(t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2); if (t < 1) raf = requestAnimationFrame(go); };
        raf = requestAnimationFrame(go);
      },
      /* Runs fn(seconds) while the slide is on screen. */
      loop(fn) { tick = fn; },
      /* Runs fn when the slide opens. */
      arrive(fn) { arrive = fn; },
      point: (e) => pointIn(svg, e),
      drag(e, move) {
        let on = false;
        e.classList.add('grab'); e.dataset.preventSwipe = '';
        e.addEventListener('pointerdown', (v) => { on = true; e.setPointerCapture(v.pointerId); v.preventDefault(); move(...s.point(v)); });
        e.addEventListener('pointermove', (v) => { if (on) move(...s.point(v)); });
        for (const t of ['pointerup', 'pointercancel']) e.addEventListener(t, () => { on = false; });
      },
    };
    def.draw(s);
    for (const e of section.querySelectorAll('input')) e.dataset.preventSwipe = '';
    for (const a of section.querySelectorAll('a[data-site]')) a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); openSite(a, section); });
    for (const a of section.querySelectorAll('a[data-window]')) a.addEventListener('click', openWindow);
    const count = def.steps || 1, video = def.film && film(def.film, count - 1, section);
    for (let i = 1; i < count; i++) section.append(Object.assign(document.createElement('i'), { className: 'fragment', hidden: true }));

    return {
      section,
      show(n, instant) {
        s.step = n;
        section.classList.toggle('snap', !!instant);
        const text = (def.say || []).slice(0, n + 1).filter((v) => v !== undefined).pop();
        if (text !== undefined) say.textContent = text;
        for (const { e, keys, d } of acts) {
          let p = { x: 0, y: 0, k: 1, r: 0, o: 1, ...keys[0][1] };
          if (keys[0][0] > n) p = { ...p, o: 0, k: p.k * .85 };
          else for (const [at, v] of keys) if (at <= n) p = { ...p, ...v };
          e.style.transitionDelay = d + 'ms';
          e.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.r}deg) scale(${p.k})`;
          e.style.opacity = p.o;
          e.style.pointerEvents = p.o ? '' : 'none';
        }
        for (const { parts, from, to } of pens) {
          const on = n >= from && n < to, line = .65 / (parts.length - 1);
          parts.forEach((e, i) => {
            if (i) e.style.strokeWidth = parts[0].style.strokeWidth;
            if (parts.length > 1) { e.style.transitionDelay = on ? `${line * i}s` : ''; e.style.transitionDuration = on ? `${i < parts.length - 1 ? line : .25}s, .1s` : ''; }
            e.classList.toggle('on', on);
          });
        }        for (const f of fns) f(n, instant);
        video?.show(n);
        if (instant) { section.getBoundingClientRect(); section.classList.remove('snap'); }
      },
      enter() {
        arrive?.();
        if (!tick) return;
        const t0 = performance.now();
        const go = (now) => { tick(Math.max(0, now - t0) / 1000); if (!still.matches) loop = requestAnimationFrame(go); };
        cancelAnimationFrame(loop); loop = requestAnimationFrame(go);
      },
      leave() { video?.stop(); cancelAnimationFrame(loop); cancelAnimationFrame(raf); },
    };
  }

  /* Small pictures of the slides for the menu, drawn from the scenes themselves the first time they come into view.
     Each has its own shadow root, so the phone layout and the ids in the deck do not touch it. */
  function thumbnails(scenes, box) {
    const css = [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => `<link rel="stylesheet" href="${l.href}">`).join('');
    const draw = (e) => {
      const d = scenes[e.dataset.thumb], last = d.film ? d.steps - 1 : d.steps || 1, m = scene({ ...d, film: null, steps: last });
      m.section.removeAttribute('id'); m.section.classList.add('present');
      const root = e.attachShadow({ mode: 'open' });
      root.innerHTML = `${css}<div class="reveal" style="width:1280px;height:720px;visibility:hidden;transform-origin:0 0;transform:scale(${e.clientWidth / 1280})"><div class="slides"></div></div>`;
      const frame = root.lastElementChild; frame.firstElementChild.append(m.section);
      m.show(d.thumb ?? last - 1, true);
      Promise.all([...root.querySelectorAll('link')].map((l) => new Promise((ok) => { l.onload = l.onerror = ok; }))).then(() => { frame.style.visibility = ''; });
    };
    const seen = new IntersectionObserver((all) => { for (const { target, isIntersecting } of all) if (isIntersecting) { seen.unobserve(target); draw(target); } }, { root: box, rootMargin: '400px' });
    for (const e of box.querySelectorAll('[data-thumb]')) seen.observe(e);
  }

  /* The hidden list of slides. Opens with the corner button or M, closes with Esc or a click outside. */
  function slideMenu(scenes, flip) {
    const box = document.createElement('dialog'), open = document.createElement('button'), home = document.createElement('a');
    box.className = 'menu'; box.setAttribute('aria-label', 'Slides');
    box.innerHTML = `<p class="top"><a href="../../index.html">Main page</a><button type="button" data-flip>Light or dark</button><button type="button" data-close>Close</button></p><ol>${scenes.map((d, i) => `${d.part ? `<li class="part">${d.part}</li>` : ''}<li><a href="#/${d.id}" data-i="${i}"><span data-thumb="${i}" aria-hidden="true" inert></span><b><span>${i + 1}</span> ${d.menu || d.title}</b></a></li>`).join('')}</ol>`;
    Object.assign(open, { className: 'open', type: 'button' }); open.setAttribute('aria-label', 'Show all slides');
    // A house beside the menu button: the way back to the main page.
    Object.assign(home, { className: 'home', href: '../../index.html', title: 'Main page', innerHTML: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3,11.5L12,4L21,11.5M5.500,10V20H18.500V10M10,20V14H14V20"/></svg>' });
    home.setAttribute('aria-label', 'Main page');
    document.body.append(home, open, box);
    if (course) for (const a of [home, box.querySelector('.top a')]) a.addEventListener('click', (e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); course.home(); } });
    let drawn = false;
    const links = [...box.querySelectorAll('[data-i]')];
    for (const type of Stage.events) document.addEventListener(type, () => {
      if (!box.open || !Stage.full()) return;
      const top = box.scrollTop, had = document.activeElement;
      box.close();
      // Full screen started while the menu was opening, which puts the page above it. Bring the menu back on top.
      box.showModal(); box.scrollTop = top; setTimeout(() => had?.focus({ preventScroll: true }), 50);
    });
    const show = () => {
      const now = Reveal.getIndices().h;
      links.forEach((a, i) => (i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      box.showModal(); if (!drawn) { drawn = true; thumbnails(scenes, box); }
      links[now].focus({ preventScroll: true }); links[now].scrollIntoView({ block: 'center' });
    };
    open.addEventListener('click', show);
    box.addEventListener('close', () => document.activeElement?.blur());
    box.addEventListener('click', (e) => {
      const a = e.target.closest('[data-i]');
      if (e.target === box || e.target.closest('[data-close]')) box.close();
      else if (e.target.closest('[data-flip]')) flip();
      else if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); box.close(); Reveal.slide(+a.dataset.i, 0, -1); }
    });
    return {
      /* Returns true when the menu used the key. */
      keys(e) {
        const plain = !e.ctrlKey && !e.metaKey && !e.altKey, key = e.key.toLowerCase(), m = plain && key === 'm';
        if (!box.open) { if (m) { e.preventDefault(); show(); } return m; }
        if (e.key === 'PageDown' || e.key === 'PageUp') { box.close(); return false; }
        e.stopImmediatePropagation();
        if (m) box.close();
        else if (plain && key === 't') flip();
        else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
          e.preventDefault();
          const i = links.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: links.length - 1 }[e.key];
          links[Math.max(0, Math.min(links.length - 1, to))].focus();
        }
        return true;
      },
    };
  }

  /* The corner buttons stay hidden in full screen. They show while the mouse moves, and on a touch screen after a swipe up or down, a pinch in or a tap in their corner. */
  let hide = 0;
  const wake = (ms) => { const list = document.documentElement.classList; list.add('awake'); clearTimeout(hide); hide = setTimeout(() => list.remove('awake'), ms); };

  /* On a touch screen, a tap moves on and a tap on the left quarter goes back. reveal.js handles swipes. */
  function touch() {
    let finger = false, from = [0, 0];
    if (matchMedia('(pointer: coarse)').matches) {
      const tip = Object.assign(document.createElement('p'), { className: 'tip', textContent: 'Tap or swipe to move. Swipe up or pinch in for the menu.' });
      document.body.append(tip); setTimeout(() => tip.remove(), 4000); wake(4000);
      // In a turned lecture a swipe runs down the screen, which must not pull the page to reload it.
      addEventListener('touchmove', (e) => { if (turned && down && !two && e.cancelable) e.preventDefault(); }, { capture: true, passive: false });
      // Pinch in: two fingers come closer. Not while the page is zoomed, because then it means zooming back out.
      const gap = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      let two = false, wide = 0, down = null;
      const moved = (t) => { const [x, y] = place(t); return [x - down[0], y - down[1]]; };
      const upright = (t) => { if (!down) return false; const [x, y] = moved(t); return Math.abs(y) > Math.abs(x); };
      addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && !e.isPrimary) two = true; }, true);
      addEventListener('touchstart', (e) => { two = e.touches.length > 1; down = !two && !e.target.closest?.('.menu, [data-prevent-swipe]') ? place(e.touches[0]) : null; wide = e.touches.length === 2 && !document.querySelector('.menu[open]') && (window.visualViewport?.scale ?? 1) < 1.05 ? gap(e) : 0; }, { capture: true, passive: true });
      addEventListener('touchmove', (e) => { if (wide && e.touches.length === 2 && gap(e) < wide - 30) { wide = 0; wake(4000); } }, { capture: true, passive: true });
      for (const type of ['touchend', 'touchcancel']) addEventListener(type, (e) => { const t = e.changedTouches[0]; if (type === 'touchend' && down) { const [x, y] = moved(t); if (upright(t)) { if (Math.abs(y) > 40) wake(4000); } else if (turned && !two && Math.abs(x) > 40) x < 0 ? Reveal.next() : Reveal.prev(); } down = null; if (!e.touches.length) two = false; }, { capture: true, passive: true });
      // For reveal.js, two fingers or a swipe up or down must not move the slide. It does not know about a turned lecture, so there the swipe is read above.
      for (const type of ['pointermove', 'touchmove']) addEventListener(type, (e) => { if (two || (turned && down) || (e.pointerType !== 'mouse' && upright(e.touches?.[0] || e))) e.stopPropagation(); }, { capture: true, passive: true });
    }
    addEventListener('pointerdown', (e) => { finger = e.pointerType === 'touch'; from = [e.clientX, e.clientY]; }, true);
    // After a tap, browsers keep :hover on the button, and send one mouse event from where the cursor already was.
    // So hover styles (.mouse in deck.css) are only for a mouse that really moves.
    let spot = null;
    for (const t of ['pointerdown', 'pointermove']) addEventListener(t, (e) => {
      const list = document.documentElement.classList;
      if (e.pointerType !== 'mouse') return list.remove('mouse');
      if (spot && (spot[0] !== e.clientX || spot[1] !== e.clientY)) { list.add('mouse'); wake(1800); }
      spot = [e.clientX, e.clientY];
    }, true);
    document.querySelector('.reveal').addEventListener('click', (e) => {
      if (!finger || e.target.closest('a, button, input, label, [data-prevent-swipe]') || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 12) return;
      const [x, y] = place(e), [w, h] = size();
      if (x > w - 70 && y > h - 120 && !document.documentElement.classList.contains('awake')) return wake(4000);
      x < w / 4 ? Reveal.prev() : Reveal.next();
    });
  }

  /* The deck fills the screen. Browsers allow this only after a press, click, tap or swipe.
     The main page opens a deck in a frame that already fills the screen (window.Course in index.html), because opening a new page ends full screen.
     Esc or F leaves full screen, and the next move brings it back. What each browser allows is in screen.js. */
  const course = (() => { try { return (parent !== window && parent.Course) || null; } catch { return null; } })();
  function fullScreen() {
    const root = document.documentElement;
    if (/[?&]receiver/.test(location.search)) return;
    const full = () => (course ? course.full() : Stage.full());
    // Out of full screen, a touch screen keeps the corner buttons visible (.windowed in deck.css).
    const page = course ? parent.document : document, look = () => root.classList.toggle('windowed', !full() && !Stage.app());
    const follow = (how) => { for (const type of Stage.events) page[how](type, look); };
    look(); follow('addEventListener'); addEventListener('pagehide', () => follow('removeEventListener')); addEventListener('pageshow', () => { look(); follow('addEventListener'); });
    if (!Stage.can) return;
    const go = () => { if (!full()) (course ? course.fill() : Stage.enter(root)).catch(() => {}); };
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key) || ['Escape', 'Shift', 'Control', 'Alt', 'Meta', 'Tab', 'PrintScreen', 's', 'S'].includes(e.key)) return;
      if (e.key.toLowerCase() !== 'f') return go();
      e.stopImmediatePropagation(); // reveal.js would also answer F
      if (full()) course ? course.leave() : Stage.leave(); else go();
    }, true);
    addEventListener('click', (e) => { if (!e.target.closest?.('a:not([data-i], [data-site])')) go(); }, true);
    // A swipe is not a click, so it needs its own check.
    let from = null;
    addEventListener('touchstart', (e) => { from = e.touches.length === 1 && !e.target.closest?.('.menu, [data-prevent-swipe]') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { capture: true, passive: true });
    addEventListener('touchend', (e) => { const t = e.changedTouches[0]; if (from && Math.hypot(t.clientX - from[0], t.clientY - from[1]) > 12) go(); from = null; }, { capture: true, passive: true });
  }
  function start(scenes) {
    window.Maps?.add(scenes);
    if (window.Bookends) {
      const { part } = scenes[0];
      delete scenes[0].part; // the first group of the slide menu starts with the intro
      scenes.unshift({ ...Bookends.open(), part }); scenes.push(Bookends.end());
    }
    const root = document.documentElement, slides = document.querySelector('.slides');
    const made = new Map(scenes.map((d) => { const m = scene(d); slides.append(m.section); return [m.section, m]; }));
    const theme = (t) => { root.dataset.mode = t; try { localStorage.setItem('ml-mode', t); } catch {} };
    const flip = () => theme(root.dataset.mode === 'dark' ? 'light' : 'dark');

    fullScreen();
    // Clicker keys always move the deck, even right after someone used a demo.
    addEventListener('keydown', (e) => {
      if (menu.keys(e)) return;
      // Esc is only for leaving full screen. Without this, reveal.js would show its overview of all slides.
      if (e.key === 'Escape' && !document.querySelector('.r-overlay')) return e.stopImmediatePropagation();
      if (e.key === 'PageDown' || e.key === 'PageUp') { e.preventDefault(); e.stopImmediatePropagation(); e.key === 'PageDown' ? Reveal.next() : Reveal.prev(); }
      else if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey && !e.altKey) flip();
      else if ((e.key === ' ' || e.key === 'Enter') && e.target.closest?.('button, a')) e.stopPropagation();
    }, true);
    // After a mouse click, give the keyboard back to the clicker.
    document.addEventListener('click', (e) => { if (e.detail) e.target.closest('button')?.blur(); });
    document.querySelector('.theme').addEventListener('click', flip);
    const menu = slideMenu(scenes, flip);
    touch();

    // A narrow window gets a tall frame: title, picture and caption under each other. A phone held upright gets the normal frame, turned.
    const frame = () => {
      turned = Stage.turned();
      const [w, h] = size(), tall = w / h < .8;
      const height = Math.max(1080, Math.round(640 * h / w));
      root.classList.toggle('turned', turned); root.style.setProperty('--w', w + 'px'); root.style.setProperty('--h', h + 'px');
      root.classList.toggle('tall', tall); root.style.setProperty('--spare', height - 1080 + 'px');
      return tall ? { width: 640, height } : { width: 1280, height: 720 };
    };
    let shape = frame();
    const fit = () => { const f = frame(); if (f.width !== shape.width || f.height !== shape.height) Reveal.configure(shape = f); else Reveal.layout(); };
    addEventListener('resize', fit); screen.orientation?.addEventListener?.('change', fit); addEventListener('orientationchange', fit);

    let now = null;
    const sync = (instant) => {
      const m = made.get(Reveal.getCurrentSlide());
      if (!m) return;
      site?.close(); over?.close(); over = null;
      m.show(m.section.querySelectorAll('.fragment.visible').length, instant);
      if (m !== now) { now?.leave(); now = m; m.enter(); }
    };
    for (const m of made.values()) m.show(0, true);
    Reveal.on('ready', () => sync(true));
    Reveal.on('slidechanged', () => sync(true));
    Reveal.on('fragmentshown', () => sync());
    Reveal.on('fragmenthidden', () => sync());
    Reveal.initialize({ ...shape, scrollActivationWidth: null, margin: 0, center: false, hash: true, controls: false, progress: false, transition: 'fade', transitionSpeed: 'fast', plugins: [RevealNotes] });
  }

  // Repeatable randomness, so every viewing shows the same data.
  const random = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

  window.Deck = { start, random, normal, pointIn };
})();
