// Portfolio: a ball of real screenshots you can turn, and strips of pictures that slide with the page.
// The list of projects next to the ball is plain links, so everything works without this file.
(() => {
  const root = document.documentElement, moving = () => root.dataset.motion === 'on', TAU = Math.PI * 2, clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  /* the ball */
  document.querySelectorAll('[data-ball]').forEach((el) => {
    const work = JSON.parse(el.dataset.ball), n = work.length, step = TAU / n, rows = [...el.parentElement.querySelectorAll('.ball-l li')];
    const ball = document.createElement('div'); ball.className = 'ball-s'; el.append(ball);
    // [picture, turn from the project's own direction, height on the ball, phone]
    const SPOTS = [['-1', 0, 0], ['-m', .5, .04, 1], ['-2', .25, .66], ['-3', -.25, -.66], ['-m2', .76, .64, 1], ['-m', .24, -.62, 1], ['-1', .5, 1.2]];
    let items = [], R = 0, yaw = 0, pitch = -.08, vy = 0, on = -1, held = -1, aim = null, grow = 0, vis = false, raf = 0, last = 0, drag = null, px = 0, py = 0, over = false, moved = 0;
    // the project in front plays a recording of its website on its main picture
    const reels = [], thrift = navigator.connection && navigator.connection.saveData; let playing = -1, wait = 0;
    const show = () => {
      const want = vis && moving() && !document.hidden && !thrift ? on : -1; if (want === playing) return; playing = want; clearTimeout(wait);
      reels.forEach((v, i) => { if (v && i !== want) { v.pause(); v.parentElement.classList.remove('plays'); } });
      if (want < 0) return;
      wait = setTimeout(() => { // names passed over quickly do not start a download
        let v = reels[want]; const at = items.find((t) => t.p === want && !t.k); if (!at) { playing = -1; return; }
        if (!v) { v = reels[want] = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.tabIndex = -1; v.src = `/films/work-${work[want].i}.mp4`; v.addEventListener('playing', () => { if (playing === want) at.a.classList.add('plays'); }); at.a.append(v); }
        v.play().catch(() => {});
      }, 260);
    };
    const make = () => {
      if (items.length) return;
      work.forEach((w, p) => SPOTS.forEach(([pic, turn, lat, ph], k) => {
        if (k === 6 && p % 2) return; if (pic === '-m2' && w.one) pic = '-m';
        const a = document.createElement('a'), im = new Image(); a.href = w.u; a.dataset.name = w.t; a.tabIndex = -1; a.draggable = im.draggable = false; a.className = ph ? 'b-ph' : ''; im.alt = ''; im.decoding = 'async';
        im.onload = () => a.classList.add('ok'); im.src = `/img/work/${w.i}${pic}-s.webp`; a.append(im); ball.append(a);
        items.push({ a, p, k, lon: (p + turn) * step, lat, o: -1 });
      })); size();
    };
    const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w) return; R = Math.min(w * .47, h * .5); el.style.setProperty('--R', `${R}px`); items.forEach((t) => { t.a.style.transform = `translate(-50%,-50%) rotateY(${t.lon}rad) rotateX(${t.lat}rad) translateZ(${R}px)`; }); draw(); };
    const front = () => ((Math.round(-yaw / step) % n) + n) % n;
    function draw() {
      const e = 1 - (1 - grow) ** 3; ball.style.transform = `scale(${.55 + e * .45}) rotateX(${pitch}rad) rotateY(${yaw - (1 - e) * 2.4}rad)`;
      const f = held >= 0 ? held : front(); if (f !== on) { on = f; rows.forEach((r, i) => r.classList.toggle('is-on', i === f)); show(); }
      items.forEach((t) => { // pictures at the back are darker, and so are the other projects while one is chosen
        const z = Math.cos(t.lat) * Math.cos(t.lon + yaw) * Math.cos(pitch) - Math.sin(t.lat) * Math.sin(pitch), o = Math.round(clamp(.62 + z * .62, .16, 1) * (held >= 0 && t.p !== held ? .35 : 1) * 25) / 25;
        if (o !== t.o) { t.o = o; t.a.style.opacity = o; t.a.style.pointerEvents = z > .25 ? '' : 'none'; }
      });
    }
    const near = (i) => { const a = -i * step; return a + Math.round((yaw - a) / TAU) * TAU; }; // shortest way round
    function frame(now) {
      raf = 0; if (!vis || document.hidden || !moving()) return; const dt = clamp((now - last) / 1000, 0, .05); last = now; grow = Math.min(1, grow + dt / 1.5);
      if (aim !== null) { const k = 1 - Math.exp(-dt * 6); yaw += (aim - yaw) * k; pitch -= pitch * k; vy = 0; }
      else if (!drag) { const want = over ? px * -.55 : .16; vy += (want - vy) * (1 - Math.exp(-dt * 1.6)); yaw += vy * dt; pitch += ((over ? py * -.42 : -.08) - pitch) * (1 - Math.exp(-dt * 3)); }
      draw(); go();
    }
    function go() { if (!raf && vis && moving()) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    const still = () => { if (!moving()) { grow = 1; draw(); } };
    new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { make(); ob.disconnect(); } }, { rootMargin: '700px' }).observe(el);
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { make(); still(); go(); } show(); }, { threshold: .12 }).observe(el);
    new ResizeObserver(size).observe(el); addEventListener('iz:motion', () => { still(); go(); show(); }); document.addEventListener('visibilitychange', () => { go(); show(); });

    // drag with a mouse or a finger; up and down on a phone still scrolls the page
    el.addEventListener('dragstart', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, t: e.timeStamp }; moved = 0; vy = 0; aim = null; el.classList.add('grab'); });
    addEventListener('pointermove', (e) => {
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, dt = Math.max(8, e.timeStamp - drag.t); drag = { x: e.clientX, y: e.clientY, t: e.timeStamp }; moved += Math.abs(dx) + Math.abs(dy);
      yaw += dx / R * .9; pitch = clamp(pitch - dy / R * .6, -.6, .6); vy = clamp(dx / R * .9 / dt * 1000, -7, 7); draw();
    }, { passive: true });
    const drop = () => { if (!drag) return; drag = null; el.classList.remove('grab'); go(); };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    el.addEventListener('click', (e) => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } }, true);
    el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(); over = true; px = (e.clientX - r.left) / r.width * 2 - 1; py = (e.clientY - r.top) / r.height * 2 - 1; }, { passive: true });
    el.addEventListener('pointerleave', () => { over = false; });
    // scrolling the page turns it too
    let sy = scrollY; addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; if (vis && moving() && aim === null && !drag) yaw += clamp(d, -80, 80) * .0011; }, { passive: true });
    // choosing a name turns its pictures to the front
    rows.forEach((r, i) => {
      const pick = () => { make(); held = i; aim = near(i); if (!moving()) { yaw = aim; draw(); } go(); }, free = () => { if (held !== i) return; held = -1; aim = null; if (!moving()) draw(); };
      r.addEventListener('pointerenter', pick); r.addEventListener('pointerleave', free); r.addEventListener('focusin', pick); r.addEventListener('focusout', free);
    });
  });

  /* strips: they slide as the page scrolls, and can be pulled sideways */
  const strips = [...document.querySelectorAll('.strip')].map((el, i) => ({ el, v: el.querySelector('.strip-v'), r: el.querySelector('.strip-r'), dir: i % 2 ? -1 : 1, pull: 0, max: 0 }));
  if (!strips.length) return;
  let ask = 0;
  const place = () => {
    ask = 0; const vh = innerHeight, at = strips.map((s) => s.el.getBoundingClientRect());
    strips.forEach((s, i) => { const r = at[i]; if (r.bottom < 0 || r.top > vh) return; const p = moving() ? clamp((vh - r.top) / (vh + r.height), 0, 1) : 0, base = (s.dir > 0 ? p : 1 - p) * s.max; s.pull = clamp(s.pull, base - s.max, base); s.r.style.transform = `translate3d(${s.pull - base}px,0,0)`; });
  };
  const soon = () => { if (!ask) ask = requestAnimationFrame(place); };
  const measure = () => { strips.forEach((s) => { s.max = Math.max(0, s.r.scrollWidth - s.v.clientWidth); }); soon(); };
  strips.forEach((s) => {
    let d = null, far = 0;
    s.v.addEventListener('dragstart', (e) => e.preventDefault());
    s.v.addEventListener('pointerdown', (e) => { if (!e.button) { d = e.clientX; far = 0; } });
    addEventListener('pointermove', (e) => { if (d === null) return; const k = e.clientX - d; d = e.clientX; far += Math.abs(k); s.pull += k; soon(); }, { passive: true });
    const end = () => { d = null; }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
    s.el.addEventListener('click', (e) => { if (far > 8) { e.preventDefault(); e.stopPropagation(); far = 0; } }, true);
  });
  addEventListener('scroll', soon, { passive: true }); addEventListener('resize', measure); addEventListener('load', measure); addEventListener('iz:motion', soon); new ResizeObserver(measure).observe(strips[0].r); measure();
})();
