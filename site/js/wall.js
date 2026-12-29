// Hero background: a wall of small switches that works like a display. Waves of switches
// draw what the studio makes (brand, website, workflow, system). The cursor flips them; a click sends a ripple.
(() => {
  const hero = document.querySelector('[data-hero]'), cv = document.querySelector('[data-wall]'), rot = document.querySelector('[data-rot]'); if (!hero || !cv) return;
  const g = cv.getContext('2d', { alpha: false }), root = document.documentElement, moving = () => root.dataset.motion === 'on';
  const WORDS = ['brands.', 'websites.', 'workflows.', 'systems.'], F = 12, HOLD = 4200;
  let W, H, dpr, px, py, cols, rows, N, cur, tgt, at, heat, spr, maps = [], idx = 0, vis = true, raf = 0, next = 0, live = [];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), css = (c) => `rgb(${c})`;
  // sprites: flip frames for a lit (cream) switch and for a touched (gold) one
  const sprites = () => { spr = [[[23, 23, 26], [46, 46, 51], [244, 242, 238], [212, 175, 55]], [[23, 23, 26], [46, 46, 51], [212, 175, 55], [11, 11, 11]]].map(([a, ak, b, bk]) => Array.from({ length: F + 1 }, (_, i) => { const t = i / F, c = document.createElement('canvas'); c.width = Math.ceil(px * dpr); c.height = Math.ceil(py * dpr); const x = c.getContext('2d'); x.scale(c.width / px, c.height / py); x.fillStyle = '#0B0B0B'; x.fillRect(0, 0, px, py); const w = px * .8, h = py * .72, l = (px - w) / 2, y = (py - h) / 2, r = h / 2; x.fillStyle = css(mix(a, b, t)); x.beginPath(); x.roundRect(l, y, w, h, r); x.fill(); x.fillStyle = css(mix(ak, bk, t)); x.beginPath(); x.arc(l + r + (w - 2 * r) * t, py / 2, r * .68, 0, 7); x.fill(); return c; })); };
  // pictures, drawn in a 100 x 100 box
  const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  const PIC = [
    (x) => { rr(x, 0, 0, 100, 100, 23); x.globalCompositeOperation = 'destination-out'; rr(x, 17, 26, 28, 16, 8); x.save(); x.translate(15.2, 73.6); x.scale(.5, .5); x.fill(new Path2D('M6.27 -55.86H33.63V0H6.27ZM132.24 -38.76 81.97 -17.1H132.92V0H44.46V-17.1L94.39 -38.76H44.46V-55.86H132.24Z')); x.restore(); x.globalCompositeOperation = 'source-over'; },
    (x) => { rr(x, 0, 8, 100, 78, 9); x.globalCompositeOperation = 'destination-out'; x.fillRect(6, 24, 88, 56); x.globalCompositeOperation = 'source-over'; rr(x, 13, 32, 42, 9, 2); rr(x, 13, 47, 30, 6, 2); rr(x, 13, 62, 24, 11, 5); x.beginPath(); x.moveTo(58, 38); x.lineTo(58, 92); x.lineTo(70, 80); x.lineTo(78, 98); x.lineTo(87, 94); x.lineTo(79, 77); x.lineTo(96, 76); x.closePath(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 9; x.stroke(); x.globalCompositeOperation = 'source-over'; x.fill(); },
    (x) => { x.lineWidth = 7; x.beginPath(); x.moveTo(18, 20); x.lineTo(60, 20); x.quadraticCurveTo(82, 20, 82, 35); x.quadraticCurveTo(82, 50, 60, 50); x.lineTo(40, 50); x.quadraticCurveTo(18, 50, 18, 65); x.quadraticCurveTo(18, 80, 40, 80); x.lineTo(82, 80); x.stroke(); [[18, 20], [50, 50], [82, 80]].forEach(([a, b]) => { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(a, b, 19, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; x.beginPath(); x.arc(a, b, 14.5, 0, 7); x.fill(); }); },
    (x) => { rr(x, 0, 4, 46, 42, 8); rr(x, 54, 4, 46, 26, 8); rr(x, 54, 38, 46, 58, 8); rr(x, 0, 54, 46, 42, 8); x.globalCompositeOperation = 'destination-out'; [[8, 30, 8, 10], [20, 22, 8, 18], [32, 13, 8, 27]].forEach((b) => x.fillRect(...b)); [48, 60, 72, 84].forEach((y) => x.fillRect(62, y, 30, 5)); x.beginPath(); x.arc(23, 75, 12, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; },
  ];
  const setup = () => {
    W = hero.clientWidth; H = hero.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); const small = W < 760;
    px = small ? 13 : Math.max(16, W / 86); py = px * .62; cols = Math.ceil(W / px); rows = Math.ceil(H / py); N = cols * rows; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    cur = new Float32Array(N); tgt = new Uint8Array(N); at = new Float32Array(N); heat = new Float32Array(N); sprites();
    // keep the switches behind the headline dark, so the text always reads
    const hr = hero.getBoundingClientRect(), hb = hero.querySelector('h1').getBoundingClientRect(), tx = hb.right - hr.left, ty = hb.top - hr.top - py, oy = small ? 92 : 100;
    const S = Math.min(W * (small ? .74 : .4), Math.max(H * .3, ty - oy - py)), ox = small ? (W - S) / 2 : W - S - W * .06;
    maps = PIC.map((p) => { const c = document.createElement('canvas'); c.width = cols; c.height = rows; const x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(S / 100 / px, 0, 0, S / 100 / py, ox / px, oy / py); x.fillStyle = x.strokeStyle = '#fff'; p(x); const d = x.getImageData(0, 0, cols, rows).data, m = new Uint8Array(N); for (let i = 0; i < N; i++) m[i] = d[i * 4 + 3] > 120 && !((i / cols | 0) * py > ty && (i % cols) * px < tx + px) ? 1 : 0; return m; });
    maps.o = [ox + S / 2, oy + S / 2]; g.fillStyle = '#0B0B0B'; g.fillRect(0, 0, W, H); for (let i = 0; i < N; i++) put(i);
  };
  const put = (i) => { const h = heat[i] > 0, v = h ? 1 : cur[i]; g.drawImage(spr[h && !tgt[i] ? 1 : 0][Math.round(v * F)], (i % cols) * px, ((i / cols) | 0) * py, px, py); };
  const show = (k, now, from) => { idx = k; const [cx, cy] = from || maps.o, m = maps[k]; for (let i = 0; i < N; i++) { tgt[i] = m[i]; const x = (i % cols + .5) * px, y = ((i / cols | 0) + .5) * py; at[i] = moving() ? now + Math.hypot(x - cx, y - cy) * 1.15 + Math.random() * 90 : 0; if (!moving()) { cur[i] = m[i]; put(i); } } word(k); };
  const word = (k) => { if (!rot) return; const old = rot.firstElementChild, nw = document.createElement('span'); if (old.textContent === WORDS[k]) return; nw.textContent = WORDS[k]; if (!moving()) { rot.replaceChildren(nw); return; } old.className = 'gone'; setTimeout(() => { rot.replaceChildren(nw); nw.className = 'in'; }, 280); };
  const ripple = (x, y, now) => { for (let i = 0; i < N; i++) { const d = Math.hypot((i % cols + .5) * px - x, ((i / cols | 0) + .5) * py - y); if (d < Math.max(W, H) * .7) live.push([now + d * .9, i]); } };
  const touch = (x, y, r) => { const a = Math.max(0, (x - r) / px | 0), b = Math.min(cols - 1, (x + r) / px | 0), c = Math.max(0, (y - r) / py | 0), d = Math.min(rows - 1, (y + r) / py | 0); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) if (Math.hypot((i + .5) * px - x, (j + .5) * py - y) < r) { const n = j * cols + i; heat[n] = .5 + Math.random() * .5; put(n); } };
  let last = 0;
  const frame = (t) => { raf = 0; if (!vis || document.hidden || !moving()) return; const dt = Math.max(0, Math.min(.05, (t - last) / 1000)); last = t; if (t > next) { show((idx + 1) % 4, t); next = t + HOLD; }
    if (live.length) live = live.filter(([w, i]) => { if (w > t) return true; heat[i] = .22; put(i); return false; });
    const s = dt * 5.5; for (let i = 0; i < N; i++) { if (heat[i] > 0) { heat[i] -= dt; if (heat[i] <= 0) { heat[i] = 0; cur[i] = tgt[i]; put(i); } continue; } if (cur[i] !== tgt[i] && at[i] <= t) { cur[i] = tgt[i] ? Math.min(1, cur[i] + s) : Math.max(0, cur[i] - s); put(i); } } go(); };
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const start = () => { setup(); const t = performance.now(); last = t; if (moving()) { show(0, t + 150); next = t + HOLD + 400; go(); } else show(0, 0); };
  let lx = null, ly = null;
  hero.addEventListener('pointermove', (e) => { if (!moving() || e.pointerType === 'touch') return; const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, n = lx === null ? 1 : Math.min(12, Math.ceil(Math.hypot(x - lx, y - ly) / 22)); for (let k = 1; k <= n; k++) touch(lx === null ? x : lx + (x - lx) * k / n, ly === null ? y : ly + (y - ly) * k / n, W < 760 ? 26 : 40); lx = x; ly = y; });
  hero.addEventListener('pointerleave', () => { lx = ly = null; });
  hero.addEventListener('click', (e) => { if (!moving() || e.target.closest('a')) return; const r = hero.getBoundingClientRect(); ripple(e.clientX - r.left, e.clientY - r.top, performance.now()); });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { last = performance.now(); next = Math.max(next, last + 900); go(); } }).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); go(); } });
  addEventListener('iz:motion', start); let w0 = innerWidth, h0 = innerHeight; addEventListener('resize', () => { if (innerWidth === w0 && Math.abs(innerHeight - h0) < 140) return; w0 = innerWidth; h0 = innerHeight; start(); });
  start();
})();
