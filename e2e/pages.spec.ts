import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const [path, heading, status] of [
  ['/', 'Sudharsanan Padmanaban', 200],
  ['/cv/', 'Sudharsanan Padmanaban', 200],
  ['/projects/dues/', 'Dues', 200],
  ['/nothing-here', 'No page here', 404],
] as const) {
  test(`${path} loads cleanly`, async ({ page, baseURL }) => {
    const problems: string[] = [];
    const elsewhere: string[] = [];
    page.on('console', (m) => {
      // The browser logs the 404 itself, which is what that page is for.
      if (m.type() === 'error' && !(status === 404 && m.text().includes('404'))) problems.push(m.text());
    });
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('request', (r) => {
      if (!r.url().startsWith(baseURL ?? '')) elsewhere.push(r.url());
    });

    const response = await page.goto(path, { waitUntil: 'networkidle' });
    expect(response?.status()).toBe(status);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    expect(await page.evaluate(() => document.fonts.check('16px "Hedvig Letters Serif"'))).toBe(true);
    expect(problems).toEqual([]);
    expect(elsewhere).toEqual([]);

    const extraWidth = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(extraWidth).toBeLessThanOrEqual(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test('security headers are sent, and search engines stay away until launch', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  expect(headers['content-security-policy']).toContain("default-src 'none'");
  expect(headers['content-security-policy']).not.toContain('unsafe');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-robots-tag']).toBe('noindex');
});

test('no email address or phone number is published', async ({ request }) => {
  for (const path of ['/', '/cv/', '/projects/dues/'])
    expect(await (await request.get(path)).text()).not.toMatch(/mailto:|tel:|[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
});

test('the CV as a PDF says the same as the page', async ({ request }) => {
  const [main = ''] = (await (await request.get('/cv/')).text()).match(/<main[\s\S]*<\/main>/) ?? [];
  const made = readFileSync('src/cv.sha256', 'utf8').trim();
  expect(createHash('sha256').update(main).digest('hex'), 'Run: npm run build && npm run cv').toBe(made);
  const pdf = await request.get('/sudharsanan-padmanaban-cv.pdf');
  expect(pdf.headers()['content-type']).toBe('application/pdf');
});

test('each FHIR record is published at the address the bundle gives', async ({ request }) => {
  const response = await request.get('/fhir/bundle.json');
  expect(response.headers()['content-type']).toBe('application/fhir+json; charset=utf-8');
  const { entry } = (await response.json()) as { entry: { fullUrl: string; resource: unknown }[] };
  expect(entry.length).toBeGreaterThan(0);
  for (const { fullUrl, resource } of entry) {
    const record = await request.get(new URL(fullUrl).pathname);
    expect(record.headers()['content-type']).toBe('application/fhir+json; charset=utf-8');
    expect(await record.json()).toEqual(resource);
  }
});
