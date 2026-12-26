// Starts the real app with a stand-in for the email service, so nothing is ever sent.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';

const outbox = [];
let refuse = false;
const service = createServer((req, res) => {
  let body = '';
  req.on('data', (part) => { body += part; });
  req.on('end', () => {
    outbox.push(JSON.parse(body));
    res.writeHead(refuse ? 422 : 200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(refuse ? { name: 'validation_error', message: 'private reason', statusCode: 422 } : { id: 'test' }));
  });
});
const listen = (server) => new Promise((done) => { server.listen(0, '127.0.0.1', () => done(`http://127.0.0.1:${server.address().port}`)); });

let base;
let server;
let visitor = 0;
before(async () => {
  Object.assign(process.env, {
    NODE_ENV: 'production', MONGODB_URI: '', ADMIN_API_KEY: '', EMAIL_PASS: '',
    EMAIL_USER: 'owner@example.com', RESEND_API_KEY: 're_test', RESEND_BASE_URL: await listen(service),
  });
  const { default: app } = await import('../index.js');
  server = createServer(app);
  base = await listen(server);
});
after(() => { server.close(); service.close(); });

const good = { name: 'Asha', email: 'asha@example.com', subject: 'Reel', message: 'Hello\nthere' };
const post = async (body, headers = {}) => {
  const res = await fetch(`${base}/api/email/send`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-connecting-ip': `10.0.0.${visitor += 1}`, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: res.status, headers: res.headers, body: await res.json() };
};

test('a normal message is delivered', async () => {
  const { status, body } = await post(good);
  assert.equal(status, 200);
  assert.equal(body.success, true);
  const mail = outbox.at(-1);
  assert.equal(mail.reply_to, 'asha@example.com');
  assert.equal(mail.subject, 'Portfolio Contact: Reel');
  assert.match(mail.html, /Hello<br>there/);
});

test('malformed messages are refused and the server keeps running', async () => {
  const sent = outbox.length;
  const bad = [
    { ...good, message: { a: 1 } }, { ...good, name: ['x'] }, { ...good, email: 5 }, { ...good, subject: true }, { ...good, message: '   ' },
    {}, [], null, '"text"', '{bad', { ...good, email: 'not an address' }, { ...good, email: 'a@b.co, c@d.co' }, { ...good, message: 'a'.repeat(6001) },
  ];
  for (const body of bad) assert.equal((await post(body)).status, 400, JSON.stringify(body)?.slice(0, 60));
  assert.equal((await post({ ...good, message: 'a'.repeat(200000) })).status, 413);
  assert.equal(outbox.length, sent);
  assert.equal((await fetch(`${base}/health`)).status, 200);
});

test('code in the form arrives as plain text', async () => {
  const code = '<a href="https://evil.example">Click</a><img src=x onerror=alert(1)>';
  await post({ ...good, name: code, subject: `${code}\r\nBcc: someone@example.com`, message: code });
  const mail = outbox.at(-1);
  assert.doesNotMatch(mail.html, /<a |<img/);
  assert.match(mail.html, /&lt;a href=/);
  assert.doesNotMatch(mail.subject, /[\r\n]/);
});

test('a visitor can send five messages, then has to wait; others are not affected', async () => {
  const from = { 'cf-connecting-ip': '192.0.2.1' };
  for (let i = 0; i < 5; i += 1) assert.equal((await post(good, from)).status, 200);
  const { status, headers, body } = await post(good, from);
  assert.equal(status, 429);
  assert.ok(Number(headers.get('retry-after')) > 0);
  assert.match(body.message, /15 minutes/);
  assert.equal((await post(good)).status, 200);
});

test('failures never reveal internal details', async () => {
  refuse = true;
  const failed = await post(good);
  refuse = false;
  assert.equal(failed.status, 500);
  assert.doesNotMatch(JSON.stringify(failed.body), /private reason/);

  const broken = await fetch(`${base}/api/projects/%E0%A4%A`);
  assert.equal(broken.status, 400);
  assert.doesNotMatch(await broken.text(), /decode|param/);
  const stranger = await fetch(`${base}/api/projects`, { headers: { origin: 'https://evil.example' } });
  assert.equal(stranger.status, 403);
  assert.equal(stranger.headers.get('access-control-allow-origin'), null);
  assert.equal(stranger.headers.get('x-powered-by'), null);
});

test('the site can still reach everything it uses', async () => {
  const headers = { origin: 'https://umeshkumar.online' };
  for (const path of ['/health', '/api/projects', '/api/videos']) {
    const res = await fetch(base + path, { headers });
    assert.equal(res.status, 200, path);
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://umeshkumar.online');
  }
});

test('the day limit stops a flood from many addresses', async () => {
  let refused = 0;
  for (let i = 0; i < 90; i += 1) refused += (await post(good)).status === 429;
  assert.ok(refused > 0);
  assert.ok(outbox.length <= 80);
});
