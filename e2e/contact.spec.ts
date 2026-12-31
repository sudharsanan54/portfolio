import { expect, test, type Page } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

/** Stands in for the spam check, which is another company's script. */
const spamCheck = (page: Page, token = 'token') =>
  page.route('https://challenges.cloudflare.com/**', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `window.turnstile = { render() {}, reset() {}, getResponse: () => '${token}' };`,
    }),
  );

async function write(page: Page) {
  await page.goto('/#contact');
  await page.getByLabel('Your name').fill('Asha');
  await page.getByLabel('Your email').fill('asha@example.com');
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello <img src=x onerror=alert(1)> "there": you');
  await page.waitForFunction(() => 'turnstile' in window);
}

test('the record fills in as you write, as text only', async ({ page }) => {
  await spamCheck(page);
  await write(page);
  await page.getByRole('link', { name: 'See it as data' }).click();
  const record = page.locator('#contact-message pre');
  await expect(record).toBeVisible();
  const data = JSON.parse((await record.textContent()) ?? '');
  expect(data).toMatchObject({
    status: 'preparation',
    sender: { display: 'Asha' },
    payload: [{ contentString: 'Hello <img src=x onerror=alert(1)> "there": you' }],
  });
  await expect(record.locator('img')).toHaveCount(0);
  expect(JSON.stringify(data)).not.toContain('asha@example.com');
});

test('a sent message turns the leaflet over and says so', async ({ page }) => {
  await spamCheck(page);
  let posted = '';
  await page.route('**/api/contact', async (route) => {
    posted = route.request().postData() ?? '';
    await route.fulfill({ json: { sent: true } });
  });
  await write(page);
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('status')).toHaveText(/Your message was sent/);
  await expect(page.locator('#contact-message pre')).toContainText('"status": "completed"');
  for (const part of ['Asha', 'asha@example.com', 'Hello <img', 'token']) expect(posted).toContain(part);
  await page.getByRole('link', { name: 'Read', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Message' })).toHaveValue('');
});

test('a failure is explained, and nothing written is lost', async ({ page }) => {
  await spamCheck(page);
  await page.route('**/api/contact', (route) => route.fulfill({ status: 502, json: { error: 'It was not sent.' } }));
  await write(page);
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('alert')).toHaveText('It was not sent.');
  await page.unroute('**/api/contact');
  await page.route('**/api/contact', (route) => route.abort());
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('alert')).toHaveText(/Check your connection/);
  await expect(page.getByRole('textbox', { name: 'Message' })).toHaveValue(/^Hello/);
  await expect(page.getByRole('button', { name: 'Send message' })).toBeEnabled();
});

test('mistakes are explained, and the cursor goes to the field', async ({ page }) => {
  await spamCheck(page, '');
  await page.goto('/#contact');
  const send = page.getByRole('button', { name: 'Send message' });
  await send.click();
  await expect(page.getByRole('alert')).toHaveText('Enter your name.');
  await expect(page.getByLabel('Your name')).toBeFocused();
  await page.getByLabel('Your name').fill('Asha');
  await page.getByLabel('Your email').fill('asha');
  await send.click();
  await expect(page.getByRole('alert')).toHaveText(/name@example.com/);
  await page.getByLabel('Your email').fill('asha@example.com');
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello');
  await send.click();
  await expect(page.getByRole('alert')).toHaveText(/spam check has not finished/);
});

test('the real server refuses other sites, and answers FHIR questions in FHIR', async ({ request, baseURL }) => {
  const other = await request.post('/api/contact', {
    headers: { Origin: 'https://elsewhere.example' },
    form: { name: 'Asha' },
  });
  expect(other.status()).toBe(403);
  const empty = await request.post('/api/contact', { headers: { Origin: baseURL ?? '' }, form: { name: '' } });
  // 503 without keys, on a computer or a preview. 400 on the live site.
  expect([400, 503]).toContain(empty.status());
  expect((await empty.json()).error).toBeTruthy();

  const missing = await request.get('/fhir/Practitioner/nobody');
  expect(missing.status()).toBe(404);
  expect(missing.headers()['content-type']).toContain('application/fhir+json');
  expect((await missing.json()).resourceType).toBe('OperationOutcome');
});
