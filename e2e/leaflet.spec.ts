import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import * as career from '../src/record/career.ts';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

const panels = ['start', 'work', 'study', 'skills', 'projects', 'recognition', 'contact'];
const front = (page: Page, id: string) => page.locator(`#${id} .front .inside`);
const back = (page: Page, id: string) => page.locator(`#${id} .back .inside`);

test('one panel is open at a time, and Back returns to the last one', async ({ page }) => {
  await page.goto('/');
  await expect(front(page, 'start')).toBeVisible();
  for (const id of panels.slice(1)) {
    await page.locator(`#${id} .front .spine`).click();
    await expect(front(page, id)).toBeVisible();
    await expect(page.locator('.inside:visible')).toHaveCount(1);
    await expect(page).toHaveURL(`/#${id}`);
  }
  await page.goBack();
  await expect(front(page, 'recognition')).toBeVisible();
});

test('the switch turns the leaflet over and back, on the same panel', async ({ page }) => {
  await page.goto('/#skills');
  await page.getByRole('link', { name: 'FHIR R4' }).click();
  await expect(back(page, 'skills')).toBeVisible();
  await expect(front(page, 'skills')).toBeHidden();
  await expect(page.getByRole('link', { name: 'FHIR R4' })).toHaveAttribute('aria-current', 'true');
  await page.getByRole('link', { name: 'Read', exact: true }).click();
  await expect(front(page, 'skills')).toBeVisible();
});

test('a job leads to its own record, and another can be picked', async ({ page }) => {
  await page.goto('/#work');
  await page.locator('#work .fact', { hasText: 'Programmer Analyst' }).click();
  const shown = page.locator('#work .record:visible');
  await expect(shown).toHaveCount(1);
  await expect(shown.locator('pre')).toContainText('"id": "programmer-analyst"');
  await back(page, 'work').getByRole('link', { name: 'Senior Software Engineer' }).click();
  await expect(shown.locator('pre')).toContainText('"id": "senior-software-engineer"');
});

test('the data on the page is the published record', async ({ page, request }) => {
  await page.goto('/#work-technical-leader');
  const shown = page.locator('#work .record:visible');
  await expect(page.locator('#work .picks')).toBeInViewport({ ratio: 1 });
  const link = await shown.getByRole('link', { name: 'Open this record' }).getAttribute('href');
  expect(JSON.parse((await shown.locator('pre').textContent()) ?? '')).toEqual(
    await (await request.get(link ?? '')).json(),
  );
});

test('an unknown address opens the first panel', async ({ page }) => {
  await page.goto('/#nothing');
  await expect(front(page, 'start')).toBeVisible();
});

test('works from the keyboard', async ({ page }) => {
  await page.goto('/');
  await page.locator('#work .front .spine').focus();
  await page.keyboard.press('Enter');
  await expect(front(page, 'work')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('#work .fact').first()).toBeFocused();
});

test('every panel is accessible and fits, on both sides', async ({ page }) => {
  test.slow();
  for (const id of panels)
    for (const side of ['Read', 'FHIR R4']) {
      await page.goto(`/#${id}`);
      await page.locator('.switch').getByRole('link', { name: side, exact: true }).click();
      const inside = side === 'Read' ? front(page, id) : back(page, id);
      await expect(inside).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations, `${id}, ${side}`).toEqual([]);
      const extra = await inside.evaluate((el) => [
        el.scrollWidth - el.clientWidth,
        document.documentElement.scrollWidth - window.innerWidth,
      ]);
      expect(Math.max(...extra), `${id}, ${side}`).toBeLessThanOrEqual(0);
    }
});

test('still opens and turns when its script never arrives', async ({ page }) => {
  await page.route('**/*.js', (route) => route.abort());
  await page.goto('/');
  await expect(front(page, 'start')).toBeVisible();
  await page.locator('#work .front .spine').click();
  await expect(front(page, 'work')).toBeVisible();
  await expect(page.locator('.inside:visible')).toHaveCount(1);
  await page.locator('#work .fact', { hasText: 'Programmer Analyst' }).click();
  await expect(back(page, 'work')).toBeVisible();
  await expect(page.locator('#work .record:visible pre')).toContainText('"id": "programmer-analyst"');
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('both sides are open, and every fact is on the reading side', async ({ page }) => {
    await page.goto('/');
    for (const id of panels) {
      await expect(front(page, id)).toBeVisible();
      await expect(back(page, id)).toBeVisible();
    }
    const text = (await page.locator('.front').allInnerTexts()).join('\n');
    const { person, jobs, study, skills, certificates, awards, live, planned } = career;
    for (const fact of [
      person.name,
      person.city,
      ...jobs.flatMap((job) => [job.title, job.org]),
      ...study.flatMap((course) => [course.title, course.org, course.note]),
      ...skills.flatMap((list) => list.items),
      ...certificates,
      ...awards.map((award) => award.title),
      ...[...live, ...planned].flatMap((project) => [project.name, project.line]),
    ])
      expect(text).toContain(fact);
    for (const url of [person.linkedin, person.github, ...live.map((site) => site.url)])
      await expect(page.locator(`.front a[href="${url}"]`)).toBeVisible();
  });
});

test('the CV and a project page are one click away, and lead back', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Read my CV' }).click();
  await expect(page).toHaveURL('/cv/');
  await page.getByRole('link', { name: 'Back to the leaflet' }).click();
  await page.goto('/#projects');
  await page.getByRole('link', { name: 'How Dues was built' }).click();
  await page.getByRole('link', { name: 'Back to projects' }).click();
  await expect(front(page, 'projects')).toBeVisible();
});
