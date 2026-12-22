// Extra effects for the Beneath site. They follow the Effects button: <html data-fx="on|off">.
// With effects off nothing here animates; the ore cards still work, just without the show.
{
  const root = document.documentElement, $ = id => document.getElementById(id);
  const on = () => root.dataset.fx === 'on';
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const hero = document.querySelector('.hero2');
  const add = (parent, tag, cls) => { const e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); parent.appendChild(e); return e; };

  // ------------------------------------------------------------ one canvas for dust, shards and sparks
  const cv = add(document.body, 'canvas', 'fxcanvas'), cx = cv.getContext('2d');
  let W = 0, H = 0, motes = [], bits = [], notes = [], raf = 0, last = 0;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(80, Math.round(W * H / 17000));
    motes = Array.from({ length: n }, (_, i) => ({ x: rand(0, W), y: rand(0, H), r: rand(.6, 2.1), vx: rand(-7, 7), vy: rand(-5, 5), t: rand(0, 6.3), ember: i % 5 === 0 }));
  };
  const ROCK = ['#8d8276', '#6b6158', '#4a423c', '#b0a496'];
  function burst(x, y, colors, n, power = 260, up = 120) {
    if (!on()) return;
    for (let i = 0; i < n && bits.length < 420; i++) {
      const a = rand(0, 6.283), v = rand(.25, 1) * power;
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, g: 900, s: rand(3, 10), a: rand(0, 6.3), va: rand(-9, 9), k: 3 + Math.floor(rand(0, 3)), c: pick(colors), life: rand(.7, 1.3), t: 0 });
    }
    for (let i = 0; i < n / 3; i++) {
      const a = rand(0, 6.283), v = rand(.6, 1.4) * power;
      bits.push({ spark: true, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up * .5, g: 420, c: '#ffe9a8', life: rand(.25, .5), t: 0 });
    }
    wake();
  }
  // pebbles and dust shaken loose from the top of the screen
  function cavein(n) {
    if (!on()) return;
    for (let i = 0; i < n; i++) bits.push({ x: rand(0, W), y: rand(-160, -10), vx: rand(-20, 20), vy: rand(0, 90), g: 620, s: rand(2, 8), a: rand(0, 6), va: rand(-6, 6), k: 4, c: pick(ROCK), life: rand(1.4, 2.2), t: 0 });
    wake();
  }
  function note(x, y, text) { if (on()) { notes.push({ x, y, text, t: 0 }); wake(); } }

  function frame(now) {
    raf = 0;
    if (!on() || document.hidden) { cx.clearRect(0, 0, W, H); return; }
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    cx.clearRect(0, 0, W, H);
    for (const m of motes) {
      m.t += dt; m.x += (m.vx + Math.sin(m.t) * 5) * dt; m.y += (m.ember ? -16 : m.vy) * dt;
      if (m.x < -5) m.x = W + 5; else if (m.x > W + 5) m.x = -5;
      if (m.y < -5) m.y = H + 5; else if (m.y > H + 5) m.y = -5;
      cx.globalAlpha = (m.ember ? .55 : .3) * (.55 + .45 * Math.sin(m.t * 1.7));
      cx.fillStyle = m.ember ? '#ff9a3d' : '#ffe6c2';
      cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, 6.283); cx.fill();
    }
    bits = bits.filter(b => {
      b.t += dt; if (b.t > b.life || b.y > H + 40) return false;
      b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      cx.globalAlpha = Math.min(1, (b.life - b.t) / .3);
      if (b.spark) { cx.strokeStyle = b.c; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(b.x - b.vx * .035, b.y - b.vy * .035); cx.stroke(); return true; }
      b.a += b.va * dt; cx.fillStyle = b.c; cx.beginPath();
      for (let i = 0; i < b.k; i++) { const a = b.a + i / b.k * 6.283, r = b.s * (i % 2 ? .7 : 1); cx.lineTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r); }
      cx.fill(); return true;
    });
    cx.textAlign = 'center'; cx.font = '700 26px Silkscreen, monospace'; cx.lineWidth = 6; cx.strokeStyle = '#000'; cx.lineJoin = 'round';
    notes = notes.filter(n => {
      n.t += dt; if (n.t > 1.3) return false;
      cx.globalAlpha = Math.min(1, (1.3 - n.t) / .4);
      const y = n.y - 80 * (1 - Math.pow(1 - n.t / 1.3, 3));
      cx.strokeText(n.text, n.x, y); cx.fillStyle = '#ffc24d'; cx.fillText(n.text, n.x, y); return true;
    });
    cx.globalAlpha = 1;
    wake();
  }
  function wake() { if (!raf && on() && !document.hidden) raf = requestAnimationFrame(frame); }
  size(); addEventListener('resize', size);
  // the menu can be one row or two: section links stop below it either way
  const nav = document.querySelector('nav');
  const pad = () => { root.style.scrollPaddingTop = getComputedStyle(nav).position === 'sticky' ? nav.offsetHeight + 30 + 'px' : ''; };
  pad(); addEventListener('resize', pad);
  // shards and numbers belong to the page, so they move with it
  let lastY = scrollY;
  addEventListener('scroll', () => { const d = scrollY - lastY; lastY = scrollY; for (const b of bits) b.y -= d; for (const n of notes) n.y -= d; }, { passive: true });
  document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });

  // ------------------------------------------------------------ headlamp + pickaxe hits
  const lamp = add(document.body, 'div', 'lamp');
  if (fine) addEventListener('pointermove', e => {
    lamp.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; lamp.classList.add('lit');
  }, { passive: true });
  document.addEventListener('click', e => {
    if (!e.clientX && !e.clientY) return;                 // keyboard "clicks" have no position
    if (e.target.closest('.mine,.spider')) return;        // these do their own thing
    burst(e.clientX, e.clientY, e.target.closest('.btn.meta') ? ['#e8b923', '#ffd95e', '#b98f12'] : ROCK, 14, 220);
  });

  // ------------------------------------------------------------ hero: title slam, rumbles, parallax
  const rumble = n => {
    if (!on() || scrollY > innerHeight) return;
    hero.classList.remove('rumble'); void hero.offsetWidth; hero.classList.add('rumble'); cavein(n);
  };
  function intro() {
    if (!on()) return;
    root.classList.remove('fx-go'); void root.offsetWidth; root.classList.add('fx-go');
    setTimeout(() => {
      const r = hero.querySelector('.logo2').getBoundingClientRect();
      rumble(46); for (let i = 0; i < 6; i++) burst(r.left + r.width * (i + .5) / 6, r.bottom - 10, ROCK, 9, 240, 60);
    }, 470);
  }
  const loader = $('loader');
  if (loader.classList.contains('done')) intro();
  else new MutationObserver((_, o) => { if (loader.classList.contains('done')) { o.disconnect(); intro(); } }).observe(loader, { attributes: true, attributeFilter: ['class'] });
  setInterval(() => { if (!document.hidden) rumble(26); }, 13000);

  hero.addEventListener('pointermove', e => {
    if (!on()) return;
    hero.style.setProperty('--px', (.5 - e.clientX / innerWidth) * 34 + 'px'); hero.style.setProperty('--py', (.5 - e.clientY / innerHeight) * 24 + 'px');
  }, { passive: true });

  // ------------------------------------------------------------ the spider: how far down the page you are
  const sp = add(document.body, 'div', 'spider');
  const legs = [[-1, 9], [-1, 17], [-1, 26], [-1, 34], [1, 9], [1, 17], [1, 26], [1, 34]].map(([s, y], i) =>
    `<path class="${i % 2 ? 'la' : 'lb'}" d="M23 ${19 + (y - 20) * .16}L${23 + s * 12} ${y - 8}L${23 + s * 20} ${y + 3}"/>`).join('');
  sp.innerHTML = `<div class="thread"></div><svg viewBox="0 0 46 46"><g fill="none" stroke="#000" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${legs}</g><g fill="none" stroke="#4b3a33" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${legs}</g><ellipse cx="23" cy="15" rx="9" ry="11" fill="#2b201c" stroke="#000" stroke-width="2"/><path d="M20 10l3 4 3-4M20 19l3-4 3 4" fill="none" stroke="#e01b10" stroke-width="2"/><circle cx="23" cy="28" r="6.5" fill="#3a2b26" stroke="#000" stroke-width="2"/><g fill="#ff3b2f"><circle cx="20.4" cy="29" r="1.5"/><circle cx="25.6" cy="29" r="1.5"/><circle cx="21.6" cy="32" r="1"/><circle cx="24.4" cy="32" r="1"/></g></svg>`;
  let still = 0;
  const drop = () => {
    const max = root.scrollHeight - innerHeight;
    sp.style.setProperty('--len', 84 + (max > 0 ? scrollY / max : 0) * (innerHeight - 190) + 'px');
    sp.classList.add('moving'); clearTimeout(still); still = setTimeout(() => sp.classList.remove('moving'), 260);
  };
  addEventListener('scroll', drop, { passive: true }); addEventListener('resize', drop); drop();
  sp.querySelector('svg').addEventListener('click', () => { sp.classList.add('flee', 'moving'); setTimeout(() => { sp.classList.remove('flee'); drop(); }, 1300); });

  // ------------------------------------------------------------ string lights over the screenshots
  {
    const box = add($('shots'), 'div', 'lights'), swags = innerWidth < 700 ? 2 : 5, per = innerWidth < 700 ? 6 : 7;
    const colors = ['#ff4b3e', '#40e060', '#b04cff', '#ffd23e', '#ff8c33'], sag = u => 4 + 30 * 4 * u * (1 - u);
    let d = 'M0 4', bulbs = '';
    for (let s = 0; s < swags; s++) {
      d += `Q${(s + .5) / swags * 100} 64 ${(s + 1) / swags * 100} 4`;
      for (let i = 0; i < per; i++) { const u = (i + .5) / per, n = s * per + i; bulbs += `<i style="left:${(s + u) / swags * 100}%;top:${sag(u)}px;--c:${colors[n % 5]};animation-delay:${-(n * .37) % 2.8}s"></i>`; }
    }
    box.innerHTML = `<svg viewBox="0 0 100 54" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#3d342e" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>${bulbs}`;
  }

  // ------------------------------------------------------------ cards lean towards the pointer
  if (fine) document.querySelectorAll('.gal figure,.step,.feat,.board').forEach(el => {
    el.classList.add('tilt'); add(el, 'span', 'glare');
    el.addEventListener('pointermove', e => {
      if (!on()) return;
      const r = el.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height, x = .5 - v, y = u - .5;
      el.classList.add('lean'); el.style.rotate = `${x.toFixed(3)} ${y.toFixed(3)} 0 ${(Math.hypot(x, y) * (r.width > 600 ? 7 : 13)).toFixed(2)}deg`;
      el.style.setProperty('--gx', u * 100 + '%'); el.style.setProperty('--gy', v * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { el.classList.remove('lean'); el.style.rotate = ''; });
  });

  // ------------------------------------------------------------ prices count up, shards at the end of the page
  const oreColors = [...document.querySelectorAll('.ore .dot')].map(d => d.style.background);
  const seen = new IntersectionObserver(list => list.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return; seen.unobserve(target); if (!on()) return;
    if (target.id === 'get') {
      const r = target.getBoundingClientRect(), y = Math.min(H - 60, r.top + r.height * .5);
      [.06, .94].forEach(x => burst(W * x, y, oreColors, 46, 520, 320)); return;
    }
    target.querySelectorAll('.num').forEach(n => {
      const to = +n.dataset.n, t0 = performance.now(), dur = 1100;
      const step = now => { const k = Math.min(1, (now - t0) / dur); n.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }), { threshold: .3 });
  document.querySelectorAll('.board,#get').forEach(el => seen.observe(el));

  // ------------------------------------------------------------ mine the ore cards: three hits each
  const purse = document.createElement('div'); purse.className = 'purse'; purse.setAttribute('role', 'status');
  purse.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l8 4.5v9L10 19l-8-4.5v-9z" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="10" cy="10" r="3.2" fill="none" stroke="currentColor" stroke-width="2.2"/></svg><span></span>';
  document.body.appendChild(purse);
  let bolts = 0, hide = 0;
  document.querySelectorAll('.mine').forEach(b => {
    b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 120 90" preserveAspectRatio="none" aria-hidden="true"><path class="crack c1" d="M58 44L44 30L47 18L36 6M58 44L78 39L88 24"/><path class="crack c2" d="M58 44L50 60L56 72L46 88M58 44L76 58L98 60L114 74M44 30L22 34L6 26"/></svg>');
    const c = b.dataset.color, colors = [c, c, '#ffffff', '#6b6158'];
    let hits = 0;
    b.addEventListener('click', e => {
      if (b.classList.contains('gone')) return;
      const r = b.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
      b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
      if (++hits < 3) { b.dataset.hits = hits; burst(x, y, colors, 16, 250); return; }
      hits = 0; b.dataset.hits = 0; b.classList.add('gone'); setTimeout(() => b.classList.remove('gone'), 1500);
      const v = +b.dataset.bolts; bolts += v;
      burst(r.left + r.width / 2, r.top + r.height / 2, colors, 60, 460, 200); note(r.left + r.width / 2, r.top + r.height / 2, '+' + v);
      purse.querySelector('span').textContent = bolts.toLocaleString('en-US') + ' bolts mined';
      purse.classList.add('on'); purse.classList.remove('pop'); void purse.offsetWidth; purse.classList.add('pop');
      clearTimeout(hide); hide = setTimeout(() => purse.classList.remove('on'), 4000);   // don't sit on the page
    });
  });

  // ------------------------------------------------------------ gold sparks when you reach for Wishlist
  if (fine) document.querySelectorAll('.btn.meta').forEach(a => a.addEventListener('pointerenter', e => burst(e.clientX, e.clientY, ['#e8b923', '#ffd95e', '#fff3c4'], 12, 200)));

  // ------------------------------------------------------------ follow the Effects button
  $('fxAsk').addEventListener('click', () => $('fx').click());
  let was = on();
  new MutationObserver(() => {
    if (on() === was) return; was = on();
    if (was) { last = performance.now(); if (scrollY < innerHeight) intro(); wake(); }
    else { root.classList.remove('fx-go'); bits = []; notes = []; cx.clearRect(0, 0, W, H); }
  }).observe(root, { attributes: true, attributeFilter: ['data-fx'] });
  wake();
}
