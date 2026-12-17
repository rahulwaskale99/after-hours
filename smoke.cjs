const { chromium } = require('playwright-core');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const assert = require('node:assert/strict');

async function test() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const api = 'https://api.github.com/users/example/repos**';
    await page.route(api, (r) =>
      r.fulfill({
        json: [
          {
            name: 'dawn',
            language: 'JavaScript',
            description: '<b>hello</b>',
            stargazers_count: 26,
            fork: false,
          },
        ],
      }),
    );
    const url = pathToFileURL(resolve('index.html')).href;
    await page.goto(url);
    const click = (selector) => page.locator(selector).click();
    await page.waitForSelector('#boot', { state: 'hidden' });
    await click('#identity');
    assert.equal(await page.locator('#list button').count(), 8);
    await click('#close');
    await click('#create');
    await page.fill('#login', '@example');
    await click('#generate');
    await page.waitForSelector('#modal', { state: 'hidden' });
    await click('#identity');
    await click('#list button');
    assert.equal(await page.locator('#visit').getAttribute('href'), 'https://github.com/example/dawn');
    assert.equal(await page.locator('#details b').count(), 0);
    await click('#close');
    await page.setViewportSize({ width: 390, height: 844 });
    await click('#create');
    await click('#gift');
    await page.fill('#guest', 'Asha');
    await page.fill('#note', 'Hi <b>there</b>!');
    await click('#generate');
    assert.equal(await page.locator('#message').textContent(), 'Hi <b>there</b>!');
    await click('#land');
    await click('#share');
    const link = new URL(await page.locator('#link').inputValue());
    const params = new URLSearchParams(link.hash.slice(1));
    assert.equal(params.get('view'), '4');
    assert.equal(params.get('name'), 'Asha');
    await page.reload();
    await page.waitForSelector('#letter');
    assert.equal(await page.locator('#message b').count(), 0);
    await click('#land');
    for (const n of [1, 2, 3, 4, 0]) await click('[data-mode="' + n + '"]');
    assert.deepEqual(errors, []);
    console.log('Passed desktop, mobile, camera, project and message checks.');
  } finally {
    await browser.close();
  }
}
test().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
