// Prints the built /cv page to a PDF, and notes which text it was made from so a test can tell when it is out of date.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { preview } from 'astro';

const server = await preview({ logLevel: 'error' });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const response = await page.goto(`http://localhost:${server.port}/cv/`, { waitUntil: 'networkidle' });
  const [main] = (await response.text()).match(/<main[\s\S]*<\/main>/);
  await page.pdf({ path: 'public/sudharsanan-padmanaban-cv.pdf', preferCSSPageSize: true, tagged: true });
  writeFileSync('src/cv.sha256', `${createHash('sha256').update(main).digest('hex')}\n`);
} finally {
  await browser.close();
  await server.stop();
}
