import { expect, test } from '@playwright/test';
import { challengeQuestions } from '../src/modules/genesis/data/challengeQuestions';
import { startChallenge } from '../src/modules/genesis/challenge/engine';
import { CHALLENGE_STORAGE_KEY, emptyChallenge } from '../src/modules/genesis/challenge/storage';
import AxeBuilder from '@axe-core/playwright';

test('主要文字足夠大、背景直接顯示，窄螢幕與兩倍文字可正常換行', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const progress = startChallenge(challengeQuestions, emptyChallenge());
  for (const id of progress.round!.questionIds) progress.round!.answers[id] = '0';
  await page.addInitScript(({ key, value }) => {
    value.round!.completed = /\/(result|review)\/?$/.test(location.pathname);
    localStorage.setItem(key, JSON.stringify(value));
  }, { key: CHALLENGE_STORAGE_KEY, value: progress });
  const routes = ['./', 'genesis', 'genesis/quiz', 'genesis/characters', 'genesis/characters/adam', 'genesis/result/isaac', 'genesis/challenge', 'genesis/challenge/play', 'genesis/challenge/result', 'genesis/challenge/review'];
  const initialWidth = testInfo.project.use.viewport?.width ?? 1280;
  for (const [width, textSize] of [[initialWidth, '100%'], [320, '100%'], [320, '200%']] as const) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.addStyleTag({ content: `html { font-size: ${textSize} !important; }` });
      if (route.endsWith('/review')) await page.getByRole('button', { name: '全部題目（20）' }).click();
      const diagnostics = await page.evaluate(() => {
        const small: string[] = [];
        const primary: string[] = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const node = walker.currentNode;
          const parent = node.parentElement;
          if (!parent || !/[\u3400-\u9fff]/.test(node.textContent ?? '') || parent.closest('[aria-hidden="true"], .sr-only, script, style')) continue;
          if (!parent.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
          if (parseFloat(getComputedStyle(parent).fontSize) < 16) small.push(`${node.textContent?.trim().slice(0, 30)} (${getComputedStyle(parent).fontSize})`);
        }
        for (const element of Array.from(document.querySelectorAll('.option-text, .hero-description, .book-copy>p, .scripture-context, .person-card>p, .challenge-explanation p'))) {
          if (element.checkVisibility() && parseFloat(getComputedStyle(element).fontSize) < 18) primary.push(element.textContent?.slice(0, 30) ?? '');
        }
        return { overflow: document.documentElement.scrollWidth > innerWidth, small, primary };
      });
      expect(diagnostics, `${route} at ${width}px, text ${textSize}`).toEqual({ overflow: false, small: [], primary: [] });
      for (const details of await page.locator('main details').all()) await expect(details).toHaveAttribute('open', '');
      if (width === 320 && textSize === '100%' && ['genesis', 'genesis/challenge/play', 'genesis/result/isaac'].includes(route)) {
        await page.screenshot({ path: testInfo.outputPath(`readable-${route.replaceAll('/', '-')}.png`), fullPage: true, animations: 'disabled' });
      }
    }
  }
});

test('選中答案後，選項文字與字母仍有足夠對比', async ({ page }) => {
  for (const route of ['genesis/quiz', 'genesis/challenge']) {
    await page.goto(route);
    if (route.endsWith('/challenge')) await page.getByRole('button', { name: '開始挑戰', exact: true }).click();
    await page.getByRole('radio').first().check();
    await page.locator('main').evaluate(async element => { await Promise.all(element.getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => undefined))); });
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.failureSummary) }))).toEqual([]);
  }
});
