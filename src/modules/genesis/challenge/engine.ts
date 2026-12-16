import { CHALLENGE_VERSION, ROUND_SIZE, sectionIds } from './types';
import type { ChallengeProgress, ChallengeQuestion, ChallengeRound, Difficulty } from './types';
import { challengeScriptures } from '../data/challengeScriptures';

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createRound(bank: readonly ChallengeQuestion[], seenIds: readonly string[] = [], random: () => number = Math.random, previousEncouragementId?: string): ChallengeRound {
  const advancedSections = shuffle(sectionIds, random).slice(0, 2);
  const events = new Map<string, number>();
  const selected: ChallengeQuestion[] = [];
  const recency = new Map(seenIds.map((id, index) => [id, index]));
  for (const section of shuffle(sectionIds, random)) {
    const hasAdvanced = advancedSections.includes(section);
    const quotas: [Difficulty, number][] = [['advanced', hasAdvanced ? 1 : 0], ['understanding', hasAdvanced ? 1 : 2], ['basic', 3]];
    for (const [difficulty, count] of quotas) {
      const pool = shuffle(bank.filter(q => q.section === section && q.difficulty === difficulty), random)
        .sort((a, b) => (recency.get(a.id) ?? -1) - (recency.get(b.id) ?? -1));
      let taken = 0;
      for (const question of pool) {
        if (taken === count) break;
        if ((events.get(question.event) ?? 0) >= 2) continue;
        selected.push(question);
        events.set(question.event, (events.get(question.event) ?? 0) + 1);
        taken++;
      }
      if (taken !== count) throw new Error(`題庫不足以涵蓋 ${section} / ${difficulty}`);
    }
  }
  const remaining = shuffle(selected, random);
  const ordered: ChallengeQuestion[] = [];
  while (remaining.length) {
    const counts = new Map<string, number>();
    for (const q of remaining) counts.set(q.event, (counts.get(q.event) ?? 0) + 1);
    const eligible = remaining.filter(q => q.event !== ordered.at(-1)?.event)
      .sort((a, b) => counts.get(b.event)! - counts.get(a.event)!);
    if (!eligible.length) throw new Error('無法分開同一事件的題目');
    ordered.push(remaining.splice(remaining.indexOf(eligible[0]), 1)[0]);
  }
  const scriptures = challengeScriptures.filter(s => s.id !== previousEncouragementId);
  const encouragementId = scriptures[Math.floor(random() * scriptures.length)].id;
  return {
    version: CHALLENGE_VERSION,
    questionIds: ordered.map(q => q.id),
    optionOrders: Object.fromEntries(ordered.map(q => [q.id, shuffle(q.options.map(o => o.id), random)])),
    answers: {}, questionIndex: 0, completed: false, encouragementId,
  };
}

export function startChallenge(bank: readonly ChallengeQuestion[], previous: ChallengeProgress, random?: () => number): ChallengeProgress {
  const round = createRound(bank, previous.seenIds, random, previous.round?.encouragementId);
  const selected = new Set(round.questionIds);
  const known = new Set(bank.map(q => q.id));
  return { version: CHALLENGE_VERSION, round, seenIds: [...previous.seenIds.filter(id => known.has(id) && !selected.has(id)), ...round.questionIds] };
}

export function gradeRound(round: ChallengeRound, bank: readonly ChallengeQuestion[]) {
  const map = new Map(bank.map(q => [q.id, q]));
  const questions = round.questionIds.map(id => map.get(id)).filter((q): q is ChallengeQuestion => !!q);
  const correct = questions.filter(q => round.answers[q.id] === q.correctId);
  const answered = questions.filter(q => q.options.some(o => o.id === round.answers[q.id])).length;
  return {
    correct: correct.length, answered, total: questions.length, score: correct.length * 5,
    complete: questions.length === ROUND_SIZE && answered === ROUND_SIZE,
    wrongIds: questions.filter(q => round.answers[q.id] !== q.correctId).map(q => q.id),
    sections: sectionIds.map(id => ({ id, correct: correct.filter(q => q.section === id).length, total: questions.filter(q => q.section === id).length })),
  };
}
