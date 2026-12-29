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

const post = (body, env, headers = {}) => worker.fetch(new Request('https://iziker.com/api/contact', { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) }), env);
test('with a queue the visitor does not wait for the email', async () => {
  const waiting = []; let mails = 0;
  const r = await post(good, { EMAIL: { send: async () => { mails++; } }, CONTACT_QUEUE: { send: async (m) => { waiting.push(m); } } });
  assert.equal(r.status, 200);
  assert.equal(mails, 0);
  assert.equal(waiting[0].email, 'anna@example.com');
});
test('if the queue is down the message is emailed directly', async () => {
  const sent = [];
  const r = await post(good, { EMAIL: { send: async (m) => { sent.push(m); } }, CONTACT_QUEUE: { send: async () => { throw new Error('over quota'); } } });
  assert.equal(r.status, 200);
  assert.equal(sent.length, 1);
});
test('the queue retries only the message that failed', async () => {
  const log = [];
  const msg = (name) => ({ body: { ...good, name }, ack: () => log.push(`${name} sent`), retry: () => log.push(`${name} retry`) });
  await worker.queue({ messages: [msg('Anna'), msg('Bela')] }, { EMAIL: { send: async (m) => { if (m.replyTo.name === 'Bela') throw new Error('down'); } } });
  assert.deepEqual(log.sort(), ['Anna sent', 'Bela retry']);
});
test('floods and oversized bodies are refused before any work', async () => {
  const env = { EMAIL: { send: async () => assert.fail('must not send') }, CONTACT_LIMIT: { limit: async () => ({ success: false }) } };
  assert.equal((await post(good, env)).status, 429);
  assert.equal((await post(good, env, { 'content-length': '70000' })).status, 413);
});

test('videos are sent in parts when a browser asks for a part', async () => {
  const env = { ASSETS: { fetch: async () => new Response('0123456789', { headers: { 'content-type': 'video/mp4', etag: '"a"' } }) } };
  const get = (range, more = {}) => worker.fetch(new Request('https://iziker.com/films/a.mp4', { headers: { range, ...more } }), env);
  for (const [range, status, where, body] of [['bytes=0-1', 206, 'bytes 0-1/10', '01'], ['bytes=7-', 206, 'bytes 7-9/10', '789'], ['bytes=-2', 206, 'bytes 8-9/10', '89'], ['bytes=5-99', 206, 'bytes 5-9/10', '56789'], ['bytes=10-', 416, 'bytes */10', '']]) {
    const r = await get(range);
    assert.deepEqual([r.status, r.headers.get('content-range'), await r.text()], [status, where, body]);
  }
  assert.equal((await get('bytes=0-1', { 'if-range': '"old"' })).status, 200);
});

test('the paths the Worker answers are routed to it', () => {
  const config = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
  const first = config.match(/"run_worker_first": \[([^\]]*)\]/)[1];
  for (const path of ['"/api/*"', '"/films/*"']) assert.ok(first.includes(path), path);
});
