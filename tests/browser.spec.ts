// Suites 5–8: interactions, forms, responsive/visual and console/network, in Chromium against `astro preview`.
import fs from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import { builtPages } from './helpers';

const THIRD_PARTY = /googletagmanager|google-analytics|clarity\.ms|salesiq|zohopublic/;
// Never send anything to Zoho Campaigns or trackers from tests.
const guard = (page: Page) => page.route(/maillist-manage|googletagmanager|google-analytics|clarity\.ms|salesiq|zohopublic/, (r) => r.abort());

test.describe('5 Navigation and interactions', () => {
  test('desktop dropdowns open on hover and on keyboard focus; Esc closes', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const services = page.locator('#main-nav .menu > li').first();
    await services.hover();
    await expect(services.locator('> .sub')).toBeVisible();
    await page.mouse.move(5, 500);
    await page.locator('#main-nav .menu > li').nth(4).locator('> .parent').focus(); // Insights
    await expect(page.locator('#main-nav .menu > li').nth(4).locator('> .sub')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#main-nav .menu > li').nth(4).locator('> .sub')).toBeHidden();
  });

  test('header turns white with the dark logo after scrolling', async ({ page }) => {
    await page.goto('/about-us/');
    await expect(page.locator('.logo-w')).toBeVisible();
    await page.mouse.wheel(0, 600);
    await expect(page.locator('.site-header')).toHaveClass(/scrolled/);
    await expect(page.locator('.logo-b')).toBeVisible();
  });

  test('mobile menu at 390px: burger, per-parent toggles, Esc', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('#main-nav')).toBeHidden();
    await page.click('.burger');
    await expect(page.locator('#main-nav')).toBeVisible();
    const services = page.locator('#main-nav .menu > li').first();
    await expect(services.locator('> .sub')).toBeHidden();
    await services.locator('> .sub-toggle').click();
    await expect(services.locator('> .sub')).toBeVisible();
    await expect(services.locator('> .sub-toggle')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator('#main-nav')).toBeHidden();
  });

  test('hero and testimonial carousels have progress tabs that change slide; autoplay advances', async ({ page }) => {
    await page.goto('/');
    const navs = page.locator('.car-nav');
    await expect(navs).toHaveCount(2);
    const hero = navs.first();
    await hero.locator('.car-tab').nth(2).click();
    await expect(hero.locator('.car-tab').nth(2)).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.car-hero .slide.is-active')).toHaveCount(1);
    await page.mouse.move(5, 5); // un-hover so autoplay resumes
    await expect(hero.locator('.car-tab').nth(3)).toHaveAttribute('aria-current', 'true', { timeout: 10000 });
  });

  test('product showcase tabs switch panels with arrow keys', async ({ page }) => {
    await page.goto('/');
    const tabs = page.locator('.ps [role=tab]');
    await expect(tabs).toHaveCount(10);
    await tabs.first().focus();
    await page.keyboard.press('ArrowDown');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(page.locator('.ps-panel.is-active')).toHaveAttribute('id', await tabs.nth(1).getAttribute('aria-controls') ?? '');
  });

  test('service page section nav highlights the section scrolled to', async ({ page }) => {
    await page.goto('/oracle-cloud-implementation/');
    const link = page.locator('.section-nav a').nth(2);
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'true');
    expect(await page.evaluate(() => location.hash)).toBe('#oic-solutions');
  });

  test('logo carousel animates and counters count up', async ({ page }) => {
    await page.goto('/');
    const marquee = page.locator('.m.slider.marquee .marquee-inner').first();
    await expect(marquee).toHaveCSS('animation-name', 'fp-marquee');
    const num = page.locator('.counter .num').first();
    await num.scrollIntoViewIfNeeded();
    await expect(num).toHaveText('350+', { timeout: 5000 }); // home counter from content v3
  });

  test('accordions toggle', async ({ page }) => {
    const path = builtPages().find(([, h]) => h.includes('<details class="m toggle'))![0];
    await page.goto(path);
    const d = page.locator('details.toggle').first();
    await d.locator('summary').click();
    await expect(d).toHaveAttribute('open', '');
  });

  test('blog filter tabs filter the server-rendered list', async ({ page }) => {
    await page.goto('/blogs/');
    const cards = page.locator('#blog-list .card');
    const all = await cards.count();
    expect(all).toBeGreaterThan(90);
    await page.click('button.tab[data-filter="Knowledge Articles"]');
    // The list updates inside a View Transition (async), so wait for it.
    await expect.poll(() => page.locator('#blog-list .card:visible').count()).toBeLessThan(all);
    expect(await page.locator('#blog-list .card:visible').count()).toBeGreaterThan(0);
    await expect(page.locator('#blog-count')).toContainText('posts shown');
    await page.click('button.tab[data-filter=""]');
    await expect(page.locator('#blog-list .card:visible')).toHaveCount(all);
  });

  test('consent banner gates third-party scripts', async ({ page }) => {
    const hits: string[] = [];
    page.on('request', (r) => { if (THIRD_PARTY.test(r.url())) hits.push(r.url()); });
    await guard(page);
    await page.goto('/');
    await page.waitForTimeout(1500);
    expect(hits).toEqual([]);
    await page.click('#consent [data-act=all]');
    await expect.poll(() => hits.some((u) => u.includes('googletagmanager.com/gtm.js'))).toBe(true);
    await expect(page.locator('#consent')).toBeHidden();
    await page.reload();
    await expect(page.locator('#consent')).toBeHidden();
  });
});

