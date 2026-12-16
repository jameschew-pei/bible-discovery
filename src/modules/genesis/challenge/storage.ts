import { challengeQuestions } from '../data/challengeQuestions';
import { gradeRound } from './engine';
import { CHALLENGE_VERSION, ROUND_SIZE, sectionIds } from './types';
import type { ChallengeProgress, ChallengeRound } from './types';
import { challengeScriptures, defaultChallengeScripture } from '../data/challengeScriptures';

export const CHALLENGE_STORAGE_KEY = 'bible-discovery:genesis:challenge';
export const emptyChallenge = (): ChallengeProgress => ({ version: CHALLENGE_VERSION, round: null, seenIds: [] });
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const stringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every(v => typeof v === 'string');

export function validateChallenge(value: unknown): ChallengeProgress | null {
  if (!object(value) || value.version !== CHALLENGE_VERSION || !stringArray(value.seenIds)) return null;
  const bank = new Map(challengeQuestions.map(q => [q.id, q]));
  const seenIds = [...new Set(value.seenIds.filter(id => bank.has(id)))];
  if (value.round === null) return { version: CHALLENGE_VERSION, round: null, seenIds };
  const round = value.round;
  if (!object(round) || round.version !== CHALLENGE_VERSION || !stringArray(round.questionIds) || round.questionIds.length !== ROUND_SIZE || new Set(round.questionIds).size !== ROUND_SIZE) return null;
  const picked = round.questionIds.map(id => bank.get(id));
  if (picked.some(q => !q)) return null;
  if (sectionIds.some(id => picked.filter(q => q?.section === id).length !== 5)) return null;
  if (picked.filter(q => q?.difficulty === 'basic').length !== 12 || picked.filter(q => q?.difficulty === 'understanding').length !== 6 || picked.filter(q => q?.difficulty === 'advanced').length !== 2) return null;
  if (!Number.isInteger(round.questionIndex) || Number(round.questionIndex) < 0 || Number(round.questionIndex) >= ROUND_SIZE || typeof round.completed !== 'boolean' || !object(round.answers) || !object(round.optionOrders)) return null;
  const answers: Record<string, string> = {};
  const optionOrders: Record<string, string[]> = {};
  for (const id of round.questionIds) {
    const question = bank.get(id)!;
    const order = round.optionOrders[id];
    if (!stringArray(order) || order.length !== 4 || new Set(order).size !== 4 || order.some(option => !question.options.some(o => o.id === option))) return null;
    optionOrders[id] = [...order];
    const answer = round.answers[id];
    if (typeof answer === 'string' && question.options.some(o => o.id === answer)) answers[id] = answer;
  }
  const encouragementId = challengeScriptures.find(s => s.id === round.encouragementId)?.id ?? defaultChallengeScripture.id;
  const clean: ChallengeRound = { version: CHALLENGE_VERSION, questionIds: [...round.questionIds], optionOrders, answers, questionIndex: Number(round.questionIndex), completed: round.completed, encouragementId };
  if (clean.completed && !gradeRound(clean, challengeQuestions).complete) return null;
  return { version: CHALLENGE_VERSION, round: clean, seenIds: [...new Set([...seenIds, ...clean.questionIds])] };
}

export interface ChallengeRepository {
  load(): ChallengeProgress | null;
  save(progress: ChallengeProgress): boolean;
  clear(): boolean;
}

export const localChallengeRepository: ChallengeRepository = {
  load() { try { return validateChallenge(JSON.parse(localStorage.getItem(CHALLENGE_STORAGE_KEY) ?? 'null')); } catch { return null; } },
  save(progress) { try { localStorage.setItem(CHALLENGE_STORAGE_KEY, JSON.stringify(progress)); return true; } catch { return false; } },
  clear() { try { localStorage.removeItem(CHALLENGE_STORAGE_KEY); return true; } catch { return false; } },
};
