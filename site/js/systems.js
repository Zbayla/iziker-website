// Systems: six parts of a business wired to one app. The part nearest to the cursor (or finger) switches on,
// its wire lights up and the phone shows its real screen. Left alone, it goes round by itself.
(() => {
  const root = document.documentElement, moving = () => root.dataset.motion === 'on';
  document.querySelectorAll('[data-sys]').forEach((el) => {
    const cv = el.querySelector('canvas'), g = cv.getContext('2d'), phone = el.querySelector('.sys-p'), shots = [...phone.querySelectorAll('img')];
    const mods = [...el.querySelectorAll('.sys-m')].map((b, i) => ({ b, i, left: i < 3, x: 0, y: 0, ox: 0, oy: 0, lit: 0 }));
    let W = 0, H = 0, P = null, on = 0, m = null, hold = 0, turn = 0, vis = false, raf = 0, last = 0, t = 0, tx = 0, ty = 0, trail = [];
    const size = () => {
      W = el.clientWidth; H = el.clientHeight; if (!W) return; const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      P = { x: phone.offsetLeft, y: phone.offsetTop, w: phone.offsetWidth, h: phone.offsetHeight };
      mods.forEach((q) => { q.x = q.b.offsetLeft; q.y = q.b.offsetTop; q.w = q.b.offsetWidth; q.h = q.b.offsetHeight; }); draw();
    };
    const pick = (i) => { if (i === on) return; const was = on; on = i; mods.forEach((q) => q.b.setAttribute('aria-pressed', q.i === i)); shots.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('was', k === was); }); if (!moving()) { mods.forEach((q) => { q.lit = +(q.i === i); }); draw(); } };
    // the wire from a part to the phone; it bends towards the cursor
    const wire = (q) => {
      const x1 = q.x + q.ox + (q.left ? q.w : 0), y1 = q.y + q.oy + q.h / 2, x2 = q.left ? P.x : P.x + P.w, y2 = P.y + P.h * (.28 + .22 * (q.i % 3)), mx = (x1 + x2) / 2; let bx = 0, by = 0;
      if (m) { const dx = m.x - mx, dy = m.y - (y1 + y2) / 2, k = Math.exp(-(dx * dx + dy * dy) / 26000); bx = dx * k * .5; by = dy * k * .7; }
      return [x1, y1, mx + bx, y1 + by, mx + bx, y2 + by, x2, y2];
    };
    const at = (c, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; return [a * c[0] + b * c[2] + d * c[4] + e * c[6], a * c[1] + b * c[3] + d * c[5] + e * c[7]]; };
    function draw() {
      if (!P) return; g.clearRect(0, 0, W, H); g.lineCap = 'round';
      if (m && moving()) { // rings around the cursor, and a spark to the part it switched on
        for (let i = 0; i < 3; i++) { const u = (t * .55 + i / 3) % 1; g.globalAlpha = (1 - u) * .5; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(m.x, m.y, 8 + u * 74, 0, 7); g.stroke(); }
        const q = mods[on], ex = q.x + q.ox + q.w / 2, ey = q.y + q.oy + q.h / 2, n = 9; g.globalAlpha = .9; g.strokeStyle = '#D4AF37'; g.lineWidth = 2; g.beginPath(); g.moveTo(m.x, m.y);
        for (let i = 1; i < n; i++) { const u = i / n, s = Math.sin(u * Math.PI) * 9; g.lineTo(m.x + (ex - m.x) * u + Math.sin(t * 31 + i * 5) * s, m.y + (ey - m.y) * u + Math.cos(t * 27 + i * 7) * s); } g.lineTo(ex, ey); g.stroke();
        trail.forEach(([x, y], i) => { g.globalAlpha = i / trail.length * .8; g.fillStyle = '#D4AF37'; g.beginPath(); g.arc(x, y, 1 + i / trail.length * 5, 0, 7); g.fill(); });
      }
      mods.forEach((q) => {
        const c = wire(q); g.beginPath(); g.moveTo(c[0], c[1]); g.bezierCurveTo(...c.slice(2)); g.globalAlpha = .35; g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
        if (q.lit > .01) { g.globalAlpha = q.lit; g.strokeStyle = '#D4AF37'; g.lineWidth = 2 + q.lit * 2.5; g.stroke(); }
        const n = q.lit > .5 ? 3 : 1; for (let k = 0; k < n; k++) { const u = ((t * (q.lit > .5 ? .9 : .28) + k / n + q.i * .37) % 1), [x, y] = at(c, q.i % 2 ? u : 1 - u); g.globalAlpha = .55 + q.lit * .45; g.fillStyle = q.lit > .5 ? '#F4E7B5' : '#fff'; g.beginPath(); g.arc(x, y, 3 + q.lit * 2.5, 0, 7); g.fill(); }
        g.globalAlpha = 1; g.fillStyle = q.lit > .5 ? '#D4AF37' : '#fff'; g.beginPath(); g.arc(c[6], c[7], 5, 0, 7); g.arc(c[0], c[1], 5, 0, 7); g.fill();
      }); g.globalAlpha = 1;
    }
    function frame(now) {
      raf = 0; if (!vis || document.hidden || !moving()) return; const dt = Math.min(.05, (now - last) / 1000), e = 1 - Math.exp(-dt * 9); last = now; t += dt;
      if (m) { trail.push([m.x, m.y]); if (trail.length > 14) trail.shift(); } else trail = [];
      if (!m && now > hold && now > turn) { pick((on + 1) % mods.length); turn = now + 2300; }
      mods.forEach((q) => { // parts lean towards the cursor
        let wx = Math.sin(t * .9 + q.i * 1.9) * 3, wy = Math.cos(t * .8 + q.i * 1.3) * 5; if (m) { const dx = m.x - q.x - q.w / 2, dy = m.y - q.y - q.h / 2, k = 16 * Math.exp(-(dx * dx + dy * dy) / 60000), l = Math.hypot(dx, dy) || 1; wx += dx / l * k; wy += dy / l * k; }
        q.ox += (wx - q.ox) * e; q.oy += (wy - q.oy) * e; q.lit += ((q.i === on ? 1 : 0) - q.lit) * e; q.b.style.transform = `translate(${q.ox.toFixed(1)}px,${q.oy.toFixed(1)}px)`;
      });
      const nx = m ? (m.x / W - .5) * 2 : Math.sin(t * .6) * .3, ny = m ? (m.y / H - .5) * 2 : Math.cos(t * .5) * .25; tx += (nx - tx) * e; ty += (ny - ty) * e;
      phone.style.transform = `perspective(1000px) rotateY(${(tx * 20).toFixed(2)}deg) rotateX(${(-ty * 13).toFixed(2)}deg)`; draw(); go();
    }
    const go = () => { if (!raf && vis && moving()) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const follow = (cx, cy) => { const r = el.getBoundingClientRect(); m = { x: cx - r.left, y: cy - r.top }; let best = on, bd = 1e9; mods.forEach((q) => { const d = Math.hypot(m.x - q.x - q.w / 2, m.y - q.y - q.h / 2) - (q.i === on ? 14 : 0); if (d < bd) { bd = d; best = q.i; } }); pick(best); go(); };
    const leave = () => { m = null; turn = performance.now() + 2300; };
    el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') follow(e.clientX, e.clientY); }, { passive: true }); el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') leave(); });
    for (const k of ['touchstart', 'touchmove']) el.addEventListener(k, (e) => follow(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    for (const k of ['touchend', 'touchcancel']) el.addEventListener(k, () => { leave(); hold = performance.now() + 5000; }, { passive: true });
    mods.forEach((q) => { q.b.addEventListener('click', () => { pick(q.i); hold = performance.now() + 6000; }); q.b.addEventListener('focus', () => { if (q.b.matches(':focus-visible')) { pick(q.i); hold = performance.now() + 6000; } }); });
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { turn = performance.now() + 1600; size(); go(); } }, { threshold: .1 }).observe(el);
    new ResizeObserver(size).observe(el); document.addEventListener('visibilitychange', go);
    addEventListener('iz:motion', (e) => { if (e.detail) { go(); return; } m = null; mods.forEach((q) => { q.ox = q.oy = 0; q.lit = +(q.i === on); q.b.style.transform = ''; }); phone.style.transform = ''; draw(); });
    // the hidden screens never count as visible, so the browser would not load them by itself
    new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { shots.forEach((s) => { s.loading = 'eager'; }); ob.disconnect(); } }, { rootMargin: '900px' }).observe(el);
    mods[0].lit = 1;
  });
})();
