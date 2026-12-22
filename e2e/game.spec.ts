import { expect, test, type Locator, type Page } from '@playwright/test';

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  return errors;
}

const expectNoOverflow = async (page: Page) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
};

const expectImagesReady = (page: Page) =>
  page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())).then(() => undefined));

const expectInside = async (locator: Locator, width: number) => {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(width);
};

test('xếp đội, lưu, tải lại, đánh tới kết quả và chơi lại', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Đội Hình', exact: true }).click();

  const power = page.getByTestId('team-power');
  const before = await power.textContent();
  await page.getByRole('button', { name: 'Loại Kỷ Thừa Phong khỏi đội' }).click();
  await expect(page.getByTestId('slot-2')).toHaveAttribute('data-hero', '');
  await expect(power).not.toHaveText(before ?? '');
  await expect(page.getByRole('button', { name: /chiến đấu/i })).toBeDisabled();

  await page.getByTestId('roster-mac-han').click();
  await expect(page.getByTestId('slot-2')).toHaveAttribute('data-hero', 'mac-han');
  await page.getByTestId('slot-3').click();
  await page.getByTestId('slot-5').click();
  await expect(page.getByTestId('slot-3')).toHaveAttribute('data-hero', 'diep-tinh-lam');
  await expect(page.getByTestId('slot-5')).toHaveAttribute('data-hero', 'ta-linh-nhi');

  await page.getByTestId('slot-0').dragTo(page.getByTestId('slot-1'));
  await expect(page.getByTestId('slot-0')).toHaveAttribute('data-hero', 'van-trach');
  await expect(page.getByTestId('slot-1')).toHaveAttribute('data-hero', 'ninh-vo-tran');

  await page.getByRole('button', { name: 'Trận pháp' }).click();
  await page.getByRole('button', { name: /Thanh Mộc Trận/ }).click();
  await page.getByRole('button', { name: 'Lưu đội hình' }).click();
  await expect(page.getByRole('button', { name: 'Đã lưu' })).toBeDisabled();

  await page.reload();
  await expect(page.getByTestId('slot-2')).toHaveAttribute('data-hero', 'mac-han');
  await expect(page.getByTestId('slot-0')).toHaveAttribute('data-hero', 'van-trach');
  await expect(page.getByText('Thanh Mộc Trận')).toBeVisible();

  await page.getByRole('button', { name: /chiến đấu/i }).click();
  await expect(page.getByTestId('battle-log')).toContainText('Lượt 1', { timeout: 40_000 });
  await expect(page.getByTestId('battle-log')).toContainText(/đánh thường|thi triển/);
  const unit = page.locator('[data-testid^="unit-enemy-"]').first();
  const hp = Number(await unit.getAttribute('data-hp'));
  await expect.poll(async () => Number(await unit.getAttribute('data-hp'))).toBeLessThanOrEqual(hp);

  await page.getByRole('button', { name: 'Tốc độ x1' }).click();
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await page.waitForTimeout(400);
  const frozen = await page.getByTestId('battle-log').textContent();
  await page.waitForTimeout(1500);
  expect(await page.getByTestId('battle-log').textContent()).toBe(frozen);
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  await expect.poll(() => page.getByTestId('battle-log').textContent()).not.toBe(frozen);

  await page.getByRole('button', { name: /Bỏ qua/ }).click();
  await expect(page.getByTestId('result')).toHaveAttribute('data-winner', 'player');
  await expect(page.getByTestId('reward')).toContainText('+1.800');

  await page.getByRole('button', { name: 'Chơi lại' }).click();
  await expect(page.getByTestId('result')).toBeHidden();
  await expect(page.getByTestId('round')).toHaveText('LƯỢT 01');

  await page.goto('/chien-dich');
  await page.reload();
  await expect(page.getByText('Đã vượt')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Khiêu chiến' })).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('trận tự động phát trọn vẹn diễn hoạt tới kết quả', async ({ page }) => {
  test.setTimeout(240_000);
  const errors = watchErrors(page);
  await page.addInitScript(() => {
    if (!localStorage.getItem('thien-menh/save')) {
      localStorage.setItem('thien-menh/save', JSON.stringify({
        version: 2,
        settings: { speed: 2, music: true, sfx: true },
      }));
    }
  });
  await page.goto('/tran-chien/1-1');
  await expect(page.getByTestId('result')).toBeVisible({ timeout: 220_000 });
  expect(errors).toEqual([]);
});

test('tăng cấp tu sĩ và nhận thưởng nhanh', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/tu-si');
  await page.getByTestId('hero-ninh-vo-tran').click();
  await expect(page.getByText('Cấp 1/40')).toBeVisible();
  await page.getByTestId('level-up').click();
  await expect(page.getByText('Cấp 2/40')).toBeVisible();

  await page.goto('/treo-may');
  await page.getByTestId('claim-quick').click();
  await expect(page.getByRole('status')).toContainText('Nhận 3.000 vàng');
  expect(errors).toEqual([]);
});

test('không vào được ải chưa mở', async ({ page }) => {
  await page.goto('/tran-chien/1-3');
  await expect(page).toHaveURL('/');
});

for (const [width, height] of [[1920, 1080], [1366, 768], [820, 1180], [390, 844]] as const) {
  test(`bố cục ${width}x${height}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width, height });
    const shot = (name: string) => page.screenshot({ path: `.artifacts/${width}-${name}.png` });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Thiên Mệnh/ })).toBeVisible();
    await page.waitForTimeout(500);
    await expectNoOverflow(page);
    await expectImagesReady(page);
    await shot('sanh');

    await page.goto('/doi-hinh');
    await expect(page.getByTestId('slot-0')).toBeVisible();
    await page.waitForTimeout(500);
    await expectNoOverflow(page);
    await expectImagesReady(page);
    await shot('doi-hinh');

    await page.goto('/tu-si');
    await expect(page.getByTestId('hero-ninh-vo-tran')).toBeVisible();
    await page.waitForTimeout(500);
    await expectNoOverflow(page);
    await expectImagesReady(page);
    await shot('tu-si');

    await page.goto('/chien-dich');
    await expect(page.getByTestId('stage-1-1')).toBeVisible();
    await page.waitForTimeout(400);
    await expectNoOverflow(page);
    await expectImagesReady(page);
    await shot('chien-dich');

    await page.goto('/tran-chien/1-1');
    await expect(page.getByTestId('battle-log')).toContainText('Lượt 1', { timeout: 40_000 });
    await expect(page.getByTestId('skill-panel')).toBeVisible();
    await expectNoOverflow(page);
    await shot('tran-tu-dong');

    for (const name of ['Tạm dừng', 'Rời trận', 'Tốc độ x1']) {
      const box = await page.getByRole('button', { name }).boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      expect(box!.y + box!.height).toBeLessThanOrEqual(height);
    }

    for (let i = 1; i <= 4; i++) {
      await page.waitForTimeout(i === 1 ? 700 : 2300);
      await shot(`tran-${i}`);
    }
    await page.getByRole('button', { name: /Bỏ qua/ }).click();
    await expect(page.getByTestId('result')).toBeVisible();
    await page.waitForTimeout(500);
    await expectInside(page.getByTestId('result'), width);
    await expectImagesReady(page);
    await shot('ket-qua');
    expect(errors).toEqual([]);
  });
}
