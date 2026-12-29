// Builds every HTML page in site/ from the content below. Run: node tools/build.mjs
// Edit text, prices and projects here, never in site/*.html (CI fails if the two differ).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SERVICE_PAGES } from './service-pages.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// changes by itself when any css/js changes, so those files can be cached for long and still update at once
const V = createHash('sha256').update(['css/site.css', 'js/boot.js', 'js/site.js', 'js/motion.js', 'js/backgrounds.js', 'js/wall.js', 'js/portfolio.js', 'js/systems.js'].map((f) => readFileSync(new URL('../site/' + f, import.meta.url), 'utf8')).join('\0')).digest('hex').slice(0, 10);
const YEAR = 2026;

/* ---------- prices: [EUR, HUF]. HUF is rounded from the MNB rate of 28 Dec 2026 (365.65 Ft/€) ---------- */
const P = {
  starter: ['€890', '325 000 Ft'], starterM: ['€59', '21 900 Ft'],
  growth: ['€1,990', '729 000 Ft'], growthM: ['€149', '54 900 Ft'],
  premium: ['€4,900', '1 790 000 Ft'], premiumM: ['€399', '145 900 Ft'],
  brand: ['€490', '179 000 Ft'], brandWith: ['€390', '142 900 Ft'],
  auto: ['€290', '105 900 Ft'], system: ['€1,490', '545 000 Ft'],
  google: ['€149', '54 900 Ft'], design: ['€90', '32 900 Ft'],
  booking: ['€190', '69 900 Ft'], small: ['€90', '32 900 Ft'],
};
const px = (k) => `<span class="px"><b class="eur">${P[k][0]}</b><b class="huf">${P[k][1].replace(/ /g, '&nbsp;')}</b></span>`;
// {starter} in a text: in the page as both currencies with the switch, in titles and data as plain text
const fill = (t, f = (k) => `${P[k][0]} (${P[k][1]})`) => t.replace(/\{(\w+)\}/g, (_, k) => { if (!P[k]) throw new Error(`Unknown price {${k}}`); return f(k); });
const eur = (k) => P[k][0].replace(/[^\d]/g, '');
const curSwitch = `<div class="cur" role="group" aria-label="Currency"><button type="button" data-cur="eur" aria-pressed="true">Euro</button><button type="button" data-cur="huf" aria-pressed="false">Forint</button></div>`;

/* ---------- services ---------- */
const CORE = [
  { id: 'branding', t: 'Branding', price: 'brand', unit: 'per identity', d: 'A logo, colours, type and rules that hold together on a shop sign, a phone and an invoice.', list: ['Logo in every version and file type you need', 'Colour palette and typefaces', 'Templates for social posts, cards and documents', 'A short guide so anyone can use it correctly'] },
  { id: 'automation', t: 'Workflow automation', price: 'auto', unit: 'per workflow', d: 'The repeat work runs by itself: replies, confirmations, reminders, invoices, reports.', list: ['We map the task with you first', 'Connected to the tools you already use', 'You get a note if a step ever fails', 'Written instructions you can hand to your team'] },
  { id: 'websites', t: 'Motion websites', price: 'starter', unit: 'per website', d: 'Sites that move with a purpose: fast on a phone, clear about the offer, and hard to forget.', list: ['Design and motion made for your brand, not a template', 'Phone and desktop versions', 'One to three languages', 'Hosting, updates and care after launch'] },
  { id: 'systems', t: 'Systems', price: 'system', unit: 'per system', d: 'One place to run the business. We build internal apps and dashboards around how you really work.', list: ['Orders, bookings, stock or clients in one app', 'Staff accounts with their own access', 'Works in the browser on a phone, tablet or laptop', 'Built by the studio behind Restobar and Bookings'] },
];
const STUDIO = [
  { id: 'messages', t: 'Automatic messages', price: 'auto', unit: 'per workflow', d: 'Replies, confirmations and reminders that go out on time, in your words.', list: ['By email, WhatsApp or SMS', 'New requests answered within a minute', 'You can step in and answer yourself at any time'] },
  { id: 'paperwork', t: 'Automatic paperwork', price: 'auto', unit: 'per workflow', d: 'Invoices, reports and client lists that fill themselves in.', list: ['Invoices drafted for you to approve', 'Client lists and spreadsheets kept up to date', 'A weekly or monthly report in your inbox'] },
  { id: 'design', t: 'Graphic design', price: 'design', unit: 'per piece', d: 'Posters, menus, flyers, packaging and social templates with real art direction.', list: ['Layout, type and art direction', 'Print and screen versions', 'Source files included'] },
  { id: 'google', t: 'Google Business and SEO', price: 'google', unit: 'per business', d: 'The basics that help people find you on Google Search and Maps.', list: ['Google Business profile created and filled in', 'SEO audit of your website and business', 'Keywords for your pages and your profile'] },
];
const EXTRAS = [
  ['Booking calendar', 'Guests book from your own website.', 'booking'],
  ['WhatsApp and SMS reminders', 'A short note before the appointment.', 'booking'],
  ['Deposits', 'A Stripe payment holds the slot.', 'small'],
  ['Review requests', 'A polite ask after the visit.', 'small'],
];
const PLANS = [
  { k: 'starter', t: 'Starter', d: 'A clear, moving website that gets you found and contacted.', list: ['Motion website, up to 5 pages', 'One language', 'Booking calendar or contact form', 'Google Business link', 'Hosting, security and small edits monthly'] },
  { k: 'growth', t: 'Growth', hot: 1, d: 'The website plus the automations that save you hours every week.', list: ['Motion website, up to 10 pages', 'Two languages', 'Booking with online payment', 'WhatsApp and SMS reminders', 'Review requests and a simple client list', 'Monthly report and changes'] },
  { k: 'premium', t: 'Premium', d: 'Website, automations and a connected system, looked after with you.', list: ['Motion website, up to 20 pages', 'Three languages', 'Custom 3D or advanced motion', 'Full automation suite and AI assistant', 'Links to your till, calendar or accounting', 'Priority support every month'] },
];

