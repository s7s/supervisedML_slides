/* Shows students where they are in the lecture. Deck.start calls Maps.add(scenes), which reads the scenes and adds
   - a map before each topic (a scene with `part`)
   - a tree before each branch of a topic whose scenes have `at: [branch, leaf]`, except the first branch

   A scene that starts a topic or a branch can also have
   - lead   the caption of its map: what we finished, and what comes next
   - icon   its picture on the map
   - next   the title of its map, when "Next: <name>" does not read well
   `intro: true` on the first scene of a part keeps that part out of the map. */
window.Maps = (() => {
  const slug = (t) => t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const fit = (t, n) => t.split(' ').reduce((l, w) => { const last = l[l.length - 1]; if (last && (last + ' ' + w).length <= n) l[l.length - 1] = last + ' ' + w; else l.push(w); return l; }, []);
  // Short lines of even length: the narrowest width that needs no extra line.
  const wrap = (t) => { let n = 13; while (n > 4 && fit(t, n - 1).length === fit(t, 13).length) n--; return fit(t, n); };
  const both = (t, split) => `<g class="m">${(split ? wrap(t) : [t]).map((l, i) => `<text class="m" y="${i * 34}">${l}</text>`).join('')}</g><text class="long">${t}</text>`;
  const tick = '<path class="s n" style="stroke:var(--ground);stroke-width:4" d="M-7,0L-2,6L8,-6"/>';
  const next = (p) => p.next || 'Next: ' + (/^([A-Z][A-Z-]|Gini)/.test(p.name) ? p.name : p.name[0].toLowerCase() + p.name.slice(1));
  const NOTE = 'Stop here for a moment. Say in one sentence what we finished, then what comes next, and ask if anything is still unclear.';
  const at = (e, x, y, k = 1) => { e.style.transform = `translate(${x}px,${y}px) scale(${k})`; };

  /* Draws place `to`. When the slide opens, it starts one place earlier and moves, so students see the step we take.
     On a phone held upright the places go down the screen. The pictures in the slide menu are always wide. */
  function travel(s, put, all, to) {
    const show = (i, instant) => {
      const tall = document.documentElement.classList.contains('tall') && s.section.getRootNode() === document;
      s.svg.setAttribute('viewBox', tall ? '0 0 640 700' : '0 0 1280 720');
      if (instant) for (const e of all) e.style.transition = 'none';
      for (const e of s.svg.querySelectorAll('.long')) { e.style.display = tall ? '' : 'none'; e.previousElementSibling.style.display = tall ? 'none' : ''; }
      put(i, tall);
      if (instant) { s.svg.getBoundingClientRect(); for (const e of all) e.style.transition = ''; }
    };
    let timer = 0;
    s.on(() => { clearTimeout(timer); show(to, true); });
    s.arrive(() => { if (!to || matchMedia('(prefers-reduced-motion: reduce)').matches) return; show(to - 1, true); timer = setTimeout(() => show(to), 500); });
    addEventListener('resize', () => setTimeout(() => show(to, true)));
  }

  const map = (topics, k) => ({
    map: true, id: 'map-' + slug(topics[k].name), steps: 1, menu: 'Map: ' + topics[k].name, title: next(topics[k]), say: [topics[k].lead || ''], notes: NOTE,
    draw(s) {
      const N = topics.length, gap = Math.min(230, 1010 / (N - 1)), drop = Math.min(120, 600 / (N - 1));
      const line = s.g('<rect style="fill:var(--line)" y="-3" width="1000" height="6"/>'), road = s.g('<rect style="fill:var(--a)" y="-4.500" width="1000" height="9"/>');
      const stops = topics.map((t, i) => ({ dot: s.g(`<circle r="17"/>${tick}`), icon: s.g(t.icon || `<text class="xl m" y="30">${i + 1}</text>`), name: s.g(both(t.name, true)) }));
      const ring = s.g('<circle class="s n sb" style="stroke-width:6" r="31"/>');
      travel(s, (now, tall) => {
        const X = (i) => (tall ? 60 : 640 + (i - (N - 1) / 2) * gap), Y = (i) => (tall ? 50 + i * drop : 385), long = (n) => n * (tall ? drop : gap) / 1000, turn = tall ? ' rotate(90deg)' : '';
        line.style.transform = `translate(${X(0)}px,${Y(0)}px)${turn} scale(${long(N - 1)},1)`;
        road.style.transform = `translate(${X(0)}px,${Y(0)}px)${turn} scale(${long(now)},1)`;
        at(ring, X(now), Y(now));
        stops.forEach(({ dot, icon, name }, i) => {
          const here = i === now;
          at(dot, X(i), Y(i)); dot.firstElementChild.setAttribute('class', i < now ? 'solid-a' : here ? 'solid-b' : 's sl'); dot.lastElementChild.style.opacity = i < now ? 1 : 0;
          if (tall) { at(icon, 150, Y(i), here ? 1.15 : .85); at(name, 212, Y(i) + 12); } else { at(icon, X(i), here ? 250 : 285, here ? 1.75 : .95); at(name, X(i), 455); }
          icon.style.opacity = i > now ? .45 : 1; name.style.fontWeight = here ? 700 : 500; name.style.fill = here ? 'var(--ink)' : 'var(--dim)';
        });
      }, [line, road, ring, ...stops.flatMap((p) => [p.dot, p.icon, p.name])], k);
    },
  });

  const tree = (root, branches, k) => ({
    map: true, id: 'map-' + slug(branches[k].name), steps: 1, menu: 'Map: ' + branches[k].name, title: next(branches[k]), say: [branches[k].lead || ''], notes: NOTE,
    draw(s) {
      const N = branches.length, gap = Math.min(310, 1180 / N), X = (i) => 640 + (i - (N - 1) / 2) * gap, more = branches[k].leaves;
      const trunk = s.g(`<text class="m dim" x="640" y="165">${root}</text>`);
      const arms = branches.map((b, i) => s.g(`<path class="s n" d="M640,182C640,235 ${X(i)},195 ${X(i)},248"/>`));
      const names = branches.map((b) => s.g(both(b.name))), icons = branches.map((b) => s.g(b.icon || '')), ticks = branches.map(() => s.g(`<circle class="solid-a" r="17"/>${tick}`));
      const ring = s.g('<path class="s n sb" style="stroke-width:6" d="M-105,0H105"/>'), leaves = more.map((t) => s.g(`<text class="sm m">${t}</text><text class="long">${t}</text>`));
      travel(s, (now, tall) => {
        const drop = Math.min(110, (560 - more.length * 46) / (N - 1)), Y = (i) => 60 + i * drop + (i > k ? more.length * 46 : 0);
        trunk.style.opacity = tall ? 0 : 1;
        at(ring, tall ? 361 : X(now), tall ? Y(now) + 28 : 402, tall ? 1.2 : 1);
        branches.forEach((b, i) => {
          const here = i === now, name = names[i];
          arms[i].style.opacity = tall ? 0 : 1; arms[i].firstElementChild.style.stroke = here ? 'var(--b)' : i < now ? 'var(--a)' : 'var(--line)';
          if (tall) { at(icons[i], 150, Y(i), here ? 1.1 : .85); at(name, 235, Y(i) + 12); at(ticks[i], 50, Y(i)); } else { at(icons[i], X(i), 305, here ? 1.25 : .9); at(name, X(i), 385); at(ticks[i], X(i), 440); }
          icons[i].style.opacity = i > now ? .45 : 1; ticks[i].style.opacity = i < now ? 1 : 0; name.style.fontWeight = here ? 700 : 500; name.style.fill = here ? 'var(--ink)' : 'var(--dim)';
        });
        leaves.forEach((e, j) => { e.style.fill = 'var(--ink)'; e.style.opacity = now === k ? 1 : 0; if (tall) at(e, 235, Y(k) + 68 + j * 46); else at(e, X(k), 446 + j * 38); });
      }, [ring, ...arms, ...names, ...icons, ...ticks, ...leaves], k);
    },
  });

  function add(scenes) {
    const old = scenes.splice(0), parts = [];
    for (const d of old) { if (d.part) parts.push({ name: d.part, intro: d.intro, icon: d.icon, lead: d.lead, next: d.next, list: [] }); parts[parts.length - 1]?.list.push(d); }
    const topics = parts.filter((p) => !p.intro);
    if (topics.length < 2) return void scenes.push(...old);
    for (const p of parts) {
      if (p.intro) { scenes.push(...p.list); continue; }
      const branches = [];
      for (const d of p.list) {
        const [b, leaf] = d.at || [];
        if (b && branches[branches.length - 1]?.name !== b) branches.push({ name: b, icon: d.icon, lead: d.lead, next: d.next, first: d, leaves: [] });
        const leaves = branches[branches.length - 1]?.leaves;
        if (leaf && !leaves.includes(leaf)) leaves.push(leaf); // two slides can share a leaf
      }
      scenes.push({ ...map(topics, topics.indexOf(p)), part: p.name });
      for (const d of p.list) {
        const k = branches.findIndex((b) => b.first === d);
        if (k > 0) scenes.push(tree(p.name, branches, k));
        scenes.push({ ...d, part: undefined });
      }
    }
  }
  return { add };
})();
