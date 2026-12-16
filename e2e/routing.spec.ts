import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { characters } from '../src/modules/genesis/data/characters';

test('書卷選擇、創世紀直接入口與瀏覽器返回', async ({ page }, testInfo) => {
  const response = await page.goto('./');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('從一本書，開始探索。');
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await page.locator('.book-art img').evaluate((img: HTMLImageElement) => img.decode());
  const artSize = await page.locator('.book-art img').boundingBox();
  expect(artSize?.height).toBeGreaterThan(200);
  await page.screenshot({ path: testInfo.outputPath('books.png'), fullPage: true, animations: 'disabled' });
  await page.locator('.book-card').click();
  await expect(page).toHaveURL(/\/bible-discovery\/genesis$/);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('創世紀・人物相遇');
  await page.getByRole('link', { name: '書卷選擇', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('從一本書');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('創世紀・人物相遇');
  await page.goto('./#/result/isaac');
  await expect(page).toHaveURL(/\/genesis\/result\/isaac$/);
  await expect(page.getByRole('heading', { name: '依撒格', exact: true })).toBeVisible();
});

test('十三位人物直接連結、經文與圖片匯出皆完整', async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  expect(characters).toHaveLength(13);
  for (const character of characters) {
    const response = await page.goto(`genesis/result/${character.id}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: character.name, exact: true })).toBeVisible();
    const scripture = page.getByRole('region', { name: '聖言同行' });
    await expect(scripture).toContainText(character.scripture.text);
    await expect(scripture.getByRole('link')).toHaveAttribute('href', character.scripture.sourceUrl);
    await expect(page.getByText(/原型|暫時測試|待提供|模型/)).toHaveCount(0);
    await expect(page.getByText('經文來源：方濟會思高讀經推廣中心', { exact: true })).toHaveCount(0);
    await expect(scripture.locator('details')).toHaveAttribute('open', '');
    await expect(scripture.getByText(character.scripture.context, { exact: true })).toBeVisible();
    const downloaded = page.waitForEvent('download');
    await page.getByRole('button', { name: '下載結果卡' }).click();
    const file = await downloaded;
    const path = testInfo.outputPath(`${character.id}.png`);
    await file.saveAs(path);
    const buffer = await readFile(path);
    expect(buffer.subarray(1, 4).toString()).toBe('PNG');
    expect(buffer.readUInt32BE(16)).toBe(1080);
    expect(buffer.readUInt32BE(20)).toBe(1440);
  }
});

test('建置包含 Pages 的實體深層入口及正確資源路徑', async () => {
  const paths = ['', 'genesis/', 'genesis/quiz/', 'genesis/result/', 'genesis/characters/', ...characters.flatMap(c => [`genesis/result/${c.id}/`, `genesis/characters/${c.id}/`])];
  for (const route of paths) {
    const html = await readFile(`dist/${route}index.html`, 'utf8');
    expect(html).toMatch(/src="\/bible-discovery\/assets\//);
    expect(html).toMatch(/href="\/bible-discovery\/favicon\.svg"/);
  }
});
