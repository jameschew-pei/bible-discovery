import { expect, test } from '@playwright/test';

test('完整旅程：直接入口、續答、改答、結果、下載與重測', async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('genesis');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('創世紀・人物相遇');
  await expect(page.locator('.hero-art')).toHaveJSProperty('complete', true);
  expect(await page.locator('.hero-art').evaluate((img: HTMLImageElement) => img.naturalWidth > 0)).toBe(true);
  expect(await page.locator('body').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await expect(page.getByText(/原型|暫時測試|第一階段/)).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('genesis-home.png'), fullPage: true, animations: 'disabled' });
  await page.getByRole('button', { name: '開始探索', exact: true }).click();
  await expect(page).toHaveURL(/\/bible-discovery\/genesis\/quiz$/);
  await expect(page.getByRole('button', { name: '下一題', exact: true })).toBeDisabled();
  await page.getByRole('radio').nth(2).check();
  await page.screenshot({ path: testInfo.outputPath('quiz.png'), fullPage: true, animations: 'disabled' });
  await page.reload();
  await expect(page.getByRole('radio').nth(2)).toBeChecked();
  await page.getByRole('button', { name: '下一題', exact: true }).click();
  await page.getByRole('radio').nth(1).check();
  await page.getByRole('button', { name: '上一題', exact: true }).click();
  await expect(page.getByRole('radio').nth(2)).toBeChecked();
  await page.getByRole('radio').nth(0).check();
  await page.getByRole('button', { name: '暫停，返回首頁' }).click();
  await expect(page.getByText('已為你留下書籤', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: '繼續我的旅程' }).click();
  for (let i = 0; i < 15; i++) {
    await page.getByRole('radio').nth(i % 4).check();
    await page.getByRole('button', { name: i === 14 ? '揭開我的人物' : '下一題', exact: true }).click();
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('你的故事，有了新的相遇。');
  await expect(page.getByRole('region', { name: '聖言同行' })).toBeVisible();
  await expect(page.getByText('給你的一句聖言', { exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('result.png'), fullPage: true, animations: 'disabled' });
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('新的相遇');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: '下載結果卡' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/Bible-Discovery-.*\.png$/);
  await download.saveAs(testInfo.outputPath('result-card.png'));
  expect(await download.failure()).toBeNull();
  await page.getByRole('button', { name: '返回創世紀', exact: true }).click();
  await expect(page.getByRole('button', { name: '重新測驗', exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('completed-home.png'), fullPage: true, animations: 'disabled' });
  await page.getByRole('link', { name: '查看上次結果', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('新的相遇');
  await page.getByRole('button', { name: '重新測驗', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  for (let i = 0; i < 15; i++) {
    await page.getByRole('radio').nth((i + 1) % 4).check();
    await page.getByRole('button', { name: i === 14 ? '揭開我的人物' : '下一題', exact: true }).click();
  }
  await expect(page.getByRole('heading', { level: 1 })).toContainText('新的相遇');
  await page.getByRole('button', { name: '返回創世紀', exact: true }).click();
  await page.reload();
  await page.getByRole('button', { name: '重新測驗', exact: true }).click();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: '暫停，返回首頁' }).click();
  await page.getByRole('button', { name: '重新開始', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: '保留目前旅程', exact: true }).click();
  await page.getByRole('button', { name: '繼續我的旅程', exact: true }).click();
  await expect(page.getByRole('radio').first()).toBeChecked();
  await page.goto('genesis/result/isaac');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('一份故事的相遇');
  await page.getByRole('button', { name: '開始我的探索' }).click();
  await page.getByRole('button', { name: '重新開始', exact: true }).click();
  await expect(page.getByRole('radio').first()).not.toBeChecked();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  expect(errors).toEqual([]);
});

test('鍵盤操作、對話框焦點與損毀進度', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bible-discovery:genesis:progress', '{broken'));
  await page.goto('genesis/result');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('創世紀・人物相遇');
  await page.getByRole('button', { name: '隱私與儲存', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByRole('button', { name: '隱私與儲存', exact: true })).toBeFocused();
  await page.getByRole('button', { name: '開始探索', exact: true }).click();
  const radio = page.getByRole('radio').first();
  await radio.focus();
  await expect(radio).toBeFocused();
  await page.keyboard.press('Space');
  await expect(radio).toBeChecked();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio').nth(1)).toBeChecked();
});

test('分享功能不支援時顯示乾淨路徑連結', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('denied')) }, configurable: true });
  });
  await page.goto('genesis/result/noah');
  await page.getByRole('button', { name: '分享結果', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const sharedContent = page.getByRole('textbox', { name: '分享內容' });
  await expect(sharedContent).toHaveValue(/\/bible-discovery\/genesis\/result\/noah$/);
  await expect(sharedContent).toHaveValue(/個人製作，供聖經探索、讀經交流與生活反省之用。\n非教會官方平台，內容僅供參考與交流。\nInstagram：@jameschew\.pei/);
});

test('瀏覽器封鎖儲存仍能作答並顯示狀態', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new Error('blocked'); };
    Storage.prototype.getItem = () => { throw new Error('blocked'); };
  });
  await page.goto('genesis/quiz');
  await page.getByRole('radio').first().check();
  await expect(page.getByText('無法儲存，請保持此頁開啟')).toBeVisible();
  await page.getByRole('button', { name: '下一題', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('不太熟悉的人');
});
