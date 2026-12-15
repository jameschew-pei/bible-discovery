import { expect, test } from '@playwright/test';
import { projectIdentity } from '../src/modules/project';

test('製作者 Instagram 與個人作品說明在各頁清楚顯示，載入不呼叫第三方', async ({ page }, testInfo) => {
  const foreignRequests: string[] = [];
  const origin = new URL(testInfo.project.use.baseURL!).origin;
  page.on('request', request => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== origin) foreignRequests.push(request.url());
  });
  for (const route of ['./', 'genesis', 'genesis/quiz', 'genesis/characters', 'genesis/characters/adam', 'genesis/result/adam']) {
    await page.goto(route);
    const creator = page.getByRole('region', { name: '製作者與作品說明' });
    await expect(creator).toContainText(projectIdentity.personalNotice);
    await expect(creator).toContainText(projectIdentity.referenceNotice);
    const instagram = page.getByRole('contentinfo').getByRole('link', { name: /前往 Instagram：@jameschew.pei/ });
    await expect(instagram).toContainText('Instagram');
    await expect(instagram).toHaveAttribute('href', projectIdentity.instagram);
    await expect(instagram).toHaveAttribute('target', '_blank');
    await expect(instagram).toHaveAttribute('rel', /noopener/);
    expect((await instagram.boundingBox())!.y).toBeGreaterThan((await creator.boundingBox())!.y + (await creator.boundingBox())!.height);
    await expect(page.locator('meta[name="author"]')).toHaveAttribute('content', projectIdentity.author);
  }
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.locator('body').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    const box = await page.locator('.instagram-link').boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  expect(foreignRequests).toEqual([]);
});

for (const method of ['native', 'clipboard'] as const) {
  test(`${method} 分享採簡短個人說明，不含機構聲明或作答紀錄`, async ({ page }) => {
    await page.addInitScript((selectedMethod: string) => {
      const capture = (text: string) => { (window as typeof window & { sharedText?: string }).sharedText = text; };
      Object.defineProperty(navigator, 'share', { configurable: true, value: selectedMethod === 'native' ? async (data: ShareData) => capture(`${data.text}\n${data.url}`) : undefined });
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => capture(text) } });
    }, method);
    await page.goto('genesis/result/adam');
    await page.getByRole('button', { name: '分享結果', exact: true }).click();
    const text = await page.evaluate(() => (window as typeof window & { sharedText?: string }).sharedText);
    expect(text).toContain('個人製作，供聖經探索、讀經交流與生活反省之用。\n非教會官方平台，內容僅供參考與交流。\nInstagram：@jameschew.pei');
    expect(text).toContain(`Instagram：@${projectIdentity.author}`);
    expect(text).not.toMatch(/聖經100週|官方作品|不代表其立場/);
    expect(text).toMatch(/\/bible-discovery\/genesis\/result\/adam$/);
    expect(text).not.toMatch(/option-\d|genesis-\d|answers/);
  });
}

test('結果卡採簡短個人說明，移除機構長聲明並保持文字在畫布內', async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function(text: string, x: number, y: number, maxWidth?: number) {
      const records = (window as typeof window & { cardText?: { text: string; y: number; width: number }[] });
      (records.cardText ??= []).push({ text, y, width: this.measureText(text).width });
      if (maxWidth === undefined) original.call(this, text, x, y);
      else original.call(this, text, x, y, maxWidth);
    };
  });
  await page.goto('genesis/result/adam');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: '下載結果卡' }).click();
  await (await downloading).saveAs(testInfo.outputPath('personal-project-card.png'));
  const text = await page.evaluate(() => (window as typeof window & { cardText?: { text: string; y: number; width: number }[] }).cardText ?? []);
  expect(text.map(line => line.text).join('')).toContain('個人製作，供聖經探索、讀經交流與生活反省之用。');
  expect(text.map(line => line.text).join('')).toContain('非教會官方平台，內容僅供參考與交流。');
  expect(text.map(line => line.text).join('')).not.toMatch(/聖經100週|官方作品|不代表其立場/);
  expect(text.map(line => line.text).join('')).toContain(`Instagram @${projectIdentity.author}`);
  const personal = text.find(line => line.text === projectIdentity.personalNotice)!;
  const reference = text.find(line => line.text === projectIdentity.referenceNotice)!;
  const instagram = text.find(line => line.text === `Instagram @${projectIdentity.author}`)!;
  expect(reference.y).toBeGreaterThan(personal.y);
  expect(instagram.y).toBeGreaterThan(reference.y);
  expect(text.every(line => line.y < 1420 && line.width <= 1000)).toBe(true);
});
