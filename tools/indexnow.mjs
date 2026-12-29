// Tells IndexNow search engines (Bing, Yandex, Seznam and others) which pages changed. Run after publishing: node tools/indexnow.mjs
// The key file in site/ is public on purpose: it proves the sender controls iziker.com.
import { readdirSync, readFileSync } from 'node:fs';

const site = new URL('../site/', import.meta.url);
const key = readdirSync(site).find((f) => /^[0-9a-f]{32}\.txt$/.test(f))?.slice(0, -4);
if (!key) throw new Error('No IndexNow key file in site/');
const urlList = [...readFileSync(new URL('sitemap.xml', site), 'utf8').matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);
const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'iziker.com', key, urlList }) });
console.log(`${urlList.length} pages sent, answer ${res.status} ${res.statusText}`);
if (!res.ok) process.exit(1);
