import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
// index.js is an ES module without a package.json, so load it as one explicitly
const src = readFileSync(new URL('./index.js', import.meta.url), 'utf8');
const { default: worker } = await import('data:text/javascript,' + encodeURIComponent(src));

const good = { name: 'Anna Kiss', email: 'anna@example.com', business: 'Restaurant, bar or café', plan: 'Growth', message: 'We need a new website for our place.' };
const send = (body, email = {}) => {
  const sent = [];
  const env = { EMAIL: { send: async (m) => { if (email.fail) throw new Error('down'); sent.push(m); return { messageId: '1' }; } }, ASSETS: { fetch: async () => new Response('asset') } };
  return worker.fetch(new Request('https://iziker.com/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), env).then(async (r) => ({ status: r.status, body: await r.json(), sent }));
};

test('a valid message is emailed to hello@iziker.com', async () => {
  const r = await send(good);
  assert.equal(r.status, 200);
  assert.equal(r.sent[0].to.email, 'hello@iziker.com');
  assert.equal(r.sent[0].replyTo.email, 'anna@example.com');
});
test('missing and non-text fields are refused, not crashed on', async () => {
  for (const b of [{}, { ...good, name: 5 }, { ...good, message: 'short' }, { ...good, email: 'nope' }]) assert.equal((await send(b)).status, 400);
});
test('HTML in a message is escaped', async () => {
  const r = await send({ ...good, message: '<script>alert(1)</script> hello there' });
  assert.ok(!r.sent[0].html.includes('<script>'));
});
test('the honeypot swallows spam quietly', async () => {
  const r = await send({ ...good, company: 'x' });
  assert.equal(r.body.ok, true);
  assert.equal(r.sent.length, 0);
});
test('a mail failure is reported to the visitor', async () => {
  assert.equal((await send(good, { fail: true })).status, 502);
});
