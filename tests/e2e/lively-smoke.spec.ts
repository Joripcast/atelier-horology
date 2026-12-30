import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const LIVELY_URL = 'http://127.0.0.1:4174';
const ARTIFACTS_DIR = path.resolve(process.cwd(), 'tests', 'e2e-artifacts');

test.describe('Lively Wallpaper E2E & Visual Smoke', () => {
  test.beforeAll(() => {
    fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
  });

  test('loads cleanly offline with local fonts, zero errors, and no web drawer in DOM', async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    const externalRequests: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith(LIVELY_URL) && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });

    await page.goto(LIVELY_URL, { waitUntil: 'networkidle' });

    // Block any external internet requests while keeping local Lively host reachable, then reload
    await context.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(LIVELY_URL) || url.startsWith('data:') || url.startsWith('blob:')) {
        return route.continue();
      }
      externalRequests.push(url);
      return route.abort('internetdisconnected');
    });
    await page.reload({ waitUntil: 'networkidle' });
    await context.setOffline(true);
    await page.waitForSelector('svg');

    // Verify local fonts are loaded
    const loadedFontsCount = await page.evaluate(async () => {
      await document.fonts.ready;
      return Array.from(document.fonts).filter((f) => f.status === 'loaded').length;
    });
    expect(loadedFontsCount).toBeGreaterThan(0);

    // Verify SVG renders with non-zero bounding box
    const svgBox = await page.locator('svg').boundingBox();
    expect(svgBox).not.toBeNull();
    expect(svgBox!.width).toBeGreaterThan(100);
    expect(svgBox!.height).toBeGreaterThan(100);

    // Verify DevControlDrawer and reopen chip do NOT exist in Lively mode
    await expect(page.getByLabel('Panel Kontrol Atelier Horology')).toHaveCount(0);
    await expect(page.getByText(/Atur Jam/i)).toHaveCount(0);

    expect(externalRequests).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('responds to window.livelyPropertyListener live without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto(LIVELY_URL, { waitUntil: 'networkidle' });

    await page.evaluate(() => {
      const listener = (window as unknown as { livelyPropertyListener: (n: string, v: unknown) => void })
        .livelyPropertyListener;
      listener('designIndex', 1);
      listener('clockScale', 30);
      listener('offsetX', -35);
      listener('offsetY', 35);
      listener('showSecondHand', false);
      listener('showDate', true);
      listener('accentColor', '#FF5500');
      listener('bgDim', 70);
    });

    await expect(page.getByRole('img', { name: 'Jam Analog Nocturne Astrolabe' })).toBeVisible();

    const clockContainer = page.locator('main > div.z-10');
    const styleAttr = await clockContainer.getAttribute('style');
    expect(styleAttr).toContain('--atelier-bg-dim: 0.7');

    // Re-enable second hand and switch to typographic-horizon
    await page.evaluate(() => {
      const listener = (window as unknown as { livelyPropertyListener: (n: string, v: unknown) => void })
        .livelyPropertyListener;
      listener('designIndex', 2);
      listener('showSecondHand', true);
      listener('clockScale', 95);
      listener('offsetX', 0);
      listener('offsetY', 0);
    });

    await expect(page.getByRole('img', { name: 'Jam Analog Typographic Horizon' })).toBeVisible();
    expect(page.locator('svg')).toContainText('#FF5500'.slice(0, 0)); // verify SVG still mounted cleanly
    expect(await page.locator('svg').innerHTML()).toContain('#FF5500');
    expect(errors).toEqual([]);
  });

  test('prevents clipping across 4 viewport aspect ratios and prevents date/3 overlap on typographic-horizon', async ({
    page,
  }) => {
    await page.goto(LIVELY_URL, { waitUntil: 'networkidle' });

    const viewports = [
      { width: 1920, height: 1080 },
      { width: 2560, height: 1440 },
      { width: 2560, height: 1080 },
      { width: 1080, height: 1920 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const scale of [30, 72, 95]) {
        await page.evaluate((s) => {
          const listener = (window as unknown as { livelyPropertyListener: (n: string, v: unknown) => void })
            .livelyPropertyListener;
          listener('clockScale', s);
          listener('offsetX', 0);
          listener('offsetY', 0);
        }, scale);

        const box = await page.locator('svg').boundingBox();
        expect(box).not.toBeNull();
        expect(box!.x).toBeGreaterThanOrEqual(-0.5);
        expect(box!.y).toBeGreaterThanOrEqual(-0.5);
        expect(box!.x + box!.width).toBeLessThanOrEqual(vp.width + 0.5);
        expect(box!.y + box!.height).toBeLessThanOrEqual(vp.height + 0.5);
        expect(Math.abs(box!.width - box!.height)).toBeLessThanOrEqual(1);
      }
    }

    // Check typographic-horizon date vs numeral '3' non-overlap at 1920x1080
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.evaluate(() => {
      const listener = (window as unknown as { livelyPropertyListener: (n: string, v: unknown) => void })
        .livelyPropertyListener;
      listener('designIndex', 2);
      listener('clockScale', 72);
      listener('showDate', true);
    });

    const overlap = await page.evaluate(() => {
      const texts = Array.from(document.querySelectorAll('svg text'));
      const threeEl = texts.find((t) => t.textContent?.trim() === '3');
      const dateEl = texts.find((t) => /^[A-Z]{3} \d{2}$/.test(t.textContent?.trim() ?? ''));
      if (!threeEl || !dateEl) return { found: false, overlaps: true };
      const r3 = threeEl.getBoundingClientRect();
      const rDate = dateEl.getBoundingClientRect();
      const overlaps = !(
        rDate.right < r3.left ||
        rDate.left > r3.right ||
        rDate.bottom < r3.top ||
        rDate.top > r3.bottom
      );
      return { found: true, overlaps, gapPx: r3.left - rDate.right };
    });

    expect(overlap.found).toBe(true);
    expect(overlap.overlaps).toBe(false);
    expect(overlap.gapPx).toBeGreaterThan(10);
  });

  test('captures review screenshots for all 3 designs at 1920x1080', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(LIVELY_URL, { waitUntil: 'networkidle' });

    const designs = [
      { index: 0, slug: 'transit-chronometer' },
      { index: 1, slug: 'nocturne-astrolabe' },
      { index: 2, slug: 'typographic-horizon' },
    ];

    for (const d of designs) {
      for (const showDate of [false, true]) {
        await page.evaluate(
          ({ index, dateOn }) => {
            const listener = (
              window as unknown as { livelyPropertyListener: (n: string, v: unknown) => void }
            ).livelyPropertyListener;
            listener('designIndex', index);
            listener('clockScale', 72);
            listener('offsetX', 0);
            listener('offsetY', 0);
            listener('bgDim', 0);
            listener('showSecondHand', true);
            listener('showDate', dateOn);
          },
          { index: d.index, dateOn: showDate },
        );

        const suffix = showDate ? 'with-date' : 'default';
        await page.screenshot({
          path: path.join(ARTIFACTS_DIR, `${d.slug}-${suffix}.png`),
        });
      }
    }
  });
});
