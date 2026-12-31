import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { contact } from './contact.ts';

const site = 'https://portfolio.example';
const env = {
  LIMIT: { limit: async () => ({ success: true }) },
  TURNSTILE_SECRET: 'turnstile',
  RESEND_API_KEY: 'resend',
  CONTACT_TO: 'owner@example.com',
};
const good = { name: 'Asha', email: 'asha@example.com', message: 'Hello <b>there</b>', token: 'token' };

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** Stands in for Turnstile and Resend, and keeps what was sent to each. */
function services({ check = {}, email = 200 }: { check?: object; email?: number | Error } = {}) {
  const calls: { url: string; body: Record<string, unknown> }[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(String(init.body)) });
    if (url.includes('turnstile'))
      return Response.json({ success: true, action: 'contact', hostname: 'portfolio.example', ...check });
    if (email instanceof Error) throw email;
    return Response.json({}, { status: email });
  }) as typeof fetch;
  return calls;
}

async function send(fields: Record<string, string>, options: { env?: object; origin?: string; length?: string } = {}) {
  const body = new URLSearchParams(fields).toString();
  const response = await contact(
    new Request(`${site}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': options.length ?? String(body.length),
        Origin: options.origin ?? site,
      },
      body,
    }),
    { ...env, ...options.env },
  );
  return { status: response.status, ...((await response.json()) as { sent?: boolean; error?: string }) };
}

test('a good message is emailed to the owner only, as plain text, with the visitor as the reply address', async () => {
  const calls = services();
  assert.deepEqual(await send(good), { status: 200, sent: true });
  const { body } = calls[1]!;
  assert.deepEqual(body['to'], ['owner@example.com']);
  assert.equal(body['reply_to'], 'asha@example.com');
  assert.match(String(body['text']), /^Hello <b>there<\/b>\n/);
  assert.equal(body['html'], undefined);
});

test('bad fields are refused before any service is called', async () => {
  const calls = services();
  for (const bad of [
    { name: ' ' },
    { name: 'x'.repeat(81) },
    { name: 'Asha\r\nBcc: everyone@example.com' },
    { email: 'asha' },
    { email: 'a@example.com, b@example.com' },
    { email: 'a@example.com\nBcc: b@example.com' },
    { message: '' },
    { message: 'x'.repeat(2001) },
  ])
    assert.equal((await send({ ...good, ...bad })).status, 400, JSON.stringify(bad).slice(0, 60));
  assert.equal(calls.length, 0);
});

test('other sites, huge messages and other methods are refused', async () => {
  const calls = services();
  assert.equal((await send(good, { origin: 'https://elsewhere.example' })).status, 403);
  assert.equal((await send(good, { length: '20001' })).status, 413);
  assert.equal((await send(good, { length: 'unknown' })).status, 413);
  assert.equal((await contact(new Request(`${site}/api/contact`), env)).status, 405);
  assert.equal(calls.length, 0);
});

test('no email is sent unless the spam check passed, for this form, on this site', async () => {
  for (const check of [{ success: false }, { action: 'other' }, { hostname: 'elsewhere.example' }]) {
    const calls = services({ check });
    assert.equal((await send(good)).status, 403);
    assert.equal(calls.length, 1);
  }
});

test('a visitor who sends too much is slowed down', async () => {
  const calls = services();
  const slow = { LIMIT: { limit: async () => ({ success: false }) } };
  assert.equal((await send(good, { env: slow })).status, 429);
  assert.equal(calls.length, 0);
});

test('failures say so, and logs never hold what the visitor wrote', async (t) => {
  const log = t.mock.method(console, 'error', () => {});
  for (const email of [500, new Error('asha@example.com')]) {
    services({ email });
    assert.equal((await send(good)).status, 502);
  }
  assert.equal(log.mock.callCount(), 2);
  assert.doesNotMatch(JSON.stringify(log.mock.calls.map((call) => call.arguments)), /asha|Hello|owner@/i);
});

test('without its keys, the form says it is not ready', async () => {
  const calls = services();
  assert.equal((await send(good, { env: { RESEND_API_KEY: undefined } })).status, 503);
  assert.equal(calls.length, 0);
});