/* ---------- portfolio ---------- */
const WORK = [
  { s: 'african-spoon', sv: ['/services/restaurant-websites/', '/services/motion-websites/'], i: 'africanspoon', t: 'African Spoon', c: 'Restaurant', p: 'Budapest', u: 'https://africanspoon.iziker.com', st: 'In preview with the owner', bg: '#E2A02B', ink: '#21130C',
    d: 'African home cooking, told through a map.', b: 'Every country on the continent assembles as you scroll, each with a dish of its own. The signature bowl comes apart in 3D to show what goes into it, and a wooden spoon carries you from the menu to the bowl builder.', w: ['Interactive map of Africa', '3D signature bowl', 'Build-your-own bowl', 'Footer that reacts to the cursor'] },
  { s: 'zoldyck-gsm', sv: ['/services/business-systems/', '/services/branding/'], i: 'zoldyck', t: 'Zoldyck GSM', c: 'Phone repair', p: 'Budapest', u: 'https://zoldykgsm.iziker.com', st: 'Live website', bg: '#F6E94B', ink: '#17171B',
    d: 'Phone repair with a quote in three taps.', b: 'Visitors pick the phone, the problem and the time, and the request is written for them. Behind the site, the shops get a staff inbox for messages, phone stock, prices and opening hours.', w: ['Brand identity', 'Hungarian and English', 'Repair request builder', 'Staff inbox and stock system'] },
  { s: 'beirut', sv: ['/services/restaurant-websites/', '/services/branding/'], i: 'beirut', t: 'Libanez Food Beirut', c: 'Fast food', p: 'Timișoara', u: 'https://beirut.iziker.com', st: 'In preview with the owner', bg: '#C8141F', ink: '#FFFFFF',
    d: 'Shawarma you can almost smell.', b: 'A photo menu that leads with the food. Romanian first with an English switch, live opening status, and one tap to directions. The cedar and the red check paper run through every section.', w: ['Brand kit with cedar logo', 'Romanian and English', 'Photo menu', 'Live opening hours'] },
  { s: 'gym', sv: ['/services/motion-websites/'], i: 'gym', t: 'Gym', c: 'Strength and conditioning', p: 'Budapest', u: 'https://zbayla.github.io/iziker-sample-gym/', st: 'Studio project', bg: '#C8FF2E', ink: '#0B0B0B',
    d: 'A timetable with a pulse.', b: 'The next class counts down in the header. Days, coaches and free spots update in the timetable, and a free trial is always one tap away.', w: ['Live class countdown', 'Timetable with free spots', 'Monthly and yearly prices'] },
  { s: 'wavetech', sv: ['/services/motion-websites/'], i: 'wavetech', t: 'WaveTech', c: 'Energy and security', p: 'Casablanca', u: 'https://wavetech.iziker.com', st: 'Live website', bg: '#7CC8FA', ink: '#071B3A', one: 1,
    d: 'A current that runs through the whole page.', b: 'Scooters, lithium batteries and cameras explained with moving circuits and a battery that charges as you scroll. The phone version is its own app-like design with a tab bar.', w: ['French with Arabic accents', 'Separate phone version', 'WhatsApp diagnosis request'] },
];

const FAQ = [
  ['What happens after I write to you?', 'You get a reply from the person who builds it, then a short call. After that you receive a written proposal with the scope, the price and the dates. Nothing is billed before you accept it.'],
  ['Is the monthly fee only hosting?', 'No. It covers hosting, security, monitoring and an agreed amount of changes. Growth and Premium also include reports and work on your automations.'],
  ['Are there costs you don’t include?', 'Third-party tools such as WhatsApp messages, SMS, card fees or a booking subscription are charged by those companies. The proposal lists them separately, so you see the full cost first.'],
  ['Can you work with the tools I already have?', 'Usually yes. We connect to them where that makes sense, and tell you before we start if something simpler would serve you better.'],
  ['Which languages do you work in?', 'English and French. Sites can also be made in Hungarian, and in Arabic set right to left.'],
];

