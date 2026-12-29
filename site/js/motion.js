// Motion for the whole site: section changes, page curtain, buttons, links and pictures.
// Everything is visible without this file. The Motion switch and reduced-motion settings turn it off.
(() => {
  const root = document.documentElement, $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const moving = () => root.dataset.motion === 'on', mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (n) => Math.max(0, Math.min(1, n));

  /* things that arrive: lists rise, ticks are drawn, pictures are uncovered */
  const pics = $$('.card-stage,.demo-web,.case-hero,.case-shots>span,.reel-v,.app-ph .phone,.app-film,.about-m');
  const ups = $$('.checks li,.rows li,.plan,.steps li,.chips li,.side-apps a,.flow-b,.foot-cols>div,.svc>h3,.case-txt>*');
  const show = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('off'); show.unobserve(e.target); } }), { rootMargin: '0px 0px -7% 0px' });
  const low = [...pics, ...ups].filter((n) => n.getBoundingClientRect().top > innerHeight * .9);
  pics.forEach((n) => n.classList.add('pic'));
  ups.forEach((n) => { n.classList.add('up'); n.style.setProperty('--d', Math.min(7, [...n.parentElement.children].indexOf(n))); });
  if (moving()) low.forEach((n) => { n.classList.add('off'); if (!pics.includes(n)) show.observe(n); }); // pictures: see scrub, a clipped one is never "on screen" for the observer

  /* section changes, tied to the scroll position */
  const NS = 'http://www.w3.org/2000/svg', hero = document.querySelector('.hero'), panels = $$('.panel');
  const add = (o, name, tag = 'div') => { const s = tag === 'svg' ? document.createElementNS(NS, 'svg') : document.createElement(tag); s.setAttribute('class', name); s.setAttribute('aria-hidden', 'true'); s.style.display = 'none'; o.el.append(s); o.n = s; return s; };
  const fx = $$('[data-fx]').map((el) => {
    const o = { el, kind: el.dataset.fx, p: -1 };
    if (o.kind === 'wave') { const s = add(o, 'fx-wave', 'svg'); s.setAttribute('viewBox', '0 0 1440 320'); s.setAttribute('preserveAspectRatio', 'none'); s.append(o.a = document.createElementNS(NS, 'path'), o.b = document.createElementNS(NS, 'path')); }
    if (o.kind === 'slats') { const s = add(o, 'fx-slats'); s.innerHTML = '<i></i>'.repeat(9); o.bars = [...s.children]; }
    if (o.kind === 'stairs') { const s = add(o, 'fx-stairs'); s.innerHTML = '<i></i>'.repeat(innerWidth < 760 ? 6 : 12); o.bars = [...s.children]; }
    if (o.kind === 'rail') { const s = add(o, 'fx-rail'); s.innerHTML = '<i></i><b></b>'; [o.a, o.b] = s.children; }
    if (o.kind === 'pills') { const s = add(o, 'fx-pills'); o.cols = innerWidth < 760 ? 6 : 14; s.style.setProperty('--n', o.cols); s.innerHTML = '<i></i>'.repeat(o.cols * 3); o.bars = [...s.children]; }
    if (o.kind === 'sweep') add(o, 'fx-sweep');
    return o;
  });
  const paint = (o, p) => {
    if (p === o.p) return;
    o.p = p; const live = p > 0 && p < 1;
    if (o.n) o.n.style.display = live ? '' : 'none';
    if (o.kind === 'zoom') { o.el.style.clipPath = live ? `inset(${(1 - p) * 9}vh ${(1 - p) * 15}% 0 round ${(1 - p) * 60}px)` : ''; return; }
    if (!live) return;
    if (o.kind === 'wave') {
      const h = Math.sin(p * Math.PI) * 250, s = p * 480, y = 320 - h, r = Math.round;
      const edge = `M0,${r(y)} C${r(240 + s)},${r(Math.max(4, y - 90))} ${r(1000 - s * .4)},${r(Math.min(320, y + h * .7))} 1440,${r(Math.min(320, y + h * .25))}`;
      o.a.setAttribute('d', edge + ' L1440,322 L0,322 Z'); o.b.setAttribute('d', edge);
    }
    if (o.kind === 'slats') o.bars.forEach((b, i) => { b.style.transform = `scaleY(${1 - clamp((p - i / 9 * .5) / .5)})`; });
    // columns lift one after the other, like stairs
    if (o.kind === 'stairs') o.bars.forEach((b, i) => { b.style.transform = `scaleY(${1 - clamp((p - i / o.bars.length * .5) / .5)})`; });
    // one long switch between the sections: scrolling turns it on
    if (o.kind === 'rail') { const k = clamp((p - .12) / .6), q = k * k * (3 - 2 * k); o.n.style.opacity = clamp(p * 9) * clamp((1 - p) * 6); o.a.style.clipPath = `inset(0 calc((100% - var(--h)) * ${1 - q}) 0 0 round 99px)`; o.b.style.transform = `translateX(calc((var(--w) - var(--h)) * ${q}))`; }
    // a crowd of switches runs across
    if (o.kind === 'pills') o.bars.forEach((b, i) => { const x = i % o.cols / o.cols, k = clamp((p - x * .5 - (i / o.cols | 0) * .06) / .38); b.style.transform = `scale(${Math.sin(k * Math.PI)})`; });
    if (o.kind === 'sweep') { o.n.style.opacity = Math.min(1, Math.sin(p * Math.PI) * 2.4); o.n.style.transform = `translate3d(${-160 + p * 1050}%,0,0) rotate(18deg)`; }
  };
  // the four big panels: each one leaves in its own way under the next
  const LEAVE = [
    (p) => `perspective(1400px) rotateX(${p * 9}deg) scale(${1 - p * .08})`, // folds back
    (p) => `translateX(${p * -7}%) rotate(${p * -5}deg) scale(${1 - p * .1})`, // slides off like a card
    (p) => `perspective(1200px) rotateY(${p * 16}deg) scale(${1 - p * .14})`, // turns like a door
  ];
  const seat = () => panels.forEach((n) => n.style.setProperty('--top', `${Math.min(0, root.clientHeight - n.offsetHeight)}px`));
  seat(); addEventListener('resize', seat); addEventListener('load', seat);
  let raf = 0;
  const scrub = () => {
    raf = 0; if (!moving()) return;
    // read every position first, then write, so the page is laid out once
    const vh = innerHeight, y = scrollY, end = y + vh >= root.scrollHeight - 4, hh = hero ? hero.offsetHeight : 0;
    const tops = fx.map((o) => o.el.getBoundingClientRect().top), pt = panels.map((n) => n.getBoundingClientRect().top);
    const mid = pics.map((n) => { const r = n.getBoundingClientRect(); if (r.top < vh * .94) n._seen = true; return r.bottom > 0 && r.top < vh ? (r.top + r.height / 2) / vh - .5 : null; });
    fx.forEach((o, i) => {
      // a section already on screen when the page opens: small effects start with the first scroll, the ones that cover it are skipped
      const from = Math.min(vh, tops[i] + y), early = from < vh * .97, cover = !['rail', 'pills', 'sweep'].includes(o.kind);
      paint(o, end || (early && cover) ? 1 : +clamp((from - tops[i]) / (from * (cover && o.kind !== 'wave' && o.kind !== 'zoom' ? .8 : .95))).toFixed(3));
    });
    if (hero && y <= hh * 1.2) { const p = clamp(y / hh); hero.style.transform = p ? `translateY(${p * 34}%) scale(${1 - p * .3})` : ''; hero.style.borderRadius = p ? `${p * 44}px` : ''; hero.style.boxShadow = p > .02 ? `0 0 0 2px rgba(212,175,55,${.3 + p * .5})` : ''; }
    panels.forEach((n, i) => { if (i === panels.length - 1) return; const p = +clamp(1 - pt[i + 1] / vh).toFixed(3); if (n._p === p) return; n._p = p; n.style.willChange = p && p < 1 ? 'transform' : ''; n.style.transform = p ? LEAVE[i % 3](p) : ''; n.style.opacity = p < .97 ? '' : 0; n.style.setProperty('--v', p * .5); }); // fully covered: gone, so no corner sticks out
    pics.forEach((n, i) => { if (n._seen) n.classList.remove('off'); if (mid[i] !== null) n.style.setProperty('--py', `${(mid[i] * 46).toFixed(1)}px`); });
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(scrub); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); ask();

  /* text links in the menu and footer: the word rolls */
  $$('.nav a:not(.btn),.foot-cols li a,.foot-end nav a').forEach((a) => { const t = a.textContent, o = document.createElement('span'), s = document.createElement('span'); o.className = 'roll'; o.dataset.t = s.textContent = t; o.append(s); a.replaceChildren(o); });

  /* buttons lean towards the cursor, pictures tilt under it */
  const MAG = '.btn,.chips a,.side-apps a,.reel-c button,.swatches button,.kin-stop,.motion', TILT = '.card-stage,.demo-web,.case-hero,.case-shots>span,.reel-v,.app-ph .phone,.about-m,.demo-brand';
  let mag = null, tilt = null;
  const free = (m, t) => { if (mag && mag !== m) mag.style.translate = ''; if (tilt && tilt !== t) tilt.style.transform = ''; mag = m; tilt = t; };
  const lim = (v, m) => Math.max(-m, Math.min(m, v));
  if (mouse) {
    addEventListener('pointermove', (e) => {
      if (!moving() || !e.target.closest) return;
      const m = e.target.closest(MAG), t = e.target.closest(TILT); free(m, t);
      if (m) { const r = m.getBoundingClientRect(); m.style.translate = `${lim((e.clientX - r.left - r.width / 2) * .16, 10)}px ${lim((e.clientY - r.top - r.height / 2) * .22, 7)}px`; }
      if (t) { const r = t.getBoundingClientRect(), k = r.width > 900 ? 3 : 7; t.style.transform = `perspective(1100px) rotateX(${((.5 - (e.clientY - r.top) / r.height) * k).toFixed(2)}deg) rotateY(${(((e.clientX - r.left) / r.width - .5) * k).toFixed(2)}deg)`; }
    }, { passive: true });
    root.addEventListener('mouseleave', () => free(null, null));
  }
  /* fingers get what the cursor gets. "lit" is the touch version of :hover in site.css */
  const chain = (n, f) => { for (; n && n !== document.body && n.classList; n = n.parentElement) f(n); };
  let lit = [], off = 0, logo = 0;
  const dark = () => { lit.forEach((n) => n.classList.remove('lit')); lit = []; free(null, null); };
  addEventListener('touchstart', (e) => {
    clearTimeout(off); dark(); if (!moving()) return; const f = e.touches[0], b = e.target.closest?.('.btn');
    if (b) { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', `${f.clientX - r.left}px`); b.style.setProperty('--my', `${f.clientY - r.top}px`); }
    chain(e.target, (n) => { n.classList.add('lit'); lit.push(n); });
  }, { passive: true });
  addEventListener('touchmove', (e) => { // pictures tilt under the finger, and the logo turns premium while you scroll
    if (!moving()) return; const f = e.touches[0], t = e.target.closest?.(TILT), l = document.querySelector('.logo');
    if (t) { free(null, t); const r = t.getBoundingClientRect(); t.style.transform = `perspective(1100px) rotateX(${(lim(.5 - (f.clientY - r.top) / r.height, .6) * 9).toFixed(2)}deg) rotateY(${(lim((f.clientX - r.left) / r.width - .5, .6) * 9).toFixed(2)}deg)`; }
    l.classList.add('lit'); clearTimeout(logo); logo = setTimeout(() => l.classList.remove('lit'), 900);
  }, { passive: true });
  for (const k of ['touchend', 'touchcancel']) addEventListener(k, () => { off = setTimeout(dark, 380); }, { passive: true });
  // on a touch screen, what reaches the middle of the screen switches on by itself
  if (!mouse) { const mid = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('lit', e.isIntersecting && moving())), { rootMargin: '-38% 0px -38% 0px' }); $$('.tile.big,.card,.case-shots>span,.case-hero,.side-apps a,.strip,.app-ph .phone').forEach((n) => mid.observe(n)); }
  // the fill of a button starts where the cursor enters
  $$('.btn').forEach((b) => b.addEventListener('pointerenter', (e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', `${e.clientX - r.left}px`); b.style.setProperty('--my', `${e.clientY - r.top}px`); }));
  // every press sends a ring; the big logo sends two when it turns premium
  const ring = (x, y, s) => { const n = document.createElement('i'); n.className = 'ringed'; n.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px`; document.body.append(n); setTimeout(() => n.remove(), 720); };
  document.addEventListener('pointerdown', (e) => { if (moving() && e.target.closest?.('a,button,summary')) ring(e.clientX, e.clientY, 130); });
  $$('.tile.big').forEach((t) => t.addEventListener('pointerenter', () => { if (!moving()) return; const r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; ring(x, y, r.width * 2); setTimeout(() => ring(x, y, r.width * 2.4), 130); }));

  /* page change: bands with the name of the next page run in here, boot.js lets them run out on that page */
  const NAMES = { '/services/': 'Services', '/services/workflow-automation/': 'Automation', '/services/motion-websites/': 'Websites', '/services/branding/': 'Branding', '/services/business-systems/': 'Systems', '/services/google-business-seo/': 'Google', '/services/restaurant-websites/': 'Restaurants', '/work/': 'Work', '/plans/': 'Prices', '/apps/': 'Apps', '/about/': 'About', '/contact/': 'Contact', '/impresszum/': 'Impresszum', '/privacy/': 'Privacy', '/cookies/': 'Cookies' };
  if ('enter' in root.dataset) setTimeout(() => delete root.dataset.enter, 1500);
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || !moving() || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href); if (u.origin !== location.origin || u.pathname === location.pathname) return;
    e.preventDefault(); if (root.classList.contains('leaving')) return;
    const name = NAMES[u.pathname] || a.dataset.name || a.querySelector('.card-cap b')?.textContent || 'iziker';
    root.style.setProperty('--go', JSON.stringify(name)); delete root.dataset.enter; root.classList.add('leaving');
    setTimeout(() => { try { sessionStorage.setItem('iziker-go', `${Date.now()}|${name}`); } catch {} location.href = a.href; }, 780);
  });
  // the browser's Back button can restore the page as it was left: open the curtain
  addEventListener('pageshow', (e) => { if (e.persisted) { root.classList.remove('leaving'); delete root.dataset.enter; } });

  /* Motion switch */
  addEventListener('iz:motion', (e) => {
    if (e.detail) { ask(); return; }
    $$('.off').forEach((n) => n.classList.remove('off'));
    fx.forEach((o) => { o.p = -1; if (o.n) o.n.style.display = 'none'; o.el.style.clipPath = ''; });
    if (hero) hero.style.transform = hero.style.borderRadius = hero.style.boxShadow = '';
    panels.forEach((n) => { n._p = -1; n.style.transform = n.style.opacity = ''; n.style.removeProperty('--v'); });
    pics.forEach((n) => { n.style.transform = ''; n.style.removeProperty('--py'); }); free(null, null);
  });
})();
