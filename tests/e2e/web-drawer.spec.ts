import { expect, test } from '@playwright/test';

const WEB_URL = 'http://127.0.0.1:4175';

test.describe('Web Mode DevControlDrawer E2E', () => {
  test('supports H, Ctrl+Shift+C, Escape shortcuts, ignores H in input, persists localStorage, and resets', async ({
    page,
  }) => {
    await page.goto(WEB_URL, { waitUntil: 'networkidle' });

    const drawer = page.getByLabel('Panel Kontrol Atelier Horology');
    await expect(drawer).toBeVisible();

    // Pressing H inside select must NOT close drawer
    const select = page.getByLabel('Desain Jam');
    await select.focus();
    await page.keyboard.press('h');
    await expect(drawer).toBeVisible();

    // Blur and press H -> hides drawer
    await select.evaluate((el) => (el as HTMLElement).blur());
    await page.keyboard.press('h');
    await expect(drawer).toBeHidden();
    await expect(page.getByText(/Atur Jam/i)).toBeVisible();

    // Ctrl+Shift+C reopens drawer
    await page.keyboard.press('Control+Shift+C');
    await expect(drawer).toBeVisible();

    // Escape closes drawer, then reopen via button
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await page.getByText(/Atur Jam/i).click();
    await expect(drawer).toBeVisible();

    // Change design + showDate and verify localStorage persistence across reload
    await select.selectOption('typographic-horizon');
    await page.getByLabel('Tampilkan Tanggal Ringkas').check();
    await page.reload({ waitUntil: 'networkidle' });

    await expect(page.getByLabel('Desain Jam')).toHaveValue('typographic-horizon');
    await expect(page.getByLabel('Tampilkan Tanggal Ringkas')).toBeChecked();

    // Reset ke Default
    await page.getByRole('button', { name: 'Reset ke Default' }).click();
    await expect(page.getByLabel('Desain Jam')).toHaveValue('transit-chronometer');
    await expect(page.getByLabel('Tampilkan Tanggal Ringkas')).not.toBeChecked();
  });
});