/* ---------- drawn parts ---------- */
const IZ = 'M6.27 -55.86H33.63V0H6.27ZM132.24 -38.76 81.97 -17.1H132.92V0H44.46V-17.1L94.39 -38.76H44.46V-55.86H132.24Z';
const WORD = readFileSync(join(ROOT, 'site/brand/iziker-horizontal-color-on-dark.svg'), 'utf8').match(/translate\(238[^>]*><path d="([^"]+)"/)[1].replace(/\d+\.\d{3,}/g, (n) => String(+(+n).toFixed(1)));
const tile = (cls = '') => `<svg class="tile ${cls}" viewBox="0 0 200 200" aria-hidden="true"><rect class="tile-bg" width="200" height="200" rx="46"/><path class="tile-iz" transform="translate(30.4 147.24)" d="${IZ}"/><rect class="tile-iz" x="35" y="52.8" width="55.2" height="30.6" rx="15.3"/><circle class="tile-knob" cx="74.87" cy="68.08" r="10.42"/></svg>`;
const word = `<svg class="word" viewBox="0 -106 548 110" aria-hidden="true"><path d="${WORD}"/></svg>`;
const arrow = `<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const check = `<svg class="chk" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>`;
const sw = `<i class="sw" aria-hidden="true"></i>`;
// screenshots exist in two widths (name.webp and name-s.webp); the browser picks the one that fits its slot
const set = (src, small, full, sizes) => { if (!src.startsWith('/img/work/')) return ''; const s = src.replace('.webp', '-s.webp'); if (!existsSync(new URL('../site' + s, import.meta.url))) throw new Error(`Missing small version: site${s} (see README, Add a project)`); return ` srcset="${s} ${small}w, ${src} ${full}w" sizes="${sizes}"`; };
const CARD_P = '(max-width:760px) 22vw, 160px', CARD_B = '(max-width:760px) 86vw, 50vw';
const phone = (src, alt, cls = '', sizes = CARD_P) => `<span class="phone ${cls}"><img src="${src}"${set(src, 320, 780, sizes)} alt="${alt}" width="390" height="844" loading="lazy" decoding="async"></span>`;
const browser = (src, alt, eager, sizes = CARD_B) => `<span class="browser"><span class="bar" aria-hidden="true"><i></i><i></i><i></i></span><img src="${src}"${set(src, 720, 1440, sizes)} alt="${alt}" width="1440" height="900" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>`;
const checks = (l) => `<ul class="checks">${l.map((x) => `<li>${check}${x}</li>`).join('')}</ul>`;

/* ---------- layout ---------- */
// facts for search engines (schema.org). Only what the pages themselves say.
const SITE = 'https://iziker.com', STUDIO_ID = `${SITE}/#studio`;
const graph = (path, ld, crumb) => {
  const g = [...ld];
  if (crumb) g.push({ '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...crumb].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + p })) });
  return g.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>\n` : '';
};
const pageOf = (id) => SERVICE_PAGES.find((p) => p.id === id && !p.plan)?.path; // the page of a service, when it has one
const linkOf = (id) => pageOf(id) || `/services/#${id}`;
const NAV = [['/services/', 'Services'], ['/work/', 'Work'], ['/plans/', 'Prices'], ['/apps/', 'Apps'], ['/about/', 'About']];
function page(path, { title, desc, body, cls = '', dark = false, js = [], noindex = false, ld = [], crumb }) {
  if (title.length > 62 || desc.length > 165) throw new Error(`${path}: title ${title.length}/62, description ${desc.length}/165 characters, Google would cut it`);
  const url = 'https://iziker.com' + path;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#0B0B0B">
<meta property="og:type" content="website">
<meta property="og:site_name" content="iziker">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://iziker.com/og-iziker.png?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon-180x180.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/syne.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/dmsans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css?v=${V}">
<script src="/js/boot.js?v=${V}"></script>
${graph(path, ld, crumb)}</head>
<body class="${cls}${dark ? ' dark-top' : ''}">
<a class="skip" href="#main">Skip to content</a>
<div class="cover" aria-hidden="true">${`<i>${'<b></b><u></u>'.repeat(6)}<b></b>${''}</i>`.repeat(5)}</div>
<header class="top" data-top>
<a class="logo" href="/" aria-label="iziker, home">${tile()}${word}</a>
<nav class="nav" id="nav" aria-label="Main">${NAV.map(([h, t]) => `<a href="${h}"${path.startsWith(h) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="btn" href="/contact/">Start a project</a></nav>
<button class="burger" type="button" aria-expanded="false" aria-controls="nav"><span class="vh">Menu</span><i class="sw" aria-hidden="true"></i></button>
</header>
<main id="main">
${body}
</main>
${footer()}
<script src="/js/site.js?v=${V}" defer></script>
<script src="/js/motion.js?v=${V}" defer></script>
<script src="/js/backgrounds.js?v=${V}" defer></script>
${js.map((j) => `<script src="/js/${j}.js?v=${V}" defer></script>`).join('\n')}
</body>
</html>
`;
  const file = join(ROOT, 'site', path === '/404.html' ? '404.html' : join(path, 'index.html'));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html.replace(/\n{2,}/g, '\n'));
}

function footer() {
  return `<footer class="foot" data-fx="sweep">
<div class="foot-cta wrap"><h2>Switch on<br>your brand.</h2><div><p>Tell us what you are building. You get a reply from the person who will make it.</p><a class="btn btn-gold" href="/contact/">Start a project ${arrow}</a></div></div>
<div class="pile"><canvas data-pile aria-hidden="true"></canvas><p class="pile-tip" aria-hidden="true">Grab one and throw it. Tap to switch it on.</p></div>
<div class="wrap foot-cols">
<div><h3>Studio</h3><ul>${NAV.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}<li><a href="/contact/">Contact</a></li></ul></div>
<div><h3>Services</h3><ul>${CORE.concat(STUDIO).map((s) => `<li><a href="${linkOf(s.id)}">${s.t}</a></li>`).join('')}<li><a href="/services/restaurant-websites/">Restaurant websites</a></li></ul></div>
<div><h3>Apps</h3><ul><li><a href="https://restobar.iziker.com">Restobar</a></li><li><a href="https://bookings.iziker.com">Bookings</a></li></ul></div>
<div><h3>Write to us</h3><p><a class="mail" href="mailto:hello@iziker.com">hello@iziker.com</a></p><p>Budapest, Hungary<br><span data-clock></span></p></div>
</div>
<div class="wrap foot-end"><a class="foot-word" href="#main" aria-label="Back to top">${word}</a><span>© ${YEAR} iziker, Zakaria Bayla</span><nav aria-label="Legal"><a href="/impresszum/">Impresszum</a><a href="/privacy/">Privacy</a><a href="/cookies/">Cookies</a></nav><button type="button" class="motion" data-motion aria-pressed="true">${sw}<span>Motion</span></button></div>
</footer>`;
}

/* ---------- blocks ---------- */
// a new film gets a new address, so nobody keeps an old one
const filmUrl = (f) => `/films/${f}.mp4?v=${createHash('sha256').update(readFileSync(new URL(`../site/films/${f}.mp4`, import.meta.url))).digest('hex').slice(0, 8)}`;
// a browser window that plays a recording of the real website; the picture stays when Motion is off (site/js/site.js, data-film)
const film = (w, pic, alt, eager, sizes) => browser(`/img/work/${w.i}-${pic}.webp`, alt, eager, sizes).replace('class="browser"', 'class="browser has-film" data-film').replace(/<\/span>$/, `<video src="${filmUrl(`work-${w.i}`)}" width="960" height="600" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video></span>`);
const workCard = (w, eager) => `<a class="card" href="/work/${w.s}/" style="--bg:${w.bg};--ink:${w.ink}"><span class="card-stage">${browser(`/img/work/${w.i}-1.webp`, `${w.t} website on a computer`, eager)}${phone(`/img/work/${w.i}-m.webp`, `${w.t} website on a phone`)}</span><span class="card-cap"><b>${w.t}</b><span>${w.c}, ${w.p}</span></span></a>`;
// the portfolio ball (site/js/portfolio.js) next to the list of projects
const folio = (head, foot = '') => `<div class="wrap folio-in"><div class="ball-t">${head}<ul class="ball-l">${WORK.map((w) => `<li style="--c:${w.bg}"><a href="/work/${w.s}/" data-name="${w.t}">${sw}<b>${w.t}</b><span>${w.c}, ${w.p}</span></a></li>`).join('')}</ul>${foot}</div><div class="ball" aria-hidden="true" data-ball='${JSON.stringify(WORK.map((w) => ({ u: `/work/${w.s}/`, i: w.i, t: w.t, one: w.one ? 1 : 0, f: filmUrl(`work-${w.i}`) })))}'></div></div>`;
// one project as a band of its own colour with a row of pictures that slides
const strip = (w) => `<section class="strip" style="--bg:${w.bg};--ink:${w.ink}"><a href="/work/${w.s}/" data-name="${w.t}"><span class="wrap strip-h"><b>${w.t}</b><span>${w.d}</span><i class="strip-go">${arrow}</i></span><span class="strip-v"><span class="strip-r">${browser(`/img/work/${w.i}-1.webp`, `${w.t}, opening screen`, 0, '(max-width:760px) 78vw, 46vw')}${phone(`/img/work/${w.i}-m.webp`, `${w.t} on a phone`, '', '(max-width:760px) 26vw, 14vw')}${film(w, 2, `${w.t}, a section of the page`, 0, '(max-width:760px) 78vw, 46vw')}${w.one ? '' : phone(`/img/work/${w.i}-m2.webp`, '', '', '(max-width:760px) 26vw, 14vw')}${browser(`/img/work/${w.i}-3.webp`, '', 0, '(max-width:760px) 78vw, 46vw')}</span></span></a></section>`;
const banner = (words) => {
  const row = (l) => `<div class="kin-row"><div class="kin-track">${[0, 1, 2].map((n) => `<ul${n ? ' aria-hidden="true"' : ''}>${l.map((x) => `<li>${sw}${x}</li>`).join('')}</ul>`).join('')}</div></div>`;
  return `<section class="kin" data-kin aria-label="What we switch on">${words.map(row).join('')}<button type="button" class="kin-stop" data-kin-stop aria-pressed="false">Pause</button></section>`;
};
const planCards = () => `<div class="plans">${PLANS.map((p) => `<article class="plan${p.hot ? ' plan-hot' : ''}"><h3>${p.t}</h3>${p.hot ? '<p class="tag">Best value</p>' : ''}<p class="plan-d">${p.d}</p><p class="plan-p">${px(p.k)}</p><p class="plan-m">then ${px(p.k + 'M')} a month</p>${checks(p.list)}<a class="btn${p.hot ? ' btn-gold' : ''}" href="/contact/?plan=${p.k}">Choose ${p.t}</a></article>`).join('')}</div>`;

// parts of a system, each with a real screen from Restobar or Bookings
const MODS = [['Tables', 'rb-floor', 'Floor plan with live table status'], ['Orders', 'rb-order', 'Order screen of one table'], ['Alerts', 'rb-ring', 'Alert for a new order'], ['Calendar', 'bk-home', 'Day calendar by chair'], ['Inbox', 'bk-email', 'Business inbox'], ['Chat', 'bk-thread', 'Message thread with a client']];

const demo = {
  branding: `<div class="demo demo-brand" data-brand><div class="grid-lines" aria-hidden="true"></div>${tile('big')}<div class="swatches" role="group" aria-label="Try the logo in another colour">${[['Ink', '#0B0B0B', '#F4F2EE', '#D4AF37'], ['Cream', '#F4F2EE', '#0B0B0B', '#D4AF37'], ['Cobalt', '#1D45E0', '#F4F2EE', '#C8FF2E'], ['Tomato', '#E5432D', '#FFF3E6', '#0B0B0B']].map(([n, a, b, k], i) => `<button type="button" aria-pressed="${!i}" data-c="${a},${b},${k}" style="--c:${a}">${n}</button>`).join('')}</div></div>`,
  websites: `<div class="demo demo-web" data-web><div class="web-stack">${['zoldyck', 'africanspoon', 'beirut'].map((n, i) => `<div class="web-s${i ? '' : ' on'}">${browser(`/img/work/${n}-1.webp`, '')}${phone(`/img/work/${n}-m.webp`, '')}</div>`).join('')}</div></div>`,
  automation: `<div class="demo demo-flow" data-flow><p class="flow-in">New request from your website</p><ol>${[['Reply sent', 'Within a minute, in your words'], ['Added to your client list', 'No copying by hand'], ['Reminder scheduled', 'The day before, by WhatsApp'], ['Invoice drafted', 'Ready for you to approve']].map(([a, b]) => `<li><button type="button" class="flow-b" aria-pressed="true">${sw}<span><b>${a}</b><small>${b}</small></span></button></li>`).join('')}</ol><p class="flow-out" data-flow-out>4 of 4 steps run by themselves</p></div>`,
  systems: `<div class="demo demo-sys" data-sys role="group" aria-label="Parts of a system. Choose one to see its screen."><canvas aria-hidden="true"></canvas>${MODS.map(([t], i) => `<button type="button" class="sys-m m${i}" aria-pressed="${!i}">${sw}<span>${t}</span></button>`).join('')}<div class="sys-p phone">${MODS.map(([, s, a], i) => `<img src="/shots/${s}.webp" alt="${a}" width="390" height="844" loading="lazy" decoding="async"${i ? '' : ' class="on"'}>`).join('')}</div></div>`,
};

/* ---------- pages ---------- */
page('/', {
  title: 'iziker | Web design and automation studio in Budapest',
  desc: 'Budapest studio for motion websites, workflow automation, branding and business systems. Clear prices in euro and forint for small businesses.',
  dark: true, cls: 'home', js: ['wall', 'portfolio', 'systems'],
  ld: [
    { '@type': 'ProfessionalService', '@id': STUDIO_ID, name: 'iziker', url: `${SITE}/`, email: 'hello@iziker.com', logo: `${SITE}/android-chrome-512x512.png`, image: `${SITE}/og-iziker.png`, description: 'Budapest studio for branding, workflow automation, motion websites and business systems.', founder: { '@type': 'Person', name: 'Zakaria Bayla' }, address: { '@type': 'PostalAddress', addressLocality: 'Budapest', addressCountry: 'HU' }, areaServed: ['Budapest', 'Hungary', 'Europe'], knowsLanguage: ['en', 'fr'], priceRange: `From ${P.small[0]}`, makesOffer: CORE.concat(STUDIO).map((x) => ({ '@type': 'Offer', url: SITE + linkOf(x.id), itemOffered: { '@type': 'Service', name: x.t, description: x.d } })) },
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'iziker', inLanguage: 'en', publisher: { '@id': STUDIO_ID } },
  ],
  body: `<div class="hero-bed"><section class="hero" data-hero><canvas data-wall aria-hidden="true"></canvas>
<div class="wrap hero-in"><h1><span class="vh">We switch on brands, websites, workflows and systems.</span><span aria-hidden="true">We switch on<br><span class="rot" data-rot><span>brands.</span></span></span></h1>
<p>iziker is a Budapest studio for branding, web design, workflow automation and the systems behind them.</p>
<div class="row"><a class="btn btn-gold" href="/contact/">Start a project ${arrow}</a><a class="btn btn-line" href="/work/">See the work</a></div></div></section></div>
${banner([['Branding', 'Automation', 'Motion websites', 'Systems'], ['Design', 'Replies', 'Reminders', 'Invoices', 'SEO']])}
<section class="core" data-fx="wave" style="--fx:#F4F2EE" aria-labelledby="core-h"><div class="wrap core-head"><h2 id="core-h" data-rise>Four things we do best.</h2><p>Start with one. They are built to connect, so the next one is easier.</p></div>
${CORE.map((s) => `<article class="panel panel-${s.id}"><div class="wrap panel-in"><div class="panel-t"><h3>${s.t}</h3><p>${s.d}</p>${checks(s.list)}<p class="from">From ${px(s.price)} ${s.unit}</p><a class="more" href="${linkOf(s.id)}">More about ${s.t.toLowerCase()} ${arrow}</a></div>${demo[s.id]}</div></article>`).join('\n')}
</section>
<section class="folio" data-fx="slats" style="--fx:#1D45E0">${folio('<h2 data-rise>Websites we made.</h2>', `<a class="btn btn-line" href="/work/">See all the work ${arrow}</a>`)}</section>
<section class="reel" data-fx="zoom"><div class="wrap reel-in"><figure class="reel-v" data-reel><video src="${filmUrl('showreel')}" poster="/films/showreel.jpg" width="720" height="1280" muted loop playsinline preload="none" aria-label="iziker showreel: the studio’s services and projects in 38 seconds"></video><div class="reel-c"><button type="button" data-play>Pause</button><button type="button" data-sound aria-pressed="false">Sound on</button></div></figure>
<div><h2 data-rise>Or start with one piece.</h2><p class="lead">Order a single automation, a design or your Google profile on its own.</p><ul class="rows">${STUDIO.map((s) => `<li><a href="${linkOf(s.id)}"><span><b>${s.t}</b><small>${s.d}</small></span><span class="rows-p">From ${px(s.price)}<small>${s.unit}</small></span></a></li>`).join('')}</ul></div></div></section>
<section class="prices" data-fx="wave" style="--fx:#F4F2EE"><div class="wrap"><div class="head"><h2 data-rise>Clear prices, in writing.</h2>${curSwitch}</div>${planCards()}<p class="note">Prices exclude VAT where it applies. <a href="/plans/">See every price</a></p></div></section>
<section class="side" data-fx="rail"><div class="wrap side-in"><div><h2>Also from iziker</h2><p>Two apps of our own, and booking tools we can add to any website.</p></div><div class="side-apps"><a href="/apps/#restobar">${tile()}<span><b>Restobar</b><small>Orders and tables for bars and restaurants</small></span></a><a href="/apps/#bookings">${tile()}<span><b>Bookings</b><small>Appointments linked to your own website</small></span></a></div><ul class="chips">${EXTRAS.map(([t]) => `<li><a href="/services/#extras">${t}</a></li>`).join('')}</ul></div></section>`,
});

const svc = (s) => `<article class="svc" id="${s.id}"><h3>${s.t}</h3><div><p class="lead">${s.d}</p>${checks(s.list)}${pageOf(s.id) ? `<a class="more" href="${pageOf(s.id)}">More about ${s.id === 'google' ? s.t : s.t.toLowerCase()} ${arrow}</a>` : ''}</div><div class="svc-p"><p>From ${px(s.price)}<small>${s.unit}</small></p><a class="btn" href="/contact/?plan=${s.id}">Ask about this</a></div></article>`;
page('/services/', {
  title: 'Automation, web design and branding services | iziker', desc: 'Workflow automation, motion websites, branding and business systems for small businesses, plus graphic design and Google Business. With starting prices.', crumb: [['Services', '/services/']],
  body: `<section class="wrap intro"><h1 data-rise>What we can switch on for you.</h1><div class="intro-r"><p>Four main services, four that support them, and small booking tools you can add at any time.</p>${curSwitch}</div></section>
<section class="wrap svc-g" data-fx="rail"><h2>Main services</h2>${CORE.map(svc).join('')}<p class="note">Do you run a restaurant, bar or café? See <a href="/services/restaurant-websites/">restaurant websites</a>.</p></section>
<section class="svc-dark" data-fx="slats" style="--fx:#F4F2EE"><div class="wrap svc-g"><h2>Studio services</h2>${STUDIO.map(svc).join('')}</div></section>
<section class="wrap svc-g" id="extras" data-fx="stairs" style="--fx:#0B0B0B"><h2>Booking tools and small extras</h2><p class="lead">Add these to a website we build, or to the one you already have.</p><ul class="rows">${EXTRAS.map(([t, d, p]) => `<li><div><span><b>${t}</b><small>${d}</small></span><span class="rows-p">From ${px(p)}</span></div></li>`).join('')}<li><a href="/apps/"><span><b>Restobar and Bookings</b><small>Our own apps, in early access. Priced per venue.</small></span><span class="rows-p">See the apps ${arrow}</span></a></li></ul></section>`,
});

for (const s of SERVICE_PAGES) {
  const say = (t) => fill(t, px), ask = `/contact/?plan=${s.plan || s.id}`, base = CORE.concat(STUDIO).find((x) => x.id === s.id);
  const other = (p) => { const o = SERVICE_PAGES.find((x) => x.path === p); return o ? [p, o.name, fill(o.desc).split(/(?<=\.) /)[0]] : [p, 'Restobar and Bookings', 'Our own apps for restaurants and for appointments, in early access.']; };
  page(s.path, {
    title: s.title, desc: fill(s.desc), js: s.panel && s.id === 'systems' ? ['systems'] : [], crumb: [['Services', '/services/'], [s.name, s.path]],
    ld: [{ '@type': 'Service', '@id': `${SITE}${s.path}#service`, name: s.name, serviceType: s.name, description: s.lead, url: SITE + s.path, areaServed: ['Budapest', 'Hungary', 'Europe'], provider: { '@type': 'ProfessionalService', '@id': STUDIO_ID, name: 'iziker', url: `${SITE}/`, address: { '@type': 'PostalAddress', addressLocality: 'Budapest', addressCountry: 'HU' } }, offers: { '@type': 'Offer', url: SITE + s.path, priceSpecification: { '@type': 'PriceSpecification', minPrice: eur(s.price), priceCurrency: 'EUR', valueAddedTaxIncluded: false } } }],
    body: `<section class="wrap intro"><nav class="crumb" aria-label="Breadcrumb"><a href="/services/">Services</a><span aria-current="page">${s.name}</span></nav><h1 data-rise>${s.h1}</h1><div class="intro-r"><p>${s.lead}</p><div class="intro-p"><p class="from">From ${px(s.price)} ${s.unit}</p>${curSwitch}<a class="btn btn-gold" href="${ask}">Start a project ${arrow}</a></div></div></section>
${s.panel ? `<section class="core core-one"><article class="panel panel-${s.id}"><div class="wrap panel-in"><div class="panel-t"><h2>${s.panel}</h2><p>${base.d}</p>${checks(base.list)}</div>${demo[s.id]}</div></article></section>` : ''}
<section class="wrap svc-g"><h2 data-rise>${s.listH}</h2><p class="lead">${s.listP}</p><ul class="rows">${s.list.map(([t, d]) => `<li><div><span><b>${t}</b><small>${say(d)}</small></span></div></li>`).join('')}</ul></section>
<section class="svc-dark" data-fx="slats" style="--fx:#F4F2EE"><div class="wrap svc-g"><h2>How it goes</h2><ol class="steps">${s.steps.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol></div></section>
${s.work ? `<section class="wrap svc-w"><h2 data-rise>${s.work.length > 1 ? 'Examples from our work' : 'An example from our work'}</h2><div class="cards">${s.work.map((k) => workCard(WORK.find((w) => w.s === k))).join('')}</div></section>` : ''}
<section class="wrap faq faq-s"><h2 data-rise>${s.faqH}</h2><div>${s.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}${sw}</summary><p>${say(a)}</p></details>`).join('')}</div></section>
<section class="wrap svc-g svc-more"><h2>Works well with</h2><ul class="rows">${s.more.map(other).map(([p, t, d]) => `<li><a href="${p}" data-name="${t}"><span><b>${t}</b><small>${d}</small></span><span class="rows-p">${arrow}</span></a></li>`).join('')}</ul></section>`,
  });
}

page('/work/', {
  title: 'Web design portfolio: restaurants, shops, gym | iziker', desc: 'Websites designed and built by iziker in Budapest: two restaurants, a phone repair shop, an energy company and a gym concept. Real screenshots and links.', crumb: [['Work', '/work/']],
  dark: true, js: ['portfolio'],
  body: `<section class="folio folio-top">${folio('<h1 data-rise>Websites we designed and built.</h1><p class="lead">Every picture is a real page, and the one in front plays. Turn the ball, or choose a name.</p>')}</section>
${WORK.map(strip).join('\n')}`,
});

WORK.forEach((w, i) => {
  const n = WORK[(i + 1) % WORK.length];
  page(`/work/${w.s}/`, {
    title: `${w.t}: ${w.c.toLowerCase()} website | iziker`, desc: `${w.d} ${w.st === 'Studio project' ? `A ${w.c.toLowerCase()} website, designed and built by iziker as a studio project.` : `See the ${w.c.toLowerCase()} website iziker designed and built for ${w.t} in ${w.p}.`}`, cls: 'case', crumb: [['Work', '/work/'], [w.t, `/work/${w.s}/`]],
    ld: [{ '@type': 'CreativeWork', name: `${w.t} website`, description: w.b, url: `${SITE}/work/${w.s}/`, image: `${SITE}/img/work/${w.i}-1.webp`, creator: { '@id': STUDIO_ID, '@type': 'ProfessionalService', name: 'iziker', url: `${SITE}/` } }],
    body: `<section class="case-top" style="--bg:${w.bg};--ink:${w.ink}"><div class="wrap"><h1 data-rise>${w.t}</h1><div class="case-r"><p>${w.d}</p><a class="btn" href="${w.u}" target="_blank" rel="noopener">Visit the website ${arrow}</a></div><div class="case-hero">${film(w, 1, `${w.t}, opening screen`, 1, '92vw')}${phone(`/img/work/${w.i}-m.webp`, `${w.t} on a phone`, '', '(max-width:860px) 24vw, 17vw')}</div></div></section>
<section class="wrap case-txt" data-fx="stairs" style="--fx:${w.bg}"><p class="lead">${w.b}</p><dl><div><dt>Type</dt><dd>${w.c}</dd></div><div><dt>Place</dt><dd>${w.p}</dd></div><div><dt>Status</dt><dd>${w.st}</dd></div></dl><div><h2>What we made</h2>${checks(w.w)}<p class="note">Need something similar? See ${w.sv.map((p) => SERVICE_PAGES.find((x) => x.path === p)).map((x) => `<a href="${x.path}">${x.name.toLowerCase()}</a>`).join(' and ')}.</p></div></section>
<section class="wrap case-shots" data-fx="rail">${browser(`/img/work/${w.i}-2.webp`, `${w.t}, a section further down the page`, 0, '(max-width:860px) 92vw, 66vw')}${w.one ? '' : phone(`/img/work/${w.i}-m2.webp`, `${w.t}, further down on a phone`, '', '300px')}${browser(`/img/work/${w.i}-3.webp`, `${w.t}, another section of the page`, 0, '(max-width:860px) 92vw, 84vw')}</section>
<section class="wrap case-next" data-fx="pills"><h2>Next project</h2>${workCard(n)}</section>`,
  });
});

page('/plans/', {
  title: 'Website, branding and automation prices | iziker', desc: fill('What a website costs in Budapest: packages from {starter}, branding from {brand}, automation from {auto} per workflow.'), crumb: [['Prices', '/plans/']],
  body: `<section class="wrap intro"><h1 data-rise>Prices you can plan with.</h1><div class="intro-r"><p>Pick a package, or order a single service. You always get a written proposal before anything is billed.</p>${curSwitch}</div></section>
<section class="wrap" data-fx="pills"><h2 class="vh">Packages</h2>${planCards()}<p class="note">Pay the monthly plan a year ahead and two months are free. Add a full brand identity to any package for ${px('brandWith')} instead of ${px('brand')}. Prices exclude VAT where it applies.</p></section>
<section class="svc-dark" data-fx="slats" style="--fx:#F4F2EE"><div class="wrap svc-g"><h2>Single services</h2><ul class="rows">${CORE.concat(STUDIO).map((s) => `<li><a href="${linkOf(s.id)}"><span><b>${s.t}</b><small>${s.d}</small></span><span class="rows-p">From ${px(s.price)}<small>${s.unit}</small></span></a></li>`).join('')}</ul><h2>Extras</h2><ul class="rows">${EXTRAS.map(([t, d, p]) => `<li><div><span><b>${t}</b><small>${d}</small></span><span class="rows-p">From ${px(p)}</span></div></li>`).join('')}</ul></div></section>
<section class="wrap faq" data-fx="stairs" style="--fx:#0B0B0B"><h2 data-rise>Before you ask.</h2><div>${FAQ.map(([q, a]) => `<details><summary>${q}${sw}</summary><p>${a}</p></details>`).join('')}</div></section>`,
});

const app = (id, t, url, d, list, shots, film) => `<section class="app" id="${id}" data-fx="${id === 'restobar' ? 'pills' : 'rail'}"><div class="wrap app-in"><div><h2>${t}</h2><p class="lead">${d}</p>${checks(list)}<div class="row"><a class="btn btn-gold" href="/contact/?plan=${id}">Ask for a demo</a><a class="btn btn-line" href="${url}">Sign in</a></div></div><div class="app-ph">${shots.map(([s, a]) => phone(`/shots/${s}.webp`, a)).join('')}</div><figure class="app-film"><video src="/films/${id}.mp4" poster="/films/${id}.jpg" width="1280" height="720" controls muted playsinline preload="none" aria-label="${film}"></video><figcaption>${t} in 25 seconds. Real screens with sample data, no sound.</figcaption></figure></div></section>`;
page('/apps/', {
  title: 'Restaurant order app and booking app | iziker', desc: 'Restobar shows every order to waiters, bar and kitchen. Bookings takes appointments from your own website. Two apps by iziker, in early access.', crumb: [['Apps', '/apps/']],
  body: `<section class="wrap intro"><h1 data-rise>Two apps of our own.</h1><div class="intro-r"><p>We build systems for clients, and we run two ourselves. Both work in the browser on a phone, a tablet or a laptop. They are in early access and priced per venue.</p></div></section>
${app('restobar', 'Restobar', 'https://restobar.iziker.com', 'For bars and restaurants. Waiters, bar and kitchen see every order in one place, so nobody shouts across the room.', ['A live map of your room with each table’s status', 'Orders go straight to the kitchen and bar, and ring until picked up', 'Split payments, with tips for one person or the team', 'Reservations and shifts next to the floor', 'Staff sign in with a PIN'], [['rb-floor', 'Restobar floor plan'], ['rb-order', 'Restobar order screen'], ['rb-ring', 'Restobar new order alert']], 'Restobar: a table orders, the kitchen marks it ready, the bill is paid by card')}
${app('bookings', 'Bookings', 'https://bookings.iziker.com', 'For salons, spas, guesthouses and anyone who sells time. Guests book from your own website, and the follow-ups go out by themselves.', ['Requests from your own site, with no marketplace in between', 'Services, chairs, rooms and guides set up your way', 'Confirmation, reminder and thank-you note', 'Your business inbox inside the app', 'Templates for salons, guesthouses and spas'], [['bk-home', 'Bookings day calendar'], ['bk-email', 'Bookings inbox'], ['bk-thread', 'Bookings message thread']], 'Bookings: a client books Saturday, it is confirmed, and the reminder goes out the day before')}`,
});

page('/about/', {
  title: 'About iziker, a small studio in Budapest', desc: 'iziker is the Budapest studio of Zakaria Bayla: branding, motion websites, workflow automation and systems for small businesses.', crumb: [['About', '/about/']],
  body: `<section class="wrap intro"><h1 data-rise>A small studio that builds the whole thing.</h1></section>
<section class="wrap about" data-fx="pills"><div class="about-t"><p class="lead">A good-looking website is only half the job. The name on the door, the site, the reply to a new client and the way the day is run should all feel like one business.</p><p>That is why Zakaria Bayla started iziker in Budapest: one studio that makes the brand, moves it on screen, and builds the automation and systems that keep it running.</p><p>The studio works in English and French, makes sites in Hungarian, and can set Arabic right to left.</p><a class="btn btn-gold" href="/contact/">Start a project ${arrow}</a></div><div class="about-m">${tile('big')}</div></section>
<section class="svc-dark" data-fx="slats" style="--fx:#F4F2EE"><div class="wrap svc-g"><h2>How we work</h2><ol class="steps"><li><b>Talk</b><span>A short call about your business, what you need and what you don’t.</span></li><li><b>Proposal</b><span>Scope, price and dates in writing. Nothing is billed before you accept.</span></li><li><b>Design and build</b><span>You see the real thing in a browser early, and comment on it as it grows.</span></li><li><b>Launch and care</b><span>We publish it, watch it, and keep improving it with you.</span></li></ol></div></section>
<section class="wrap about-v" data-fx="stairs" style="--fx:#0B0B0B"><h2>What we hold on to</h2><ul class="rows"><li><div><span><b>Motion with a job</b><small>If it doesn’t help someone understand, trust or act, it doesn’t ship.</small></span></div></li><li><div><span><b>Automation you can explain</b><small>You should be able to describe your own workflow without calling us.</small></span></div></li><li><div><span><b>Small businesses, taken seriously</b><small>Cafés, repair shops, salons and gyms deserve the same care as big brands.</small></span></div></li></ul></section>`,
});

const opt = (v, t) => `<option value="${v}">${t}</option>`;
page('/contact/', {
  title: 'Contact iziker, web and automation studio in Budapest', crumb: [['Contact', '/contact/']], desc: 'Tell iziker what you want to build: a brand, a motion website, an automation or a system. Write to hello@iziker.com or use the form.',
  body: `<section class="wrap contact"><div><h1 data-rise>Tell us what to switch on.</h1><p class="lead">A few lines are enough. You get a reply from Zakaria, who will build it.</p><p>Prefer email? <a class="mail" href="mailto:hello@iziker.com">hello@iziker.com</a></p></div>
<form data-contact novalidate method="post" action="/api/contact"><div class="hp" aria-hidden="true"><label>Company<input name="company" tabindex="-1" autocomplete="off"></label></div>
<div class="f"><label for="name">Your name</label><input id="name" name="name" autocomplete="name" required></div>
<div class="f"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required></div>
<div class="f"><label for="business">Your business</label><select id="business" name="business" required>${opt('', 'Choose one')}${['Restaurant, bar or café', 'Shop or repair service', 'Salon, barber or spa', 'Hotel or guesthouse', 'Gym or studio', 'Clinic', 'Creative or freelancer', 'Something else'].map((x) => opt(x, x)).join('')}</select></div>
<div class="f"><label for="plan">What you need</label><select id="plan" name="plan">${opt('', 'Not sure yet')}<optgroup label="Packages">${PLANS.map((p) => opt(p.k, p.t)).join('')}</optgroup><optgroup label="Services">${CORE.concat(STUDIO).map((s) => opt(s.id, s.t)).join('')}</optgroup><optgroup label="Apps">${opt('restobar', 'Restobar app')}${opt('bookings', 'Bookings app')}</optgroup></select></div>
<div class="f f-w"><label for="message">Your message</label><textarea id="message" name="message" rows="5" required></textarea></div>
<div class="f-w"><button class="btn btn-gold" type="submit">Send message</button><p class="f-msg" role="status" data-msg></p></div></form></section>`,
});

for (const [k, t, d] of [['impresszum', 'Impresszum', 'Legal notice for iziker.com.'], ['privacy', 'Privacy', 'How iziker collects and uses personal data on iziker.com and in its apps.'], ['cookies', 'Cookies', 'iziker.com sets no tracking or advertising cookies.']])
  page(`/${k}/`, { title: `${t} | iziker`, desc: d, body: `<article class="wrap legal"><h1>${t}</h1>${k === 'privacy' ? '<p>Last updated: 10 December 2026</p>' : ''}${readFileSync(join(ROOT, `tools/legal/${k}.html`), 'utf8')}</article>` });

page('/404.html', { title: 'Page not found | iziker', desc: 'This page is switched off.', noindex: true, body: `<section class="wrap lost"><h1>This page is switched off.</h1><p class="lead">The address may have changed. The rest of the site is on.</p><div class="row"><a class="btn btn-gold" href="/">Go to the home page</a><a class="btn btn-line" href="/work/">See the work</a></div></section>` });

const urls = ['/', '/services/', ...SERVICE_PAGES.map((s) => s.path), '/work/', ...WORK.map((w) => `/work/${w.s}/`), '/plans/', '/apps/', '/about/', '/contact/', '/impresszum/', '/privacy/', '/cookies/'];
writeFileSync(join(ROOT, 'site/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>https://iziker.com${u}</loc></url>`).join('\n')}\n</urlset>\n`);

/* ---------- the same facts as plain text, for assistants that read a site for someone ---------- */
const both = (k) => P[k].join(' or ');
writeFileSync(join(ROOT, 'site/pricing.md'), `# iziker prices

Studio in Budapest, Hungary. Prices exclude VAT where it applies. A written proposal comes before any payment.

## Packages
${PLANS.map((p) => `\n### ${p.t}\n- Price: ${both(p.k)}, then ${both(p.k + 'M')} a month\n- For: ${p.d}\n${p.list.map((x) => `- ${x}`).join('\n')}`).join('\n')}

## Single services (starting prices)
${CORE.concat(STUDIO).map((s) => `- ${s.t}: from ${both(s.price)} ${s.unit}`).join('\n')}

## Extras (starting prices)
${EXTRAS.map(([t, , k]) => `- ${t}: from ${both(k)}`).join('\n')}

Contact: hello@iziker.com or ${SITE}/contact/
`);
writeFileSync(join(ROOT, 'site/llms.txt'), `# iziker

> Studio in Budapest, Hungary, run by Zakaria Bayla. It makes brands, motion websites, workflow automation and business systems for small businesses. Works in English and French.

## Services
${SERVICE_PAGES.map((s) => `- [${s.name}](${SITE}${s.path}): ${fill(s.desc)}`).join('\n')}

## Prices
- [Prices](${SITE}/plans/): packages, single services and extras
- [Prices as text](${SITE}/pricing.md)

## Work
${WORK.map((w) => `- [${w.t}](${SITE}/work/${w.s}/): ${w.c}, ${w.p}. ${w.st}.`).join('\n')}

## Studio
- [About](${SITE}/about/)
- [Apps: Restobar and Bookings](${SITE}/apps/)
- [Contact](${SITE}/contact/): hello@iziker.com
`);
console.log(`built ${urls.length + 1} pages`);
