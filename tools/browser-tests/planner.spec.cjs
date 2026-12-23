const fs = require('node:fs/promises');
const { test, expect } = require('@playwright/test');

// Test data stays in the test browser. No enquiry may reach the external backend.
test.beforeEach(async ({ page }) => {
  await page.route('https://script.google.com/**', route => route.abort());
});

const scenarios = [
  ['branding', 'Brand identity & logo design', 'Branding'],
  ['graphic', 'Graphic design, flyers & print', null],
  ['website', 'Website design & digital experiences', 'Website'],
  ['motion', 'Motion design & video editing', 'Video']
];

for (const [key, name, checkedNeed] of scenarios) {
  test(`${key}: usable brief and editable enquiry handoff without submission`, async ({ page }) => {
    const errors = [];
    const submitted = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { if (request.url().includes('script.google.com')) submitted.push(request.url()); });
    await page.goto(`/resources/project-planner/?service=${key}`);
    await expect(page.locator('#plan-service')).toHaveValue(key);
    await page.getByLabel('Who is it for?').fill('TEST: new customers reading on their phones.');
    await page.getByLabel('What should people understand or do?').fill('TEST: understand the offer and make an enquiry. Treat <b>this</b> as literal text.');
    await page.getByLabel('Project or business name').fill('TEST — ROVARD planner verification');
    await page.getByLabel('Timing', { exact: true }).selectOption({ label: 'Within a month' });
    await page.getByLabel('Content language').selectOption({ label: 'English and French' });
    await page.getByRole('button', { name: 'Build my brief' }).click();
    await expect(page.locator('#plan-result')).toBeVisible();
    const brief = await page.locator('#plan-output').inputValue();
    expect(brief).toContain(name);
    expect(brief).toContain('<b>this</b>');
    expect(brief).toContain('QUESTIONS TO RESOLVE BEFORE QUOTING');
    await expect(page.locator('#plan-result b')).toHaveCount(0);
    await expect(page.locator('#plan-status')).toContainText('Nothing has been submitted');
    if (key === 'branding') {
      await page.getByRole('button', { name: 'Copy brief', exact: true }).click();
      await expect(page.locator('#plan-status')).toContainText('Brief copied');
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(brief);
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Download .txt' }).click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toBe('rovard-project-brief.txt');
      expect(await fs.readFile(await download.path(), 'utf8')).toBe(brief);
      await page.screenshot({ path: test.info().outputPath('planner-generated-desktop.png'), fullPage: true });
    }
    await page.getByRole('link', { name: 'Add this to an enquiry' }).click();
    await expect(page).toHaveURL(new RegExp(`/contact/\\?brief=1&service=${key}$`));
    await expect(page.locator('textarea[name="message"]')).toHaveValue(brief);
    await expect(page.locator('select[name="when"]')).toHaveValue('Within a month');
    await expect(page.locator('.preview-selection')).toContainText('Review or edit');
    if (checkedNeed) await expect(page.getByRole('checkbox', { name: checkedNeed, exact: true })).toBeChecked();
    expect(await page.evaluate(() => sessionStorage.getItem('rovard-project-brief'))).toBeNull();
    expect(submitted).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('required answers, uncertain scope and changes to an existing brief', async ({ page }) => {
  await page.goto('/resources/project-planner/');
  await page.getByRole('button', { name: 'Build my brief' }).click();
  await expect(page.locator('#plan-result')).toBeHidden();
  await expect(page.locator('#plan-goal')).toBeFocused();
  await page.getByLabel('What is the main goal?').selectOption('unsure');
  await page.getByLabel('Who is it for?').fill('   ');
  await page.getByLabel('What should people understand or do?').fill('   ');
  await page.getByRole('button', { name: 'Build my brief' }).click();
  await expect(page.locator('#plan-result')).toBeHidden();
  expect(await page.locator('#plan-audience').evaluate(el => el.validationMessage)).toContain('spaces');
  await page.getByLabel('Who is it for?').fill('TEST: people exploring a new idea.');
  await page.getByLabel('What should people understand or do?').fill('TEST: help us decide the format.');
  await page.getByRole('button', { name: 'Build my brief' }).click();
  await expect(page.locator('#plan-recommendation')).toContainText('discovery conversation');
  await page.getByLabel('Who is it for?').fill('TEST: a changed audience.');
  await expect(page.locator('#plan-result')).toBeHidden();
  await page.getByRole('button', { name: 'Build my brief' }).click();
  expect(await page.locator('#plan-output').inputValue()).toContain('a changed audience');
});

test('JavaScript-disabled worksheet remains useful and never sends draft answers', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const requests = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto('http://127.0.0.1:8765/resources/project-planner/');
  await expect(page.getByRole('button', { name: 'Build my brief' })).toBeHidden();
  await page.getByText('Prefer a simple written checklist?').click();
  await expect(page.getByRole('link', { name: 'Use the regular enquiry form' })).toBeVisible();
  await page.getByLabel('Project or business name').fill('PRIVATE DRAFT TEST');
  await page.getByLabel('Project or business name').press('Enter');
  await expect(page).toHaveURL('http://127.0.0.1:8765/resources/project-planner/');
  expect(requests.some(url => url.includes('PRIVATE') || url.includes('script.google.com'))).toBe(false);
  await context.close();
});

test('all new routes fit desktop and mobile and have clear navigation', async ({ page }) => {
  const routes = ['/services/', '/services/brand-identity/', '/services/graphic-design/', '/services/website-design/', '/services/motion-design/', '/resources/project-planner/'];
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page.locator('nav#nav a').filter({ hasText: 'Services' })).toHaveAttribute('href', '/services/');
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (route === '/services/brand-identity/' || route === '/resources/project-planner/' || route === '/services/') {
        if (route === '/services/brand-identity/') await expect.poll(() => page.locator('.g-hero-art img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
        if (route === '/services/') {
          for (const image of await page.locator('.g-service-image img').all()) {
            await image.scrollIntoViewIfNeeded();
            await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
          }
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        }
        const name = route.replaceAll('/', '-').replace(/^-|-$/g, '') + '-' + width + '.png';
        await page.screenshot({ path: test.info().outputPath(name), fullPage: true });
      }
    }
  }
  expect(errors).toEqual([]);
});
