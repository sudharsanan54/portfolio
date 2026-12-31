import { message } from '../record/message.ts';

interface Turnstile {
  render(place: HTMLElement, options: object): void;
  getResponse(): string | undefined;
  reset(): void;
}
declare const turnstile: Turnstile | undefined;

const form = document.querySelector<HTMLFormElement>('#contact-form')!;
const problem = form.querySelector<HTMLElement>('[role=alert]')!;
const button = form.querySelector<HTMLButtonElement>('button')!;
const record = document.querySelector<HTMLElement>('#contact-message pre')!;
const thanks = document.querySelector<HTMLElement>('#sent')!;
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;

function show(sent = '') {
  const data = message({ name: field('name').value.trim(), text: field('message').value.trim(), sent });
  // Field names are coloured. Everything stays text, so nothing a visitor types can become part of the page.
  const parts = JSON.stringify(data, null, 2).split(/("\w+"(?=:))/);
  record.replaceChildren(
    ...parts.map((part, i) => {
      if (i % 2 === 0) return part;
      const key = document.createElement('span');
      key.className = 'key';
      key.textContent = part;
      return key;
    }),
  );
}

// The spam check comes from another company, so it loads only when someone starts to write.
form.addEventListener(
  'focusin',
  () => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = () => {
      const place = form.querySelector<HTMLElement>('#spam-check')!;
      const size = place.clientWidth < 300 ? 'compact' : 'normal';
      turnstile?.render(place, { sitekey: place.dataset['key'], action: 'contact', theme: 'light', size });
    };
    document.head.append(script);
  },
  { once: true },
);

form.addEventListener('input', () => {
  thanks.textContent = '';
  show();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const wrong = (
    [
      ['name', 'Enter your name.'],
      ['email', 'Enter an email address I can reply to, such as name@example.com.'],
      ['message', 'Write a message.'],
    ] as const
  ).find(([name]) => !field(name).value.trim() || !field(name).checkValidity());
  if (wrong) {
    problem.textContent = wrong[1];
    field(wrong[0]).focus();
    return;
  }
  const token = typeof turnstile === 'undefined' ? undefined : turnstile.getResponse();
  if (!token) {
    problem.textContent = 'The spam check has not finished. Wait a moment and send again, or write to me on LinkedIn.';
    return;
  }

  problem.textContent = '';
  button.disabled = true;
  button.textContent = 'Sending';
  const body = new FormData(form);
  body.set('token', token);
  try {
    const response = await fetch('/api/contact', { method: 'POST', body });
    if (!response.ok) throw new Error(((await response.json()) as { error: string }).error);
    show(new Date().toISOString().replace(/\.\d+/, ''));
    form.reset();
    location.hash = 'contact-message';
    thanks.textContent = 'Your message was sent. This is what it looks like as FHIR.';
  } catch (error) {
    // The server explains itself in plain words. Anything else is the connection.
    const known = error instanceof Error && error.constructor === Error && error.message;
    problem.textContent = known || 'Your message was not sent. Check your connection and try again.';
  }
  turnstile?.reset();
  button.disabled = false;
  button.textContent = 'Send message';
});