test.describe('6 Forms (requests to Zoho are aborted)', () => {
  const formPages = builtPages().filter(([, h]) => h.includes('maillist-manage.in/weboptin.zc')).map(([p]) => p);
  test('Zoho forms exist on the expected pages', () => expect(formPages.length).toBeGreaterThanOrEqual(15));
  for (const p of formPages) {
    test(`Zoho form on ${p}: action, fields, validation on empty submit`, async ({ page }) => {
      const sent: string[] = [];
      page.on('request', (r) => { if (/maillist-manage/.test(r.url()) && r.method() === 'POST') sent.push(r.url()); });
      await guard(page);
      await page.goto(p);
      const form = page.locator('form[action*="maillist-manage.in/weboptin.zc"]').first();
      await expect(form).toHaveAttribute('method', 'post');
      await expect(form.locator('input[name="CONTACT_EMAIL"]')).toHaveCount(1);
      await expect(form.locator('input[name="zc_formIx"]')).toHaveCount(1);
      await form.scrollIntoViewIfNeeded();
      await form.locator('[type=submit]').click();
      const invalid = await form.locator('input[name="CONTACT_EMAIL"]').evaluate((el: HTMLInputElement) => !el.validity.valid && el.validationMessage.length > 0);
      expect(invalid).toBe(true);
      expect(sent).toEqual([]);
    });
  }
});

test.describe('7 Responsive and visual', () => {
  const sample = ['/', '/oracle-cloud-implementation/', '/case-studies/pension-insurance-corporation-pic/', '/insights/oracle-ai-reporting/', '/careers/oracle-cloud-technical-fresher/', '/privacy-policy/', '/learning-videos/developing-a-business-case/', '/oracle-ai-webinar/', '/blogs/', '/blog/erp-end-user-training/', '/blog/category/blogs/cloud-transformation/', '/blog/tag/oracle-cloud/'];
  for (const width of [1440, 1024, 768, 390]) {
    test(`no horizontal overflow at ${width}px + screenshots`, async ({ page }) => {
      test.setTimeout(240_000);
      await guard(page);
      await page.setViewportSize({ width, height: 900 });
      const overflow: string[] = [];
      for (const p of sample) {
        await page.goto(p);
        await page.evaluate(() => localStorage.setItem('fp-consent', 'necessary'));
        if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) overflow.push(p);
        // Scroll through first (as capture-wp.mjs does) so lazy images, counters and fade-ins run before the screenshot.
        await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); } scrollTo(0, 0); });
        await page.waitForTimeout(1600);
        const name = p.replace(/^\/|\/$/g, '').replace(/\//g, '__') || 'home';
        fs.mkdirSync(`migration/visual-report/astro/${name}`, { recursive: true });
        await page.screenshot({ path: `migration/visual-report/astro/${name}/${width}.png`, fullPage: true });
      }
      expect(overflow).toEqual([]);
    });
  }
});

test.describe('8 Console and network', () => {
  const all = builtPages().map(([p]) => p);
  const chunks = Array.from({ length: 8 }, (_, i) => all.filter((_, j) => j % 8 === i));
  chunks.forEach((chunk, i) => {
    test(`no console errors or failed same-origin requests (batch ${i + 1}/8, ${chunk.length} pages)`, async ({ page }) => {
      test.setTimeout(600_000);
      await guard(page);
      const errors: string[] = [];
      let current = '';
      // Only this site's own errors count: messages from cross-origin embeds (Vimeo/YouTube players) are ignored.
      page.on('console', (m) => { if (m.type() === 'error' && (m.location().url || 'http://localhost:4480').startsWith('http://localhost:4480')) errors.push(`${current}: ${m.text()}`); });
      page.on('pageerror', (e) => errors.push(`${current}: ${e.message}`));
      page.on('response', (r) => { if (r.url().startsWith('http://localhost:4480') && r.status() >= 400) errors.push(`${current}: ${r.status()} ${r.url()}`); });
      for (const p of chunk) { current = p; await page.goto(p, { waitUntil: 'load' }); }
      // Aborted third-party requests log "Failed to load resource" errors; those are the test guard, not the site.
      expect(errors.filter((e) => !/Failed to load resource: net::ERR_FAILED/.test(e))).toEqual([]);
    });
  });
});
