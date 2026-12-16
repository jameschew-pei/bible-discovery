import { expect, test } from '@playwright/test';
import { characters } from '../src/modules/genesis/data/characters';

test('作答中閱讀人物故事後，可接續答案與題目位置', async ({ page }, testInfo) => {
  await page.goto('genesis/quiz');
  await page.getByRole('radio').nth(1).check();
  await page.getByRole('button', { name: '下一題', exact: true }).click();
  await page.getByRole('radio').nth(2).check();
  const saved = await page.evaluate(() => localStorage.getItem('bible-discovery:genesis:progress'));
  await page.getByRole('link', { name: '認識測驗人物', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('本次測驗的人物');
  await expect(page.locator('.person-card')).toHaveCount(13);
  await expect(page.locator('.person-card').first()).toHaveAccessibleName('認識亞當');
  await expect(page.locator('.person-card').nth(1)).toHaveAccessibleName('認識厄娃');
  await page.screenshot({ path: testInfo.outputPath('people.png'), fullPage: true, animations: 'disabled' });
  await page.getByRole('link', { name: '認識亞當', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('亞當');
  await page.screenshot({ path: testInfo.outputPath('adam-story.png'), fullPage: true, animations: 'disabled' });
  await page.getByRole('navigation', { name: '人物故事導覽' }).getByRole('link', { name: /下一篇.*厄娃/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('厄娃');
  await page.reload();
  expect(await page.evaluate(() => localStorage.getItem('bible-discovery:genesis:progress'))).toBe(saved);
  await page.locator('.reading-topline').getByRole('link', { name: '繼續測驗', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('不太熟悉的人');
  await expect(page.getByRole('radio').nth(2)).toBeChecked();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2');
});

test('所有人物介紹可直接開啟，並有故事、聖言與參閱章節', async ({ page }) => {
  for (const character of characters) {
    const response = await page.goto(`genesis/characters/${character.id}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(character.name);
    await expect(page.getByText(character.story, { exact: true })).toBeVisible();
    await expect(page.getByRole('region', { name: '聖言同行' })).toContainText(character.scripture.text);
    await expect(page.getByText(character.scripture.context, { exact: true })).toBeVisible();
    await expect(page.locator('.story-reference')).toHaveAttribute('href', character.storySource);
    expect(await page.locator('body').evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  }
  await page.goto('genesis/characters/unknown');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('本次測驗的人物');
});
