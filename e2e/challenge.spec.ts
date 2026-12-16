import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { challengeQuestions } from '../src/modules/genesis/data/challengeQuestions';
import { challengeScriptures } from '../src/modules/genesis/data/challengeScriptures';
import { startChallenge } from '../src/modules/genesis/challenge/engine';
import { CHALLENGE_STORAGE_KEY, emptyChallenge } from '../src/modules/genesis/challenge/storage';
import { STORAGE_KEY, emptyProgress } from '../src/lib/progress';
import type { ChallengeProgress } from '../src/modules/genesis/challenge/types';
import type { Page } from '@playwright/test';

async function accessible(page: Page) {
  await page.locator('main').evaluate(async element => { await Promise.all(element.getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => undefined))); });
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.failureSummary) }))).toEqual([]);
}

test('聖經挑戰完整流程：分開保存、續答改答、80分、解析與無限重測', async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const personality = emptyProgress();
  personality.answers['genesis-1'] = 'option-2';
  await page.addInitScript(({ key, value }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); }, { key: STORAGE_KEY, value: personality });
  await page.goto('genesis');
  await page.getByRole('link', { name: '進入聖經挑戰' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('創世紀・聖經挑戰');
  await accessible(page);
  await page.screenshot({ path: testInfo.outputPath('challenge-home.png'), fullPage: true, animations: 'disabled' });
  await page.getByRole('button', { name: '開始挑戰', exact: true }).click();
  await expect(page.getByRole('button', { name: '下一題', exact: true })).toBeDisabled();
  const initial = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!) as ChallengeProgress, CHALLENGE_STORAGE_KEY);
  const encouragement = challengeScriptures.find(s => s.id === initial.round!.encouragementId)!;
  expect(new Set(initial.round!.questionIds).size).toBe(20);
  await accessible(page);
  await page.screenshot({ path: testInfo.outputPath('challenge-question.png'), fullPage: true, animations: 'disabled' });
  await page.locator('input[type="radio"][value="1"]').check();
  await page.getByRole('button', { name: '下一題', exact: true }).click();
  const secondPrompt = await page.getByRole('heading', { level: 1 }).textContent();
  const optionOrder = await page.getByRole('radio').evaluateAll(inputs => inputs.map(input => (input as HTMLInputElement).value));
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(secondPrompt!);
  expect(await page.getByRole('radio').evaluateAll(inputs => inputs.map(input => (input as HTMLInputElement).value))).toEqual(optionOrder);
  await page.getByRole('button', { name: '上一題', exact: true }).click();
  await expect(page.locator('input[value="1"]')).toBeChecked();
  for (let i = 0; i < 20; i++) {
    const q = challengeQuestions.find(q => q.id === initial.round!.questionIds[i])!;
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(q.prompt);
    await page.locator(`input[type="radio"][value="${i < 16 ? q.correctId : q.options.find(o => o.id !== q.correctId)!.id}"]`).check();
    await page.getByRole('button', { name: i === 19 ? '交卷查看成績' : '下一題', exact: true }).click();
  }
  await expect(page.locator('.challenge-score strong')).toHaveText('80');
  await expect(page.getByRole('complementary', { name: '聖言同行' }).locator('details')).toHaveAttribute('open', '');
  await expect(page.getByRole('complementary', { name: '聖言同行' }).locator('blockquote')).toHaveText(`「${encouragement.text}」`);
  await expect(page.getByText(encouragement.context, { exact: true })).toBeVisible();
  await expect(page.getByText('答對 16／20 題')).toBeVisible();
  await accessible(page);
  await page.screenshot({ path: testInfo.outputPath('challenge-result.png'), fullPage: true, animations: 'disabled' });
  await page.reload();
  await expect(page.locator('.challenge-score strong')).toHaveText('80');
  await expect(page.getByRole('complementary', { name: '聖言同行' }).locator('blockquote')).toHaveText(`「${encouragement.text}」`);
  await page.getByRole('button', { name: '複習錯題（4）' }).click();
  await expect(page.getByRole('article')).toHaveCount(4);
  await expect(page.getByRole('link', { name: /思高譯本/ }).first()).toHaveAttribute('href', /Genesis_bible_Ch_\d+_\.html$/);
  await accessible(page);
  await page.screenshot({ path: testInfo.outputPath('challenge-review.png'), fullPage: true, animations: 'disabled' });
  await page.getByRole('button', { name: '全部題目（20）' }).click();
  await expect(page.getByRole('article')).toHaveCount(20);
  await page.getByRole('button', { name: '返回成績', exact: true }).first().click();
  await expect(page.locator('.challenge-score strong')).toHaveText('80');
  await page.getByRole('button', { name: '再挑戰一次', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const second = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!) as ChallengeProgress, CHALLENGE_STORAGE_KEY);
  expect(second.round!.encouragementId).not.toBe(initial.round!.encouragementId);
  expect(second.round!.questionIds.some(id => initial.round!.questionIds.includes(id))).toBe(false);
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: '暫停，返回挑戰首頁' }).click();
  await page.getByRole('button', { name: '重新抽題', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: '保留本輪' }).click();
  await page.getByRole('button', { name: '繼續挑戰' }).click();
  await expect(page.getByRole('radio').first()).toBeChecked();
  for (const width of [320, 390]) { await page.setViewportSize({ width, height: 844 }); expect(await page.locator('body').evaluate(body => body.scrollWidth <= body.clientWidth)).toBe(true); }
  await page.getByRole('button', { name: '隱私與儲存', exact: true }).click();
  await page.getByRole('button', { name: '清除聖經挑戰紀錄', exact: true }).click();
  await page.getByRole('button', { name: '清除聖經挑戰紀錄', exact: true }).click();
  await expect(page.getByRole('button', { name: '開始挑戰', exact: true })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), CHALLENGE_STORAGE_KEY)).toBeNull();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)).toEqual(personality);
  expect(errors).toEqual([]);
});

