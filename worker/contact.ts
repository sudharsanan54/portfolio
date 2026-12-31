// Takes a message from the contact form, checks it, and emails it to the owner. Nothing is stored or logged.

export interface ContactEnv {
  LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
  TURNSTILE_SECRET?: string;
  RESEND_API_KEY?: string;
  CONTACT_TO?: string;
}

const answer = (status: number, error?: string) => Response.json(error ? { error } : { sent: true }, { status });

const post = (url: string, body: unknown, headers = {}) =>
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });

export async function contact(request: Request, env: ContactEnv): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== 'POST') return answer(405, 'Use the contact form.');
  if (request.headers.get('Origin') !== url.origin) return answer(403, 'Use the contact form on this site.');
  // 2,000 characters can take 8 KB, and a spam check token 2 KB.
  if (!(Number(request.headers.get('Content-Length')) <= 20_000)) return answer(413, 'That message is too long.');
  if (!env.TURNSTILE_SECRET || !env.RESEND_API_KEY || !env.CONTACT_TO)
    return answer(503, 'The form is not ready yet. Please write to me on LinkedIn.');

  const form = await request.formData().catch(() => new FormData());
  const field = (name: string) => String(form.get(name) ?? '').trim();
  const [name, email, message, token] = [field('name'), field('email'), field('message'), field('token')];
  if (!name || name.length > 80 || /[\r\n]/.test(name)) return answer(400, 'Enter your name, up to 80 characters.');
  if (email.length > 200 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email))
    return answer(400, 'Enter an email address I can reply to, such as name@example.com.');
  if (!message || message.length > 2000) return answer(400, 'Write a message, up to 2,000 characters.');

  const visitor = request.headers.get('CF-Connecting-IP') ?? '';
  if (!(await env.LIMIT.limit({ key: visitor })).success)
    return answer(429, 'That is a lot of messages. Wait a minute, then send again.');

  try {
    const check = (await (
      await post('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: visitor,
      })
    ).json()) as { success?: boolean; action?: string; hostname?: string };
    if (!check.success || check.action !== 'contact' || check.hostname !== url.hostname)
      return answer(403, 'The spam check did not pass. Try again, or write to me on LinkedIn.');

    const sent = await post(
      'https://api.resend.com/emails',
      {
        from: 'Portfolio <onboarding@resend.dev>',
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `${message}\n\n${name}\n${email}`,
      },
      { Authorization: `Bearer ${env.RESEND_API_KEY}` },
    );
    if (sent.ok) return answer(200);
    // The status only: the answer could repeat an address.
    console.error(JSON.stringify({ event: 'contact email refused', status: sent.status }));
  } catch (error) {
    console.error(JSON.stringify({ event: 'contact failed', reason: error instanceof Error ? error.name : 'unknown' }));
  }
  return answer(502, 'Your message was not sent. Try again in a minute, or write to me on LinkedIn.');
}
