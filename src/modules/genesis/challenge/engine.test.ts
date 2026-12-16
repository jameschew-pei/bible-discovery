import { describe, expect, it } from 'vitest';
import { challengeQuestions } from '../data/challengeQuestions';
import { createRound, gradeRound, startChallenge } from './engine';
import { emptyChallenge } from './storage';
import { sectionIds } from './types';
import { challengeScriptures } from '../data/challengeScriptures';

function seeded(seed: number) {
  let value = seed;
  return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
}

describe('challenge content and balanced sampling', () => {
  it('provides 20 distinct Genesis verses with source links and context', () => {
    expect(challengeScriptures).toHaveLength(20);
    expect(new Set(challengeScriptures.map(s => s.id)).size).toBe(20);
    expect(new Set(challengeScriptures.map(s => s.text)).size).toBe(20);
    expect(new Set(challengeScriptures.map(s => s.reference)).size).toBe(20);
    for (const scripture of challengeScriptures) {
      expect(scripture.reference).toMatch(/^創世紀 \d+:\d+$/);
      expect(scripture.sourceUrl).toMatch(/^https:\/\/www\.ccreadbible\.org\/chinesebible\/sigao\/Genesis_bible_Ch_\d+_\.html$/);
      expect(scripture.context.length).toBeGreaterThan(15);
    }
  });
  it('provides 120 unique questions with four distinct choices, a single answer and a verse reference', () => {
    expect(challengeQuestions).toHaveLength(120);
    expect(new Set(challengeQuestions.map(q => q.id)).size).toBe(120);
    expect(new Set(challengeQuestions.map(q => q.prompt)).size).toBe(120);
    for (const q of challengeQuestions) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options.map(o => o.id)).size).toBe(4);
      expect(new Set(q.options.map(o => o.text)).size).toBe(4);
      expect(q.options.filter(o => o.id === q.correctId)).toHaveLength(1);
      expect(q.explanation.length).toBeGreaterThan(10);
      expect(q.scripture.chapter).toBeGreaterThanOrEqual(1);
      expect(q.scripture.chapter).toBeLessThanOrEqual(50);
      expect(q.scripture.sourceUrl).toBe(`https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_${q.scripture.chapter}_.html`);
    }
    for (const id of sectionIds) {
      const pool = challengeQuestions.filter(q => q.section === id);
      expect(pool).toHaveLength(30);
      expect(pool.filter(q => q.difficulty === 'basic')).toHaveLength(18);
      expect(pool.filter(q => q.difficulty === 'understanding')).toHaveLength(9);
      expect(pool.filter(q => q.difficulty === 'advanced')).toHaveLength(3);
    }
  });

  it('keeps coverage, difficulty, event caps and valid option permutations across 500 draws', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const round = createRound(challengeQuestions, [], seeded(seed));
      const picked = round.questionIds.map(id => challengeQuestions.find(q => q.id === id)!);
      expect(new Set(round.questionIds).size).toBe(20);
      for (const id of sectionIds) expect(picked.filter(q => q.section === id)).toHaveLength(5);
      expect(picked.filter(q => q.difficulty === 'basic')).toHaveLength(12);
      expect(picked.filter(q => q.difficulty === 'understanding')).toHaveLength(6);
      expect(picked.filter(q => q.difficulty === 'advanced')).toHaveLength(2);
      expect(picked.every((q, index) => index === 0 || q.event !== picked[index - 1].event)).toBe(true);
      for (const q of picked) {
        expect(picked.filter(other => other.event === q.event).length).toBeLessThanOrEqual(2);
        expect([...round.optionOrders[q.id]].sort()).toEqual(q.options.map(o => o.id).sort());
      }
    }
  });

  it('prefers unseen questions, keeps novelty history and allows unlimited rounds', () => {
    const random = seeded(21);
    let progress = startChallenge(challengeQuestions, emptyChallenge(), random);
    const first = progress.round!.questionIds;
    progress = startChallenge(challengeQuestions, progress, random);
    expect(progress.round!.questionIds.some(id => first.includes(id))).toBe(false);
    for (let i = 0; i < 100; i++) {
      const previousId = progress.round!.encouragementId;
      progress = startChallenge(challengeQuestions, progress, random);
      expect(progress.round!.encouragementId).not.toBe(previousId);
    }
    expect(progress.round!.questionIds).toHaveLength(20);
    expect(new Set(progress.seenIds).size).toBe(progress.seenIds.length);
    expect(progress.seenIds.length).toBeLessThanOrEqual(120);
    expect(progress.seenIds.length).toBeGreaterThan(100);
  });

  it('makes every verse reachable across the random draw range', () => {
    const ids = new Set(challengeScriptures.map((_, index) => createRound(challengeQuestions, [], () => (index + 0.5) / challengeScriptures.length).encouragementId));
    expect(ids).toEqual(new Set(challengeScriptures.map(s => s.id)));
  });

  it('shuffles correct answers across positions instead of always choosing A', () => {
    const positions = new Set<number>();
    for (let i = 0; i < 10; i++) {
      const round = createRound(challengeQuestions, [], seeded(i + 1));
      for (const id of round.questionIds) positions.add(round.optionOrders[id].indexOf(challengeQuestions.find(q => q.id === id)!.correctId));
    }
    expect(positions.size).toBe(4);
  });
});

describe('challenge grading', () => {
  it('scores zero, partial and full answers, including changed answers', () => {
    const round = createRound(challengeQuestions, [], seeded(3));
    const encouragementId = round.encouragementId;
    expect(gradeRound(round, challengeQuestions)).toMatchObject({ score: 0, answered: 0, complete: false });
    for (const id of round.questionIds) round.answers[id] = challengeQuestions.find(q => q.id === id)!.correctId;
    expect(gradeRound(round, challengeQuestions)).toMatchObject({ score: 100, correct: 20, complete: true, wrongIds: [] });
    for (const id of round.questionIds.slice(0, 4)) round.answers[id] = '1';
    const result = gradeRound(round, challengeQuestions);
    expect(result).toMatchObject({ score: 80, correct: 16, answered: 20, complete: true });
    expect(result.wrongIds).toEqual(round.questionIds.slice(0, 4));
    expect(result.sections.reduce((sum, s) => sum + s.correct, 0)).toBe(16);
    round.answers[round.questionIds[0]] = 'invalid';
    expect(gradeRound(round, challengeQuestions).complete).toBe(false);
    expect(round.encouragementId).toBe(encouragementId);
  });
});
