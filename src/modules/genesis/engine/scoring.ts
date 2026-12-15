import { characterIds, type Answers, type CharacterId, type Question } from '../types';

/** Compare earned weight against available weight, so question exposure stays fair. */
export function scoreQuiz(questions: Question[], answers: Answers) {
  const scores = Object.fromEntries(characterIds.map(id => [id, 0])) as Record<CharacterId, number>;
  const maximums = Object.fromEntries(characterIds.map(id => [id, 0])) as Record<CharacterId, number>;
  let answered = 0;
  for (const question of questions) {
    for (const id of characterIds) {
      const weights = question.options.map(option => option.weights[id] ?? 0);
      if (weights.some(weight => !Number.isFinite(weight) || weight < 0)) throw new Error('配對權重必須是有限的非負數');
      maximums[id] += Math.max(0, ...weights);
    }
    const option = question.options.find(item => item.id === answers[question.id]);
    if (!option) continue;
    answered++;
    for (const id of characterIds) {
      const weight = option.weights[id] ?? 0;
      scores[id] += weight;
    }
  }
  const normalized = Object.fromEntries(characterIds.map(id => [id, maximums[id] > 0 ? scores[id] / maximums[id] : 0])) as Record<CharacterId, number>;
  const ranking = [...characterIds].sort((a, b) => {
    const difference = normalized[b] - normalized[a];
    return Math.abs(difference) > 1e-12 ? difference : characterIds.indexOf(a) - characterIds.indexOf(b);
  });
  const winner = answered === questions.length && answered > 0 && scores[ranking[0]] > 0 ? ranking[0] : null;
  return { scores, ranking, winner, answered, complete: winner !== null };
}
