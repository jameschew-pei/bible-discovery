import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const [name, route] of [['書卷選擇', './'], ['創世紀首頁', 'genesis'], ['測驗', 'genesis/quiz'], ['結果', 'genesis/result/isaac'], ['人物列表', 'genesis/characters'], ['人物介紹', 'genesis/characters/adam']]) {
  test(`${name}沒有自動可檢出的 WCAG A/AA 問題`, async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.locator('main').evaluate(async element => {
      await Promise.all(element.getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => undefined)));
    });
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(results.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary })) }))).toEqual([]);
  });
}
