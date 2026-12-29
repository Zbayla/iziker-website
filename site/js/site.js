// iziker.com: header, prices, banner, demos, showreel, contact form and the reactive footer.
(() => {
  const root = document.documentElement, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const moving = () => root.dataset.motion === 'on';
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const seen = (el, fn, o) => new IntersectionObserver((e) => fn(e[e.length - 1].isIntersecting), o).observe(el);

  /* motion switch: one control for every animation on the site */
  const mBtn = $('[data-motion]:not(html)');
  const setMotion = (on) => { root.dataset.motion = on ? 'on' : 'off'; mBtn?.setAttribute('aria-pressed', on); dispatchEvent(new CustomEvent('iz:motion', { detail: on })); };
  mBtn?.setAttribute('aria-pressed', moving());
  mBtn?.addEventListener('click', () => { setMotion(!moving()); save('iziker-motion', root.dataset.motion); });

  /* header */
  const top = $('[data-top]'), burger = $('.burger'); let ly = scrollY;
  const onScroll = () => { const y = scrollY; top.classList.toggle('stuck', y > (document.body.classList.contains('home') ? innerHeight - 90 : 20)); top.classList.toggle('away', y > ly && y > 300 && !top.contains(document.activeElement)); ly = y; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const menu = (open) => { root.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => menu(!root.classList.contains('menu-open')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { menu(false); burger.focus(); } });
  $('#nav').addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
  matchMedia('(min-width:861px)').addEventListener('change', () => menu(false));

  /* currency */
  const cur = (c) => { root.dataset.cur = c; $$('.cur [data-cur]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cur === c)); };
  cur(root.dataset.cur);
  $$('.cur [data-cur]').forEach((b) => b.addEventListener('click', () => { cur(b.dataset.cur); save('iziker-cur', b.dataset.cur); }));

  /* headlines */
  $$('[data-rise]').forEach((h) => {
    if (!moving()) return;
    const words = h.textContent.split(' ');
    h.setAttribute('aria-label', h.textContent); h.textContent = '';
    words.forEach((w, i) => { const o = document.createElement('span'), s = document.createElement('span'); o.className = 'wd'; o.ariaHidden = 'true'; o.style.setProperty('--n', i); s.textContent = w; o.append(s); h.append(o, ' '); });
    h.classList.add('wait'); seen(h, (v) => v && h.classList.remove('wait'), { rootMargin: '0px 0px -8% 0px' });
  });

  /* moving banner: speed follows the scroll, each switch turns on as it crosses the middle */
  $$('[data-kin]').forEach((kin) => {
    const rows = $$('.kin-row', kin).map((el, i) => ({ t: $('.kin-track', el), dir: i % 2 ? 1 : -1, x: 0, w: 0, li: [] }));
    const stop = $('[data-kin-stop]', kin); let vis = false, paused = !moving(), sv = 0, sy = scrollY, last = sy, vw = innerWidth, t0 = 0, raf = 0, drag = null, ready = false;
    addEventListener('scroll', () => { sy = scrollY; }, { passive: true }); // read here, never inside a frame: it forces a layout
    const measure = () => { vw = innerWidth; rows.forEach((r) => { r.w = r.t.firstElementChild.offsetWidth; r.li = $$('li', r.t).map((n) => ({ n, a: n.offsetLeft, z: n.offsetLeft + n.offsetWidth, on: n.classList.contains('is-on') })); }); };
    const draw = () => rows.forEach((r) => {
      r.x = ((r.x % r.w) + r.w) % r.w; const off = -r.x; r.t.style.transform = `translate3d(${off}px,0,0)`;
      for (const l of r.li) { const on = l.a + off < vw * .6 && l.z + off > vw * .4; if (on !== l.on) { l.on = on; l.n.classList.toggle('is-on', on); } }
    });
    const tick = (t) => { raf = 0; const dt = Math.max(0, Math.min(50, t - t0)) / 1000; t0 = t; sv += ((sy - last) * 9 - sv) * .12; last = sy; rows.forEach((r) => { r.x -= r.dir * ((paused || drag !== null ? 0 : vw * .055) + (paused ? 0 : Math.abs(sv))) * dt; }); draw(); go(); };
    const go = () => { if (vis && !raf && (!paused || drag !== null)) raf = requestAnimationFrame(tick); };
    const set = (p) => { paused = p; stop.setAttribute('aria-pressed', p); stop.textContent = p ? 'Play' : 'Pause'; t0 = performance.now(); last = sy; go(); };
    stop.addEventListener('click', () => set(!paused)); addEventListener('iz:motion', (e) => set(!e.detail));
    kin.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) drag = e.clientX; });
    addEventListener('pointermove', (e) => { if (drag === null) return; const d = e.clientX - drag; drag = e.clientX; rows.forEach((r) => { r.x += d * r.dir; }); draw(); }, { passive: true });
    addEventListener('pointerup', () => { drag = null; go(); }); addEventListener('pointercancel', () => { drag = null; go(); });
    const start = () => { measure(); draw(); }; addEventListener('resize', () => ready && start()); set(paused);
    // measured when it first comes near the screen, not while the page is loading
    seen(kin, (v) => { vis = v; if (v && !ready) { ready = true; start(); document.fonts.ready.then(start); } t0 = performance.now(); last = sy; go(); }, { rootMargin: '80px' });
  });

  /* branding demo */
  $$('[data-brand]').forEach((d) => {
    seen(d, (v) => v && d.classList.add('seen'), { threshold: .3 });
    d.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; const [bg, iz, k] = b.dataset.c.split(','); $$('button', d).forEach((x) => x.setAttribute('aria-pressed', x === b)); d.style.cssText = `--db:${bg};--i:${iz};--k:${k};--t:color-mix(in srgb,${bg} 84%,${iz})`; });
  });
  /* website demo */
  $$('[data-web]').forEach((d) => { const s = $$('.web-s', d); let i = 0, v = false; seen(d, (x) => (v = x)); setInterval(() => { if (!v || !moving() || document.hidden) return; s.forEach((x) => x.classList.remove('was')); s[i].classList.replace('on', 'was'); i = (i + 1) % s.length; s[i].classList.add('on'); }, 3200); });
  /* automation demo */
  $$('[data-flow]').forEach((d) => d.addEventListener('click', (e) => { const b = e.target.closest('.flow-b'); if (!b) return; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); const n = $$('.flow-b[aria-pressed=true]', d).length; $('[data-flow-out]', d).textContent = n ? `${n} of 4 steps run by themselves` : 'Everything is back on your desk'; }));

  /* recordings of the websites: they play while on screen and Motion is on */
  $$('[data-film]').forEach((f) => {
    const v = $('video', f); let on = false; if (navigator.connection && navigator.connection.saveData) return;
    const set = () => { if (on && moving() && !document.hidden) v.play().catch(() => {}); else { v.pause(); if (!moving()) f.classList.remove('plays'); } };
    v.addEventListener('playing', () => f.classList.add('plays')); seen(f, (x) => { on = x; set(); }, { threshold: .3 }); addEventListener('iz:motion', set); document.addEventListener('visibilitychange', set);
  });

  /* showreel */
  $$('[data-reel]').forEach((f) => {
    const v = $('video', f), p = $('[data-play]', f), s = $('[data-sound]', f); let user = false;
    const lab = () => { p.textContent = v.paused ? 'Play' : 'Pause'; }; v.addEventListener('play', lab); v.addEventListener('pause', lab); lab();
    seen(f, (x) => { if (!x) v.pause(); else if (moving() && !user) v.play().catch(() => {}); }, { threshold: .35 });
    p.addEventListener('click', () => { user = !v.paused; v.paused ? v.play().catch(() => {}) : v.pause(); });
    s.addEventListener('click', () => { v.muted = !v.muted; s.setAttribute('aria-pressed', !v.muted); s.textContent = v.muted ? 'Sound on' : 'Sound off'; if (!v.muted) v.play().catch(() => {}); });
  });

  /* Budapest time */
  const ck = $('[data-clock]'); if (ck) { const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Budapest' }), u = () => { ck.textContent = `Local time ${f.format(new Date())}`; }; u(); setInterval(u, 20000); }

  /* contact form */
  const form = $('[data-contact]');
  if (form) {
    const want = new URLSearchParams(location.search).get('plan'), plan = form.elements.plan, msg = $('[data-msg]', form), btn = $('[type=submit]', form);
    if (want && [...plan.options].some((o) => o.value === want)) plan.value = want;
    const bad = (k, t) => { const f = form.elements[k]; if (!f) return; f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', k + '-e'); const p = document.createElement('p'); p.className = 'err'; p.id = k + '-e'; p.textContent = t; f.after(p); };
    const say = (t) => { msg.dataset.bad = ''; msg.textContent = t; };
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); $$('.err', form).forEach((n) => n.remove()); $$('[aria-invalid]', form).forEach((n) => { n.removeAttribute('aria-invalid'); n.removeAttribute('aria-describedby'); }); msg.textContent = ''; delete msg.dataset.bad;
      const d = Object.fromEntries(new FormData(form)); d.plan = plan.value ? plan.selectedOptions[0].text : '';
      const er = {}; if (d.name.trim().length < 2) er.name = 'Add your name.'; if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) er.email = 'Check the email address.'; if (!d.business) er.business = 'Choose the closest one.'; if (d.message.trim().length < 20) er.message = 'Write at least a sentence, so we can answer properly.';
      if (Object.keys(er).length) { for (const k in er) bad(k, er[k]); $('[aria-invalid]', form).focus(); return; }
      btn.disabled = true; btn.textContent = 'Sending…';
      try {
        const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }), j = await r.json().catch(() => ({}));
        if (j.ok) { form.innerHTML = '<div class="sent is-on" tabindex="-1"><i class="sw" aria-hidden="true"></i><h2>Your message is in.</h2><p>Zakaria will reply from hello@iziker.com.</p></div>'; form.firstChild.focus(); return; }
        for (const k in j.errors || {}) bad(k, j.errors[k]); say(j.error || 'The message could not be sent. Try again, or email hello@iziker.com.');
      } catch { say('No connection. Try again, or email hello@iziker.com.'); }
      btn.disabled = false; btn.textContent = 'Send message';
    });
  }

  /* reactive footer: switches that fall, stack, and can be grabbed, thrown and tapped on */
  const cv = $('[data-pile]');
  if (cv) {
    const box = cv.parentElement, g = cv.getContext('2d'), word = $('.foot-word');
    const L = ['Branding', 'Websites', 'Motion', 'Automation', 'Systems', 'SEO', 'Replies', 'Design', 'Invoices', 'Logo', 'Reminders', 'iziker', '', '', '', ''];
    const C = [['#D4AF37', '#0B0B0B', '#F4F2EE'], ['#F4F2EE', '#0B0B0B', '#D4AF37'], ['#1D45E0', '#FFFFFF', '#C8FF2E'], ['#2E2E33', '#F4F2EE', '#D4AF37']];
    let W = 0, H = 0, R = 0, B = [], raf = 0, vis = false, hold = null, m = { x: -999, y: -999, vx: 0, vy: 0 }, still = 0, lit = 0;
    const build = () => {
      const w = box.clientWidth, h = box.clientHeight; if (w === W && h === H) return; const first = !B.length, k = W ? w / W : 1; W = w; H = h;
      const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      R = Math.max(19, Math.min(34, W * .024)); g.font = `800 ${R * .86}px Syne`;
      if (first) B = L.slice(0, W < 700 ? 10 : 16).map((t, i) => ({ t, c: C[i % 4], on: i % 3 === 0 ? 1 : 0, k: i % 3 === 0 ? 1 : 0, p: null }));
      B.forEach((b, i) => { b.len = b.t ? g.measureText(b.t).width + R * 1.5 : R * 1.7;
        if (b.p) { b.p.forEach((q) => { q.x *= k; q.ox = q.x; q.oy = q.y; }); return; }
        const x = R * 2 + ((i * .618) % 1) * Math.max(1, W - b.len - R * 4), y = -R * 2 - i * R * 1.6, s = (i % 2 ? 1 : -1) * R * .5; b.p = [{ x, y }, { x: x + b.len, y: y + s }].map((q) => ({ ...q, ox: q.x - s * .02, oy: q.y })); });
    };
    // closest points of two segments, as positions 0..1 along each
    const near = (a, b) => { const [p, q] = a.p, [r, s] = b.p, d1x = q.x - p.x, d1y = q.y - p.y, d2x = s.x - r.x, d2y = s.y - r.y, rx = p.x - r.x, ry = p.y - r.y, A = d1x * d1x + d1y * d1y, E = d2x * d2x + d2y * d2y, f = d2x * rx + d2y * ry, c = d1x * rx + d1y * ry, bb = d1x * d2x + d1y * d2y, den = A * E - bb * bb, cl = (v) => Math.min(1, Math.max(0, v)); let u = den > 1e-6 ? cl((bb * f - c * E) / den) : .5, v = (bb * u + f) / E; if (v < 0) { v = 0; u = cl(-c / A); } else if (v > 1) { v = 1; u = cl((bb - c) / A); } return [u, v]; };
    const push = (b, u, nx, ny, d) => { const w = 1 - u, k = d / (w * w + u * u); b.p[0].x += nx * w * k; b.p[0].y += ny * w * k; b.p[1].x += nx * u * k; b.p[1].y += ny * u * k; };
    const step = () => {
      let e = 0;
      for (const b of B) for (const q of b.p) { let vx = (q.x - q.ox) * .992, vy = (q.y - q.oy) * .992; const sp = Math.hypot(vx, vy); if (sp > 38) { vx *= 38 / sp; vy *= 38 / sp; } e = Math.max(e, sp); q.ox = q.x; q.oy = q.y; q.x += vx; q.y += vy + .5; }
      for (let it = 0; it < 7; it++) {
        if (hold) { const { b, u } = hold, x = b.p[0].x * (1 - u) + b.p[1].x * u, y = b.p[0].y * (1 - u) + b.p[1].y * u; push(b, u, m.x - x, m.y - y, .35); }
        else if (m.x > -900) for (const b of B) { const [p, q] = b.p, dx = q.x - p.x, dy = q.y - p.y, u = Math.min(1, Math.max(0, ((m.x - p.x) * dx + (m.y - p.y) * dy) / (dx * dx + dy * dy))), nx = p.x + dx * u - m.x, ny = p.y + dy * u - m.y, D = Math.hypot(nx, ny) || 1, o = R * 1.45 - D; if (o > 0 && Math.hypot(m.vx, m.vy) > 1.5) push(b, u, nx / D, ny / D, o * .28); }
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], [u, v] = near(a, b), ax = a.p[0].x + (a.p[1].x - a.p[0].x) * u, ay = a.p[0].y + (a.p[1].y - a.p[0].y) * u, bx = b.p[0].x + (b.p[1].x - b.p[0].x) * v, by = b.p[0].y + (b.p[1].y - b.p[0].y) * v; let nx = ax - bx, ny = ay - by, D = Math.hypot(nx, ny); if (D > R * 2) continue; if (D < .01) { nx = 0; ny = i % 2 ? 1 : -1; D = 1; } const o = (R * 2 - D) / 2 * .8; push(a, u, nx / D, ny / D, o); push(b, v, -nx / D, -ny / D, o); }
        for (const b of B) { const [p, q] = b.p, dx = q.x - p.x, dy = q.y - p.y, D = Math.hypot(dx, dy) || 1, o = (D - b.len) / D / 2; p.x += dx * o; p.y += dy * o; q.x -= dx * o; q.y -= dy * o;
          for (const z of b.p) { if (z.x < R) z.x = R; if (z.x > W - R) z.x = W - R; if (z.y > H - R) { z.y = H - R; z.ox += (z.x - z.ox) * .12; } } }
      }
      m.vx *= .8; m.vy *= .8; return e;
    };
    const draw = () => {
      g.clearRect(0, 0, W, H); let n = 0;
      for (const b of B) { b.k += (b.on - b.k) * (moving() ? .2 : 1); n += b.on; const [p, q] = b.p, a = Math.atan2(q.y - p.y, q.x - p.x), flip = Math.abs(a) > Math.PI / 2, [bg, ink, kn] = b.c;
        g.save(); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2); g.rotate(flip ? a + Math.PI : a); g.fillStyle = bg; g.beginPath(); g.roundRect(-b.len / 2 - R, -R, b.len + R * 2, R * 2, R); g.fill();
        const l = b.len / 2, x = -l + 2 * l * b.k; g.fillStyle = kn; g.beginPath(); g.arc(x, 0, R * .66, 0, 7); g.fill();
        if (b.t) { g.fillStyle = ink; g.font = `800 ${R * .86}px Syne`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.t, R * .62 * (1 - 2 * b.k), R * .05); } g.restore(); }
      const f = n / B.length; if (f !== lit) { lit = f; word.style.setProperty('--g', f); }
    };
    const loop = () => { raf = 0; if (!vis || document.hidden) return; const e = step(); draw(); still = e < .7 && !hold && Math.abs(m.vx) + Math.abs(m.vy) < .5 && B.every((b) => Math.abs(b.on - b.k) < .01) ? still + 1 : 0; if (still < 90) go(); };
    const go = () => { if (!raf && vis) raf = requestAnimationFrame(loop); }, wake = () => { still = 0; go(); };
    const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const hit = (x, y) => { for (const b of [...B].reverse()) { const [p, q] = b.p, dx = q.x - p.x, dy = q.y - p.y, u = Math.min(1, Math.max(0, ((x - p.x) * dx + (y - p.y) * dy) / (dx * dx + dy * dy))); if (Math.hypot(p.x + dx * u - x, p.y + dy * u - y) < R) return { b, u, x, y, t: performance.now() }; } return null; };
    const settle = () => { for (let i = 0; i < 900; i++) step(); for (const b of B) for (const q of b.p) { q.ox = q.x; q.oy = q.y; } draw(); };
    cv.addEventListener('pointermove', (e) => { const [x, y] = at(e); m.vx = x - m.x; m.vy = y - m.y; if (m.x < -900) m.vx = m.vy = 0; m.x = x; m.y = y; if (moving()) wake(); });
    cv.addEventListener('pointerleave', () => { if (!hold) m.x = m.y = -999; });
    cv.addEventListener('pointerdown', (e) => { const [x, y] = at(e); hold = hit(x, y); if (!hold) return; m.x = x; m.y = y; try { cv.setPointerCapture(e.pointerId); } catch {} cv.classList.add('grab'); box.classList.add('used'); if (!moving()) { hold.b.on ^= 1; hold = null; draw(); } else wake(); });
    // while a switch is held, a finger drags it instead of scrolling the page
    cv.addEventListener('touchstart', (e) => { const t = e.changedTouches[0], [x, y] = at(t); if (hit(x, y)) e.preventDefault(); }, { passive: false });
    const drop = (e) => { if (hold && e.type === 'pointerup' && performance.now() - hold.t < 260 && Math.hypot(m.x - hold.x, m.y - hold.y) < 8) hold.b.on ^= 1; hold = null; cv.classList.remove('grab'); if (e.pointerType !== 'mouse') m.x = m.y = -999; if (moving()) wake(); };
    cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
    // built when the footer comes near the screen, not while the page is loading
    let begun = false; const begin = () => { begun = true; document.fonts.load('800 40px Syne').then(() => { build(); if (moving()) wake(); else settle(); new ResizeObserver(() => { const w = W; build(); if (w !== W) { if (moving()) wake(); else settle(); } }).observe(box); }); };
    seen(box, (v) => { vis = v; if (!v) return; if (!begun) begin(); else if (B.length && moving()) wake(); }, { rootMargin: '300px' });
    document.addEventListener('visibilitychange', () => B.length && moving() && wake()); addEventListener('iz:motion', (e) => B.length && (e.detail ? wake() : settle()));
  }
})();
