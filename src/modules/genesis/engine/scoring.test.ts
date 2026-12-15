import { describe, expect, it } from 'vitest';
import { scoreQuiz } from './scoring';
import { questions } from '../data/questions';
import { characters } from '../data/characters';
import { readingOrder } from '../data/readingOrder';
import { characterIds, type Question } from '../types';

const fixture: Question[] = [
  { id: 'one', title: '測試一', scene: '', chapter: '', options: [
    { id: 'a', text: 'A', weights: { isaac: 3, rebecca: 1 } },
    { id: 'b', text: 'B', weights: { abraham: 2, sarah: 2 } },
  ] },
  { id: 'two', title: '測試二', scene: '', chapter: '', options: [
    { id: 'a', text: 'A', weights: { rebecca: 4, isaac: 1 } },
    { id: 'b', text: 'B', weights: { isaac: 3 } },
  ] },
];

describe('獨立計分引擎', () => {
  it('依照多人物權重累加，較高分者優先', () => {
    const result = scoreQuiz(fixture, { one: 'a', two: 'a' });
    expect(result.scores.isaac).toBe(4); expect(result.scores.rebecca).toBe(5);
    expect(result.winner).toBe('rebecca'); expect(result.complete).toBe(true);
  });
  it('平手依明確人物順序，重新計算保持相同結果', () => {
    const result = scoreQuiz([fixture[0]], { one: 'b' });
    expect(result.scores.abraham).toBe(result.scores.sarah);
    expect(result.winner).toBe('abraham');
    expect(scoreQuiz([fixture[0]], { one: 'b' })).toEqual(result);
  });
  it('空答案、無效答案與未完成測驗不產生結果', () => {
    expect(scoreQuiz(fixture, {}).winner).toBeNull();
    expect(scoreQuiz(fixture, { one: 'invalid', two: 'b', unknown: 'a' }).answered).toBe(1);
    expect(scoreQuiz(fixture, { one: 'a' }).complete).toBe(false);
    expect(scoreQuiz([], {}).winner).toBeNull();
  });
  it('修改答案後重新計算，不殘留舊分數，也不改變輸入', () => {
    const answers = Object.freeze({ one: 'a', two: 'b' });
    const before = JSON.stringify(fixture);
    expect(scoreQuiz(fixture, answers).winner).toBe('isaac');
    expect(scoreQuiz(fixture, { ...answers, two: 'a' }).winner).toBe('rebecca');
    expect(JSON.stringify(fixture)).toBe(before); expect(answers.two).toBe('b');
  });
  it('依可取得的最高權重校正，不因某人物出場較多而占優', () => {
    const uneven: Question[] = [
      { ...fixture[0], options: [{ id: 'a', text: '', weights: { abraham: 3 } }, { id: 'b', text: '', weights: { isaac: 3 } }] },
      { ...fixture[1], options: [{ id: 'a', text: '', weights: { abraham: 3 } }, { id: 'b', text: '', weights: {} }] },
    ];
    const result = scoreQuiz(uneven, { one: 'b', two: 'a' });
    expect(result.scores.abraham).toBe(3); expect(result.scores.isaac).toBe(3);
    expect(result.winner).toBe('isaac');
  });
  it('題庫沒有有效權重時不產生任意人物', () => {
    expect(scoreQuiz([{ ...fixture[0], options: [{ id: 'a', text: '', weights: {} }] }], { one: 'a' }).winner).toBeNull();
  });
  it.each([-1, NaN, Infinity])('拒絕無效的已選權重 %s', weight => {
    const invalid = [{ ...fixture[0], options: [{ id: 'a', text: '', weights: { isaac: weight } }] }];
    expect(() => scoreQuiz(invalid, { one: 'a' })).toThrow();
  });
});

describe('題庫與人物內容完整性', () => {
  it('15 道題目皆有 4 個唯一選項，權重只使用已定義人物', () => {
    expect(questions).toHaveLength(15);
    expect(characters).toHaveLength(13);
    expect(readingOrder).toHaveLength(13);
    expect(new Set(readingOrder)).toEqual(new Set(characterIds));
    expect(new Set(questions.map(q => q.id)).size).toBe(15);
    expect(characters.map(c => c.id)).toEqual([...characterIds]);
    for (const q of questions) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options.map(o => o.id)).size).toBe(4);
      for (const option of q.options) for (const [id, weight] of Object.entries(option.weights)) {
        expect(characterIds).toContain(id); expect(weight).toBeGreaterThanOrEqual(0); expect(Number.isFinite(weight)).toBe(true);
      }
    }
  });
  it('每位人物有 4–5 次主要選項，避免只靠次要權重出現', () => {
    for (const id of characterIds) {
      const opportunities = questions.flatMap(q => q.options).filter(option => option.weights[id] === 3).length;
      expect(opportunities).toBeGreaterThanOrEqual(4);
      expect(opportunities).toBeLessThanOrEqual(5);
    }
  });
  it.each(characterIds)('人物 %s 可透過有效選項配對，不會成為不可達結果', id => {
    const answers = Object.fromEntries(questions.map(q => [q.id, [...q.options].sort((a, b) => (b.weights[id] ?? 0) - (a.weights[id] ?? 0))[0].id]));
    expect(scoreQuiz(questions, answers).winner).toBe(id);
  });
  it('每位人物均有思高經文、語境、來源與人物故事章節', () => {
    for (const character of characters) {
      expect(character.scripture.text.length).toBeGreaterThan(5);
      expect(character.scripture.reference).toMatch(/^(創世紀|瑪竇福音|聖詠集|迦拉達書) \d+:\d+$/);
      expect(character.scripture.sourceUrl).toMatch(/^https:\/\/www\.ccreadbible\.org\/chinesebible\/sigao\/(Genesis|Matthew|Psalms|Galatians)_bible_Ch_\d+_\.html$/);
      expect(character.scripture.context.length).toBeGreaterThan(10);
      expect(character.storyReference).toContain('創世紀');
      expect(character.storySource).toMatch(/^https:/);
      expect(JSON.stringify(character)).not.toMatch(/原型|測試|待提供/);
    }
  });
});
