// Section backgrounds: one theme (the switchboard), a different drawing per section. Decoration only.
// Each is a canvas behind the content, drawn about 30 times a second and only while it is on screen.
(() => {
  const root = document.documentElement, moving = () => root.dataset.motion === 'on', TAU = Math.PI * 2;
  // first match wins, so every section gets exactly one
  const MAP = [
    ['.core-head,.side,.intro,.contact,.lost,.case-next', 'flip'], ['.panel-branding,.case-top,.about', 'tiles'], ['.panel-websites', 'pages'],
    ['.panel-automation,.svc-dark', 'wires'], ['.panel-systems,.app', 'cells'], ['.reel', 'sound'], ['.foot', 'vortex'],
    ['.prices,.faq,.case-txt,.about-v,.legal', 'waves'], ['.folio', 'waves'], ['.strip', 'tiles'], ['main>section.wrap', 'rails'],
  ];
  // same "random" numbers on every visit
  const rnd = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const pill = (g, x, y, w, h) => { g.moveTo(x + h / 2, y); g.arc(x + w - h / 2, y + h / 2, h / 2, -Math.PI / 2, Math.PI / 2); g.arc(x + h / 2, y + h / 2, h / 2, Math.PI / 2, Math.PI * 1.5); g.closePath(); };
  const dot = (g, x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };
  const line = (g, a, w = 1.5) => { g.globalAlpha = a; g.lineWidth = w; g.stroke(); };
  const fill = (g, a) => { g.globalAlpha = a; g.fill(); };

  const DRAW = {
    // small switches that flip in a wave, and under the cursor
    flip(g, { w, h, t, m, fg, hi }) {
      const on = [], off = [];
      for (let y = 18, r = 0; y < h; y += 54, r++) for (let x = r % 2 ? 50 : 12; x < w; x += 76) {
        const near = Math.hypot(x + 14 - m.x, y + 8 - m.y) < 120, k = near ? 1 : Math.max(0, Math.min(1, Math.sin(x * .005 + y * .007 - t * 1.1) * 3 - 1.4));
        (k > .5 ? on : off).push([x, y, k]);
      }
      g.beginPath(); off.concat(on).forEach(([x, y]) => pill(g, x, y, 28, 15)); g.fillStyle = fg; fill(g, .055);
      g.beginPath(); off.forEach(([x, y, k]) => dot(g, x + 7.5 + k * 13, y + 7.5, 4.5)); fill(g, .09);
      g.beginPath(); on.forEach(([x, y, k]) => dot(g, x + 7.5 + k * 13, y + 7.5, 5)); g.fillStyle = hi; fill(g, .75);
    },
    // outlines of the logo tile growing out of one point
    tiles(g, { w, h, t, m, fg }) {
      const n = 9, max = Math.hypot(w, h) * .9, cx = w * .72 + (m.x > 0 ? (m.x - w / 2) * .03 : 0), cy = h * .5 + (m.y > 0 ? (m.y - h / 2) * .03 : 0); g.strokeStyle = fg;
      for (let i = 0; i < n; i++) { const p = ((i + t * .22) % n) / n, s = 60 + p * max; g.save(); g.translate(cx, cy); g.rotate(p * .55 - .2); g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, s * .23); line(g, .17 * Math.sin(p * Math.PI), 2); g.restore(); }
    },
    // page outlines drifting up at different speeds
    pages(g, { w, h, t, fg, hi }) {
      const n = w < 760 ? 5 : 10; g.strokeStyle = fg;
      for (let i = 0; i < n; i++) {
        const s = 130 + rnd(i) * 150, ph = s * .72, x = ((i + .5) / n) * w - s / 2 + rnd(i + 9) * 60, v = 14 + rnd(i + 20) * 20, y = h - ((t * v + rnd(i + 40) * (h + ph)) % (h + ph)); g.save(); g.translate(x, y); g.rotate(Math.sin(t * .3 + i) * .05);
        g.beginPath(); g.roundRect(0, 0, s, ph, 12); g.moveTo(0, 22); g.lineTo(s, 22); g.roundRect(14, 38, s * .5, 12, 6); g.roundRect(14, 60, s * .34, 8, 4); g.roundRect(s * .64, 38, s * .27, ph - 54, 8); line(g, .13);
        g.beginPath(); dot(g, 12, 11, 3.5); pill(g, 14, ph - 28, 30, 15); g.fillStyle = hi; fill(g, .55); g.restore();
      }
    },
    // wires with a pulse running along each
    wires(g, { w, h, t, fg, hi }) {
      const n = Math.max(5, Math.round(h / 95)); g.strokeStyle = fg;
      for (let i = 0; i < n; i++) {
        const y0 = (i + .5) * h / n, pts = [[-20, y0]]; let y = y0, x = -20;
        for (let k = 0; x < w + 20; k++) { x += 110 + rnd(i * 31 + k) * 210; pts.push([x, y]); const d = (rnd(i * 17 + k * 3) - .5) * 90; if (Math.abs(d) > 18) { y = Math.max(10, Math.min(h - 10, y0 + d)); pts.push([x + 26, y]); x += 26; } }
        g.beginPath(); pts.forEach(([a, b], k) => (k ? g.lineTo(a, b) : g.moveTo(a, b))); line(g, .1);
        g.beginPath(); for (let k = 2; k < pts.length; k += 3) dot(g, pts[k][0], pts[k][1], 4); g.fillStyle = fg; fill(g, .16);
        // height of the wire at a distance along it
        const at = (q) => { for (let k = 1; k < pts.length; k++) if (q <= pts[k][0]) { const [a, b] = pts[k - 1], [c, d] = pts[k]; return b + (d - b) * Math.max(0, (q - a) / (c - a || 1)); } return y; };
        const px = ((t * (90 + rnd(i) * 90) + rnd(i + 5) * w) % (w + 300)) - 100;
        g.fillStyle = hi; for (let k = 0; k < 14; k++) { const q = px - k * 7; if (q < -20) break; g.beginPath(); dot(g, q, at(q), k ? 2.4 : 5); fill(g, (k ? .5 : .95) * (1 - k / 14)); }
      }
    },
    // a board of cells lighting up
    cells(g, { w, h, t, m, fg }) {
      const s = w < 760 ? 58 : 78, gap = 8, lit = Array.from({ length: 10 }, () => []); g.fillStyle = fg;
      for (let y = 0, r = 0; y < h; y += s, r++) for (let x = 0, c = 0; x < w; x += s, c++) {
        const near = Math.max(0, 1 - Math.hypot(x + s / 2 - m.x, y + s / 2 - m.y) / 190), k = Math.max(0, Math.sin(t * (.5 + rnd(r * 53 + c) * .9) + rnd(r * 7 + c * 13) * TAU) - .35) / .65;
        lit[Math.min(9, Math.round((k * .06 + near * .1) * 60))].push(x, y);
      }
      // ten brightness steps, one fill each
      lit.forEach((l, i) => { if (!l.length) return; g.beginPath(); for (let n = 0; n < l.length; n += 2) g.roundRect(l[n] + gap / 2, l[n + 1] + gap / 2, s - gap, s - gap, 13); fill(g, .022 + i / 60); });
    },
    // long switches sliding on their rails
    rails(g, { w, h, t, fg, hi }) {
      for (let i = 0, y = 40, H = 34; y < h; y += 116, i++) {
        const L = w * (.3 + rnd(i) * .45), x = rnd(i + 8) * (w - L), k = .5 - .5 * Math.cos(t * (.25 + rnd(i + 3) * .3) + i * 1.7), kx = x + H / 2 + k * (L - H);
        g.beginPath(); pill(g, x, y, L, H); g.strokeStyle = fg; line(g, .1); g.beginPath(); pill(g, x, y, kx - x + H / 2, H); g.fillStyle = hi; fill(g, .1); g.beginPath(); dot(g, kx, y + H / 2, H * .34); fill(g, .5);
      }
    },
    // the showreel's sound
    sound(g, { w, h, t, m, fg, hi }) {
      for (let x = 6, i = 0; x < w; x += 26, i++) {
        const near = Math.max(0, 1 - Math.abs(x - m.x) / 160), a = Math.abs(Math.sin(i * .21 + t * 1.3) * .5 + Math.sin(i * .47 - t * 1.9) * .3 + Math.sin(i * .09 + t * .6) * .4), b = 14 + (a * .3 + near * .16) * h, gold = i % 9 === 4;
        g.beginPath(); g.roundRect(x, h * .5 - b, 12, b * 2, 6); g.fillStyle = gold ? hi : fg; fill(g, gold ? .2 : .055);
      }
    },
    // slow lines, like the wave between sections
    waves(g, { w, h, t, m, hi }) {
      g.strokeStyle = hi;
      for (let i = 0, n = 11; i < n; i++) {
        const y0 = h * (.06 + i / n), A = 26 + i * 3; g.beginPath();
        for (let x = -10; x <= w + 30; x += 30) { const pull = m.x > 0 ? 26 * Math.exp(-((x - m.x) ** 2) / 26000 - ((y0 - m.y) ** 2) / 30000) * (y0 > m.y ? 1 : -1) : 0, y = y0 + Math.sin(x * .0042 + t * .5 + i * .42) * A + Math.sin(x * .0016 - t * .32 + i) * A * .8 + pull; if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); }
        line(g, .34);
      }
    },
    // the gold whirl of the first iziker home page
    vortex(g, { w, h, t, m, hi }) {
      const cx = w * .5 + (m.x > 0 ? (m.x - w / 2) * .06 : 0), cy = h * .42, n = w < 760 ? 70 : 150, R = Math.hypot(w, h) * .56; g.strokeStyle = hi; g.lineCap = 'round';
      for (let i = 0; i < n; i++) { const r = 60 + Math.sqrt(rnd(i)) * R, a = rnd(i + 300) * TAU + t * 42 / (r + 60), len = .1 + rnd(i + 90) * .12; g.beginPath(); g.ellipse(cx, cy, r, r * .52, -.12, a, a + len); line(g, .1 + rnd(i + 600) * .34 * (.6 + .4 * Math.sin(t + i)), 1.6); }
    },
  };

  const all = [], done = new Set();
  // the drawing fades out around text, so nothing sits behind the words
  const TEXT = '.side-apps a,.chips li,h1,h2,h3,p,label,.checks,.card-cap,.more,.steps,.rows,dl,summary,.foot-cols>div,.foot-end,.legal>*';
  const measure = (b) => { const o = b.box.getBoundingClientRect(), k = o.width / b.box.offsetWidth || 1; b.quiet = [...b.el.querySelectorAll(TEXT)].filter((n) => !n.closest('.demo,.plan,.sent,.vh')).map((n) => { const r = n.getBoundingClientRect(); return [(r.left - o.left) / k, (r.top - o.top) / k, r.width / k, r.height / k]; }).filter((q) => q[2] > 4); };
  const draw = (b) => {
    if (!b.w) return; const g = b.g; g.clearRect(0, 0, b.w, b.h); DRAW[b.kind](g, b);
    const now = performance.now(); if (!b.quiet || now - b.at > 1500) { measure(b); b.at = now; }
    // three steps instead of a blur: a blur this large is slow to paint
    const y = b.cv.offsetTop; g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    for (const [pad, a] of [[22, .3], [14, .45], [7, .7]]) { g.beginPath(); for (const [x, c, e, f] of b.quiet) if (c + f > y && c < y + b.h) g.rect(x - pad, c - y - pad * .6, e + pad * 2, f + pad * 1.2); fill(g, a); }
    g.restore();
  };
  let raf = 0, last = 0, rolled = 0;
  const go = () => { if (!raf && moving()) raf = requestAnimationFrame(frame); };
  let turn = 0;
  // the big panels stay in place under the next one: a covered panel is not drawn
  const hidden = (b) => { const n = b.el.classList.contains('panel') && b.el.nextElementSibling; return n && n.classList.contains('panel') && n.getBoundingClientRect().top < innerHeight * .12; };
  function frame(now) {
    raf = 0; if (!moving() || document.hidden || !all.some((b) => b.on)) return;
    const rolling = now - rolled < 150;
    if (now - last > (rolling ? 50 : 30)) {
      last = now; let list = all.filter((b) => b.on && !hidden(b)); if (rolling && list.length) list = [list[turn++ % list.length]]; // scrolling comes first: one drawing at a time
      list.forEach((b) => { b.t += Math.min(.15, (now - (b.drawn || now)) / 1000); b.drawn = now; draw(b); });
    }
    go();
  }
  const see = new IntersectionObserver((es) => { es.forEach((e) => { const b = all.find((x) => x.box === e.target); b.on = e.isIntersecting; if (b.on) draw(b); }); go(); }, { rootMargin: '40px' });
  const size = new ResizeObserver((es) => es.forEach((e) => {
    const b = all.find((x) => x.cv === e.target), d = 1, { width: w, height: h } = e.contentRect; if (!w || (w === b.w && h === b.h)) return;
    b.w = w; b.h = h; b.cv.width = w * d; b.cv.height = h * d; b.g.setTransform(d, 0, 0, d, 0, 0); if (b.on) draw(b);
  }));
  const isLight = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map(Number); return r * .3 + g * .6 + b * .1 < 128; }; // dark text means a light section
  MAP.forEach(([sel, kind]) => document.querySelectorAll(sel).forEach((el) => {
    if (done.has(el)) return; done.add(el);
    const box = document.createElement('div'), cv = document.createElement('canvas'), fg = getComputedStyle(el).color; box.className = 'bg'; box.setAttribute('aria-hidden', 'true'); box.append(cv); el.append(box); el.classList.add('has-bg');
    all.push({ el, box, cv, g: cv.getContext('2d'), kind, w: 0, h: 0, t: 5 + rnd(all.length + 1) * 40, m: { x: -9999, y: -9999 }, fg, hi: el.matches('.reel') ? fg : isLight(fg) ? '#C49A22' : '#D4AF37', on: false }); see.observe(box); size.observe(cv);
  }));
  const follow = (cx, cy) => all.forEach((b) => { if (!b.on) return; const r = b.cv.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, inside = x > 0 && y > 0 && x < r.width && y < r.height; b.m.x = inside ? x : -9999; b.m.y = inside ? y : -9999; });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') follow(e.clientX, e.clientY); }, { passive: true });
  for (const k of ['touchstart', 'touchmove']) addEventListener(k, (e) => follow(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  for (const k of ['touchend', 'touchcancel']) addEventListener(k, () => follow(-9999, -9999), { passive: true });
  addEventListener('scroll', () => { rolled = performance.now(); }, { passive: true });
  document.addEventListener('visibilitychange', go); addEventListener('iz:motion', go);
})();