test('聖經挑戰滿分與零分的成績及錯題篩選', async ({ page }) => {
  for (const perfect of [true, false]) {
    const progress = startChallenge(challengeQuestions, emptyChallenge());
    const round = progress.round!;
    round.completed = true;
    for (const id of round.questionIds) round.answers[id] = perfect ? '0' : '1';
    await page.goto('genesis/challenge');
    await page.evaluate(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), { key: CHALLENGE_STORAGE_KEY, value: progress });
    await page.goto('genesis/challenge/result');
    await expect(page.locator('.challenge-score strong')).toHaveText(perfect ? '100' : '0');
    await page.getByRole('button', { name: '查看全部解析' }).click();
    await expect(page.getByRole('article')).toHaveCount(20);
    await page.getByRole('button', { name: `錯題（${perfect ? 0 : 20}）` }).click();
    await expect(page.getByRole('article')).toHaveCount(perfect ? 0 : 20);
    if (perfect) await expect(page.getByRole('heading', { name: '這輪全部答對了！' })).toBeVisible();
  }
});

test('聖經挑戰處理損壞儲存、直接入口與儲存封鎖', async ({ page }) => {
  await page.addInitScript(key => localStorage.setItem(key, '{broken'), CHALLENGE_STORAGE_KEY);
  await page.goto('genesis/challenge/result');
  await expect(page).toHaveURL(/\/genesis\/challenge$/);
  await expect(page.getByRole('button', { name: '開始挑戰', exact: true })).toBeVisible();
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('blocked'); }; });
  await page.getByRole('button', { name: '開始挑戰', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('無法儲存');
  const radio = page.getByRole('radio').first();
  await radio.focus();
  await page.keyboard.press('Space');
  await expect(radio).toBeChecked();
  await page.getByRole('button', { name: '下一題', exact: true }).click();
  await page.getByRole('button', { name: '暫停，返回挑戰首頁' }).click();
  await page.getByRole('button', { name: '繼續挑戰', exact: true }).click();
  await page.getByRole('button', { name: '上一題', exact: true }).click();
  await expect(page.getByRole('radio').first()).toBeChecked();
});

test('聖經挑戰的四個 Pages 路徑都有靜態入口', async () => {
  for (const suffix of ['', '/play', '/result', '/review']) {
    const html = await readFile(`dist/genesis/challenge${suffix}/index.html`, 'utf8');
    expect(html).toContain('/bible-discovery/assets/');
  }
});
