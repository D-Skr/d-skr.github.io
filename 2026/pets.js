(() => {
  'use strict';

  /* ---------- Pixel art ---------- */

  const W = 28, H = 24, SCALE = 3, SLEEP_AFTER = 10000;
  const COLORS = {
    k: '#2a1b3d', o: '#f99a3a', d: '#d96c1a', w: '#fff3e0', p: '#ff8fa3',
    y: '#ffd23f', a: '#e9a91b', b: '#ff7a2f',
    s: '#d5dcf0', g: '#9aa6cc', n: '#1d2352', c: '#5ff0e0', r: '#ff5470',
    m: '#4fd6a3', t: '#2fae80', l: '#8ff0c8', f: '#7ac943'
  };

  const ART = {
    head: [
      '.k......k.',
      'kok....kok',
      'kpokkkkopk',
      'koodooDook',
      'kowkoowkok',
      'kokkookkok',
      'kokkookkok',
      'kowwppwwok',
      '.kwwwwwwk.',
      '..kkkkkk..'],
    lids: ['oooooo', 'oooooo', 'kkookk'],
    body: [
      '.kkkkkkkkkk.',
      'koodoodoodok',
      'koodoodoodok',
      'kooooooooook',
      'kwwwwwwwwook',
      '.kkkkkkkkkk.'],
    leg: ['kok', 'kwk', 'kkk'],
    tailUp: ['.kk.', 'kok.', 'kdk.', 'kok.', '.kok', '..kk'],
    tailBack: ['kkk...', 'kookk.', '.kkook', '...kkk'],
    sit: [
      '..kooook..',
      '.koowwook.',
      '.koowwook.',
      'koowwwwook',
      'kdowwwwodk',
      'koowwwwook',
      'kwwkwwkwwk',
      '.kkkkkkkk.'],
    paw: ['.kk', 'kwk', 'kok', 'kok'],
    curl: [
      '.....kkkkkkkk...',
      '...kkoodoodookk.',
      '..kooooodoodoook',
      '.koooooooooooook',
      'koooooooooooooOk',
      'kdokkkkkkkooooOk',
      'koodoodoodkkkkk.',
      '.kkkkkkkkkk.....'],
    bot: [
      '........r.......',
      '.......kk.......',
      '..kkkkkkkkkkkk..',
      '.kssssssssssssk.',
      '.ksnnnnnnnnnnsk.',
      'kksnnnnnnnnnnskk',
      'kgsnnnnnnnnnnsgk',
      'kgsnnnnnnnnnnsgk',
      'kksnnnnnnnnnnskk',
      '.ksnnnnnnnnnnsk.',
      '.kggggggggggggk.',
      '..kkkkkkkkkkkk..',
      '...kkssssssKk...',
      '...ksssrrsssk...',
      '...kgggggggGk...',
      '....kkkkkkkk....'],
    duck: [
      '......kkkkk.....',
      '.....kyyyyyk....',
      '....kyyyyyyyk...',
      '....kyyyywkyk...',
      '....kyyyykkykkk.',
      '....kyyyyyybbbbk',
      '.k..kyyyyyykbbk.',
      'kyk.kkyyyyyykk..',
      'kyykkyyyyyyyyk..',
      'kyyyyyaaayyyyk..',
      'kyyyyayyyayyyk..',
      '.kyyyyaaayyyk...',
      '..kkyyyyyykk....',
      '....kkkkkk......'],
    foot: ['b.', 'bb'],
    sprout: [
      '......kkk..kk...',
      '.....kfffkkffk..',
      '......kkffffk...',
      '........kfk.....',
      '.....kkkkkkkk...',
      '...kkmmmmmmmmkk.',
      '..kmmllmmmmmmmmk',
      '.kmmlmmmmmmmmmmmk',
      '.kmmmmmmmmmmmmmmk',
      '.kmmmmmmmmmmmmmmk',
      'kmmmmmmmmmmmmmmmmk',
      'kmmmmmmmmmmmmmmmmk',
      'kmmmmmmmmmmmmmmmmk',
      'kttmmmmmmmmmmmmttk',
      '.kttttttttttttttk',
      '..kkkkkkkkkkkkkk'],
    heart: ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    eq: [
      '.kkkk..kkkk.', 'kywyykkywyyk', 'kyyyykkyyyyk', 'kkkkkkkkkkkk',
      'kywyykkywyyk', 'kyyyykkyyyyk', 'kkkkkkkkkkkk', 'kywyykkywyyk',
      'kyyyykkyyyyk', '.kkkk..kkkk.'],
    crop: [
      '..k.........', '..k.........', 'kkkkkkkkkk..', '..kwkkkwwk..', '..kkoookwk..', '..kkoookwk..',
      '..kwkokwwk..', '..kknnnkwk..', '..knnnnnkk..', '..kkkkkkkkkk', '.........k..', '.........k..'],
    map: [
      'kkkkkkkkkkkk', 'kwwwwwwwwwwk', 'kwffwwwrwrwk', 'kffffwwwrwwk', 'kwffwwwrwrwk', 'kwwwwwwwwwwk',
      'kwwwwkwwkwwk', 'kwwkwwwwwwwk', 'kwkwwwwwffwk', 'kwwwwwwffffk', 'kkkkkkkkkkkk'],
    car: [
      '...kkkkkk...', '..kccckcck..', '.kcccckccck.', 'kkrrrrrrrrkk', 'krrrrrrrrryk', 'krrrrrrrrrrk',
      'kkkkkrrkkkkk', '.kggk..kggk.', '..kk....kk..']
  };

  function put(ctx, rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = COLORS[row[i].toLowerCase()];
        if (color) { ctx.fillStyle = color; ctx.fillRect(x + i, y + j, 1, 1); }
      }
    });
  }
  const box = (ctx, c, x, y, w, h) => { ctx.fillStyle = COLORS[c]; ctx.fillRect(x, y, w, h); };

  // Each painter draws one frame. s = { pose, f: frame number, lx, ly: gaze from -1 to 1 }
  const paint = {
    kitten(ctx, { pose, f }) {
      const odd = f % 2;
      if (pose === 'sleep') {
        put(ctx, ART.curl, 3, 16);
        put(ctx, ART.head, 14, 14);
        put(ctx, ART.lids, 16, 18);
        return;
      }
      if (pose === 'sit' || pose === 'swipe') {
        put(ctx, odd ? ART.tailBack : ART.tailUp, odd ? 4 : 5, odd ? 19 : 16);
        put(ctx, ART.sit, 9, 16);
        put(ctx, ART.head, 9, 7);
        if (pose === 'swipe') put(ctx, ART.paw, odd ? 18 : 16, odd ? 10 : 13);
        else if (f % 9 === 8) put(ctx, ART.lids, 11, 11);
        return;
      }
      const low = pose === 'stalk' ? 2 : 0;
      const wiggle = pose === 'stalk' ? odd : 0;
      const legs = pose === 'leap' ? [2, 5, 14, 17] : pose === 'stalk' ? [5, 8, 13, 15] : odd ? [4, 7, 12, 15] : [6, 9, 10, 13];
      put(ctx, pose === 'run' && odd ? ART.tailBack : ART.tailUp, pose === 'run' && odd ? 0 : 2 + wiggle, (pose === 'run' && odd ? 14 : 11) + low);
      legs.forEach(x => put(ctx, ART.leg, x, 21));
      put(ctx, ART.body, 4 + wiggle, 16 + low);
      put(ctx, ART.head, 14, 8 + low * 2 - (pose === 'run' ? odd : 0));
    },
    robot(ctx, { pose, f, lx, ly }) {
      const asleep = pose === 'sleep';
      if (!asleep) {
        const long = f % 2;
        box(ctx, 'b', 11, 20, 6, 1 + long);
        box(ctx, 'y', 12, 20, 4, 2 + long);
      }
      put(ctx, ART.bot, 6, 4);
      if (asleep) { box(ctx, 'g', 10, 11, 3, 1); box(ctx, 'g', 15, 11, 3, 1); return; }
      const blink = f % 24 === 23, x = 10 + lx, y = 9 + ly;
      box(ctx, 'c', x, y + (blink ? 1 : 0), 2, blink ? 1 : 3);
      box(ctx, 'c', x + 6, y + (blink ? 1 : 0), 2, blink ? 1 : 3);
      box(ctx, 'c', x + 3, y + 3, 2, 1);
    },
    duck(ctx, { pose, f }) {
      const odd = pose === 'walk' ? f % 2 : 0;
      if (pose !== 'sleep') {
        put(ctx, ART.foot, odd ? 10 : 12, 22);
        put(ctx, ART.foot, odd ? 16 : 14, 22);
      }
      const y = pose === 'sleep' ? 10 : 9 - odd;
      put(ctx, ART.duck, 6, y);
      if (pose === 'sleep' || (pose === 'sit' && f % 11 === 10)) { box(ctx, 'y', 15, y + 3, 2, 2); box(ctx, 'k', 14, y + 4, 3, 1); }
    },
    sprout(ctx, { pose, f, lx, ly }) {
      put(ctx, ART.sprout, 5, 8);
      if (pose === 'sleep' || f % 19 === 18) { box(ctx, 'k', 9, 18, 3, 1); box(ctx, 'k', 16, 18, 3, 1); }
      else {
        for (const x of [8, 15]) {
          box(ctx, 'w', x, 15, 4, 4);
          box(ctx, 'k', x + 1 + lx, 16 + ly, 2, 2);
        }
      }
      box(ctx, 'k', 13, 19, 1, 1);
      box(ctx, 'p', 7, 19, 2, 1); box(ctx, 'p', 18, 19, 2, 1);
    }
  };

  function still(canvas, name, pose = 'sit') {
    canvas.width = W; canvas.height = H;
    paint[name](canvas.getContext('2d'), { pose, f: 0, lx: 0, ly: 0 });
  }

  /* ---------- Page setup ---------- */

  const $ = s => document.querySelector(s);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }
  };
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');
  const syncTheme = () => {
    if (!store.get('theme')) root.dataset.theme = darkQuery.matches ? 'dark' : 'light';
    $('meta[name="theme-color"]').content = root.dataset.theme === 'dark' ? '#15183a' : '#eaeef6';
  };
  syncTheme();
  darkQuery.addEventListener('change', syncTheme);
  $('#theme').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('theme', root.dataset.theme);
    syncTheme();
  });

  document.querySelectorAll('[data-icon]').forEach(c => {
    const art = ART[c.dataset.icon];
    c.width = c.height = 18;
    put(c.getContext('2d'), art, 3, Math.round((18 - art.length) / 2));
  });
  const choices = [...document.querySelectorAll('button[data-pet]')];
  choices.forEach(b => { const c = b.querySelector('canvas'); if (c) still(c, b.dataset.pet); });

  /* ---------- The companion ---------- */

  const el = document.createElement('div');
  el.className = 'pet';
  el.setAttribute('aria-hidden', 'true');
  el.hidden = true;
  el.innerHTML = '<canvas></canvas><i>z</i><i>z</i><i>z</i>';
  document.body.append(el);
  const canvas = el.firstChild;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');

  const TIPS = [
    'Quack. Explain it to me line by line.',
    'Did you save the file?',
    'Read the first error, not the last.',
    'What changed since it worked?',
    'Is it the cache? It might be the cache.',
    'Print it. You will be surprised.'
  ];

  let name = 'none', touch = matchMedia('(hover: none)').matches;
  let x = 0, y = 0, vx = 0, vy = 0, flip = false, tilt = 0;
  let mode = 'sit', since = 0, leap = null, hop = 0;
  let mouse = null, lastActive = 0, raf = 0, prev = 0, drawn = '', tip = 0, sayTimer = 0;

  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const floor = () => innerHeight - 36;
  const go = (m, now) => { mode = m; since = now; };

  const brain = {
    // Runs after the cursor, crouches, pounces, then plays with it
    kitten(now, dt) {
      const tx = clamp(mouse.x, 42, innerWidth - 42), ty = touch ? floor() : clamp(mouse.y, 36, floor());
      const dx = tx - x, dy = ty - y, dist = Math.hypot(dx, dy), age = now - since;
      if (mode !== 'leap' && Math.abs(dx) > 6) flip = dx < 0;
      if (mode === 'leap') {
        const p = Math.min(age / 380, 1);
        x = leap.x + (leap.tx - leap.x) * p;
        y = leap.y + (leap.ty - leap.y) * p - Math.sin(p * Math.PI) * 38;
        if (p === 1) go('swipe', now);
        return ['leap', 0];
      }
      if (dist > (mode === 'run' ? 88 : 120)) {
        if (mode !== 'run') go('run', now);
        const v = Math.min(130 + dist * .9, 460) * dt;
        x += dx / dist * v; y += dy / dist * v;
        return ['run', Math.floor(age / 95)];
      }
      if (mode === 'run' || (mode === 'sit' && age > 3600)) go('stalk', now);
      else if (mode === 'stalk' && age > 750) {
        // Land beside the cursor so the thing being pointed at stays visible
        leap = { x, y, tx: clamp(tx - Math.sign(dx || 1) * 44, 42, innerWidth - 42), ty: Math.min(ty + 14, floor()) };
        go('leap', now);
      }
      else if (mode === 'swipe' && age > 1300) go('sit', now);
      return [mode, Math.floor(age / (mode === 'sit' ? 420 : mode === 'swipe' ? 150 : 90))];
    },
    // Hovers next to the cursor on a soft spring
    robot(now, dt) {
      const side = mouse.x > innerWidth - 150 ? -1 : 1;
      // On touch screens it returns to its corner so it does not cover the text
      const home = touch && now - lastActive > 3500;
      const tx = home ? 56 : clamp(mouse.x + 74 * side, 42, innerWidth - 42);
      const ty = home ? floor() - 14 : clamp(mouse.y - 52, 40, floor() - 8);
      vx += ((tx - x) * 26 - vx * 7.5) * dt; vy += ((ty - y) * 26 - vy * 7.5) * dt;
      x += vx * dt; y += vy * dt;
      tilt = clamp(vx / 32, -16, 16);
      return ['fly', Math.floor(now / 130), Math.sin(now / 420) * 5];
    },
    // Waddles along the bottom edge
    duck(now, dt) {
      const dx = clamp(mouse.x, 48, innerWidth - 116) - x;
      y = floor();
      if (Math.abs(dx) < (mode === 'walk' ? 6 : 60)) { if (mode !== 'sit') go('sit', now); return ['sit', Math.floor((now - since) / 300)]; }
      if (mode !== 'walk') go('walk', now);
      flip = dx < 0;
      x += Math.sign(dx) * Math.min(150, 40 + Math.abs(dx)) * dt;
      return ['walk', Math.floor((now - since) / 140)];
    },
    // Lives in the corner and only looks
    sprout(now, dt) {
      x += (56 - x) * Math.min(dt * 5, 1); y += (floor() - y) * Math.min(dt * 5, 1);
      return ['sit', Math.floor(now / 200)];
    }
  };

  function render(pose, f, lift = 0) {
    const look = d => Math.abs(d) < 24 ? 0 : Math.sign(d);
    const lx = mouse ? look(mouse.x - x) : 0, ly = mouse ? look(mouse.y - y) : 0;
    const key = [name, pose, f, lx, ly].join();
    if (key !== drawn) {
      drawn = key;
      ctx.clearRect(0, 0, W, H);
      paint[name](ctx, { pose, f, lx, ly });
    }
    const up = hop > 0 ? Math.sin(hop * Math.PI) * 26 : 0;
    el.style.transform = `translate3d(${Math.round(x - 42)}px,${Math.round(y - 36 + lift - up)}px,0)`;
    el.classList.toggle('left', flip);
    canvas.style.transform = `scaleX(${flip ? -1 : 1}) rotate(${flip ? -tilt : tilt}deg)`;
  }

  function tick(now) {
    raf = 0;
    if (name === 'none' || document.hidden) return;
    const dt = Math.min((now - prev) / 1000, .05);
    prev = now;
    if (hop > 0) hop = Math.max(0, hop - dt * 2.6);
    if (now - lastActive > SLEEP_AFTER && mode !== 'leap') {
      // Asleep: draw once and stop the loop. CSS does the breathing.
      tilt = 0; hop = 0;
      go('sleep', now);
      el.classList.add('asleep');
      render('sleep', 0);
      return;
    }
    if (mouse) render(...brain[name](now, dt));
    else render('sit', Math.floor(now / 420));
    raf = requestAnimationFrame(tick);
  }

  function wake() {
    lastActive = performance.now();
    ball.spin();
    if (name === 'none' || raf || document.hidden) return;
    if (mode === 'sleep') { go('sit', lastActive); el.classList.remove('asleep'); }
    prev = lastActive;
    raf = requestAnimationFrame(tick);
  }

  function heart() {
    const c = document.createElement('canvas');
    c.className = 'heart'; c.width = 7; c.height = 7;
    put(c.getContext('2d'), ART.heart, 0, 0);
    c.addEventListener('animationend', () => c.remove());
    el.append(c);
  }

  function say(text) {
    el.querySelector('.say')?.remove();
    const s = document.createElement('div');
    s.className = 'say'; s.textContent = text;
    el.append(s);
    const over = x + s.offsetWidth + 12 - innerWidth;
    if (over > 0) s.style.left = 42 - over + 'px';
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => s.remove(), 3500);
  }

  /* ---------- The ball: companions painted on a spinning sphere ---------- */

  const ball = (() => {
    const btn = $('#ball'), view = btn.firstElementChild, g = view.getContext('2d');
    const label = $('#ballName'), hint = $('#ballHint');
    const R = 27, D = R * 2 + 2, PANEL = 42, TW = PANEL * 4, TH = 84, QUARTER = Math.PI / 2;
    const names = ['kitten', 'robot', 'duck', 'sprout'];
    const fills = ['#6f8cff', '#ffc23d', '#ff8fab', '#b9a2ff'];
    const title = n => n[0].toUpperCase() + n.slice(1);
    const mod = (a, n) => ((a % n) + n) % n;
    view.width = view.height = D;

    // For every pixel of the disc: longitude, texture row and brightness
    const spots = [];
    const edge = [];
    for (let py = 0; py < D; py++) for (let px = 0; px < D; px++) {
      const nx = (px + .5 - D / 2) / R, ny = (py + .5 - D / 2) / R, rr = nx * nx + ny * ny;
      const at = (py * D + px) * 4;
      if (rr > 1.05) continue;
      if (rr > .93) { edge.push(at); continue; }
      const nz = Math.sqrt(1 - rr);
      const light = -nx * .45 - ny * .6 + nz * .66;
      spots.push({ at, lon: Math.atan2(nx, nz), row: Math.floor((Math.asin(ny) / Math.PI + .5) * TH) * TW,
        shade: light > .985 ? 2 : light > .3 ? 1 : light > -.05 ? .86 : .7 });
    }

    const out = g.createImageData(D, D);
    let skin, yaw = QUARTER, speed = 0, goal = null, hold = 0, over = null, drag = null;
    let frame = 0, last = 0, seen = true, shown = '';

    function dress() {
      const c = document.createElement('canvas');
      c.width = TW; c.height = TH;
      const t = c.getContext('2d', { willReadFrequently: true });
      names.forEach((n, i) => {
        t.fillStyle = fills[i]; t.fillRect(i * PANEL, 0, PANEL, TH);
        const s = document.createElement('canvas');
        still(s, n);
        if (n === name) {
          // Out for a walk: only the outline stays on the ball
          const q = s.getContext('2d');
          q.globalCompositeOperation = 'source-in';
          q.fillStyle = '#2a1b3d'; q.fillRect(0, 0, W, H);
          t.globalAlpha = .28;
        }
        t.drawImage(s, i * PANEL + (PANEL - W) / 2, TH / 2 - 15);
        t.globalAlpha = 1;
        t.fillStyle = COLORS.k; t.fillRect(i * PANEL - 1, 0, 2, TH); t.fillRect(TW - 1, 0, 1, TH);
      });
      for (const [y, h, color] of [[0, 14, COLORS.w], [14, 2, COLORS.k], [TH - 16, 2, COLORS.k], [TH - 14, 14, COLORS.w]]) {
        t.fillStyle = color; t.fillRect(0, y, TW, h);
      }
      skin = t.getImageData(0, 0, TW, TH).data;
    }

    // Panel i is centred on longitude i * 90 degrees
    const column = lon => mod(Math.floor((lon + QUARTER / 2) / QUARTER * PANEL), TW);
    const panelAt = lon => names[Math.floor(column(lon) / PANEL)];

    function draw() {
      const px = out.data;
      for (const s of spots) {
        const from = (s.row + column(s.lon + yaw)) * 4;
        for (let k = 0; k < 3; k++) px[s.at + k] = s.shade === 2 ? 255 : skin[from + k] * s.shade;
        px[s.at + 3] = 255;
      }
      for (const at of edge) { px[at] = 42; px[at + 1] = 27; px[at + 2] = 61; px[at + 3] = 255; }
      g.putImageData(out, 0, 0);
      const n = over === null ? panelAt(yaw) : panelAt(yaw + over);
      if (n + name !== shown) {
        shown = n + name;
        label.textContent = title(n);
        hint.textContent = n === name ? 'Tap to call back' : 'Tap to let out';
      }
    }

    function step(now) {
      frame = 0;
      if (!seen || document.hidden) return;
      const dt = Math.min((now - last) / 1000, .05);
      last = now;
      if (goal !== null) {
        yaw += (goal - yaw) * Math.min(dt * 9, 1);
        if (Math.abs(goal - yaw) < .01) { yaw = goal; goal = null; speed = 0; }
      } else if (!drag) {
        const resting = calm || over !== null || now < hold || now - lastActive > SLEEP_AFTER;
        speed += ((resting ? 0 : .5) - speed) * Math.min(dt * (resting ? 9 : 2.5), 1);
        yaw += speed * dt;
        if (resting && Math.abs(speed) < .01) { speed = 0; draw(); if (now >= hold) return; }
      }
      draw();
      frame = requestAnimationFrame(step);
    }
    function spin() {
      if (frame || !seen || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    }

    function turnTo(n) {
      const to = names.indexOf(n) * QUARTER;
      goal = to + Math.round((yaw - to) / (QUARTER * 4)) * QUARTER * 4;
      if (calm) { yaw = goal; goal = null; draw(); }
      hold = performance.now() + 2500;
      spin();
    }

    // Longitude under the pointer, or null outside the ball
    function lonAt(e) {
      const r = view.getBoundingClientRect(), k = D / r.width;
      const nx = ((e.clientX - r.left) * k - D / 2) / R, ny = ((e.clientY - r.top) * k - D / 2) / R;
      return nx * nx + ny * ny > 1 ? null : Math.atan2(nx, Math.sqrt(1 - nx * nx - ny * ny));
    }
    function pick(n) {
      turnTo(n);
      choose(n === name ? 'none' : n, view);
      btn.setAttribute('aria-label', `${title(n)}: ${name === n ? 'out for a walk' : 'on the ball'}. Arrow keys turn the ball, Enter lets a companion out`);
    }

    btn.addEventListener('pointerdown', e => {
      if (e.button) return;
      drag = { id: e.pointerId, x: e.clientX, from: e.clientX, moved: false, at: performance.now() };
      goal = null; speed = 0;
      btn.setPointerCapture(e.pointerId);
      spin();
    });
    btn.addEventListener('pointermove', e => {
      over = e.pointerType === 'mouse' ? lonAt(e) : null;
      if (drag && drag.id === e.pointerId) {
        if (Math.abs(e.clientX - drag.from) > 6) drag.moved = true;
        if (drag.moved) {
          const now = performance.now(), turn = -(e.clientX - drag.x) / (view.getBoundingClientRect().width / 2);
          yaw += turn;
          speed = Math.min(Math.max(turn / Math.max((now - drag.at) / 1000, .008), -9), 9);
          drag.at = now;
        }
        drag.x = e.clientX;
      }
      spin();
    });
    const release = (e, tapped) => {
      if (!drag || drag.id !== e.pointerId) return;
      const moved = drag.moved;
      if (performance.now() - drag.at > 90) speed = 0;
      drag = null;
      const lon = lonAt(e);
      if (tapped && !moved && lon !== null) {
        const n = panelAt(yaw + lon);
        // The companion may be standing in front of its own picture
        if (n === name && touches(e)) greet(); else pick(n);
      }
      spin();
    };
    btn.addEventListener('pointerup', e => release(e, true));
    btn.addEventListener('pointercancel', e => release(e, false));
    btn.addEventListener('pointerleave', () => { over = null; spin(); });
    // Keyboards and screen readers send a click without a pointer
    btn.addEventListener('click', e => { if (e.detail === 0) pick(panelAt(goal ?? yaw)); });
    btn.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = names[mod(names.indexOf(panelAt(goal ?? yaw)) + d, 4)];
      turnTo(n);
      hold = performance.now() + 8000;
      btn.setAttribute('aria-label', `${title(n)}. Press Enter to let out`);
    });
    btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) turnTo(panelAt(yaw)); });
    new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) spin(); }).observe(btn);

    return { spin, view, refresh() { dress(); draw(); } };
  })();

  function choose(next, from) {
    if (!(next in paint)) next = 'none';
    name = next;
    store.set('pet', name);
    choices.forEach(b => b.setAttribute('aria-pressed', b.dataset.pet === name));
    ball.refresh();
    const fab = $('#petBtn');
    fab.classList.toggle('empty', name === 'none');
    still(fab.firstElementChild, name === 'none' ? 'kitten' : name);
    el.querySelector('.say')?.remove();
    el.classList.remove('asleep');
    el.hidden = name === 'none';
    if (name === 'none') { cancelAnimationFrame(raf); raf = 0; return; }
    const r = from?.getBoundingClientRect();
    if (r?.width) { x = r.left + r.width / 2; y = r.top + r.height / 2; }
    x = clamp(x, 42, innerWidth - 42); y = clamp(y, 36, floor());
    vx = vy = tilt = hop = 0; flip = false; drawn = '';
    if (name === 'duck') y = floor();
    go('sit', performance.now());
    wake();
  }

  /* ---------- Input ---------- */

  const touches = e => name !== 'none' && Math.abs(e.clientX - x) < 34 && Math.abs(e.clientY - y) < 36;
  function greet() {
    if (name === 'duck') say(TIPS[tip++ % TIPS.length]); else heart();
    if (name === 'sprout' || name === 'duck') hop = 1;
  }
  const track = e => { touch = e.pointerType === 'touch'; mouse = { x: e.clientX, y: e.clientY }; wake(); };
  addEventListener('pointermove', track, { passive: true });
  addEventListener('pointerdown', e => {
    const hit = touches(e) && !e.target.closest('a, button');
    track(e);
    if (hit) greet();
  }, { passive: true });
  addEventListener('keydown', wake);
  addEventListener('scroll', () => {
    // Nothing pointed at yet: wait in the bottom corner instead of over the text
    if (!mouse) mouse = { x: 90, y: innerHeight };
    wake();
  }, { passive: true });
  addEventListener('resize', () => { x = clamp(x, 42, innerWidth - 42); y = clamp(y, 36, floor()); drawn = ''; wake(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

  const menu = $('#petMenu'), fab = $('#petBtn');
  const toggle = open => { menu.hidden = !open; fab.setAttribute('aria-expanded', open); };
  fab.addEventListener('click', () => toggle(menu.hidden));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { toggle(false); fab.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('#picker')) toggle(false); });
  choices.forEach(b => b.addEventListener('click', () => {
    choose(b.dataset.pet);
    toggle(false);
    fab.focus();
  }));

  const saved = store.get('pet');
  const first = saved ?? (calm ? 'none' : 'kitten');
  choose(first);
  // Start on the ledge next to the ball
  const spot = ball.view.getBoundingClientRect();
  x = clamp(spot.left - 34, 42, innerWidth - 42); y = clamp(spot.bottom - 36, 36, floor());
  if (saved === null) try { localStorage.removeItem('pet'); } catch { /* private mode */ }
})();
