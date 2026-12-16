import { describe, expect, it, vi } from 'vitest';
import { challengeQuestions } from '../data/challengeQuestions';
import { startChallenge } from './engine';
import { emptyChallenge, localChallengeRepository, validateChallenge } from './storage';
import { defaultChallengeScripture } from '../data/challengeScriptures';

describe('challenge persistence', () => {
  it('migrates older rounds and unknown verse ids without losing answers or shuffling questions', () => {
    const progress = startChallenge(challengeQuestions, emptyChallenge());
    progress.round!.answers[progress.round!.questionIds[0]] = '0';
    const legacy = JSON.parse(JSON.stringify(progress));
    delete legacy.round.encouragementId;
    expect(validateChallenge(legacy)).toEqual({ ...progress, round: { ...progress.round, encouragementId: defaultChallengeScripture.id } });
    legacy.round.encouragementId = 'unknown-verse';
    expect(validateChallenge(legacy)?.round?.encouragementId).toBe(defaultChallengeScripture.id);
  });
  it('restores the same questions, shuffled choices, answer and current page', () => {
    const progress = startChallenge(challengeQuestions, emptyChallenge());
    progress.round!.answers[progress.round!.questionIds[0]] = '2';
    progress.round!.questionIndex = 1;
    expect(validateChallenge(JSON.parse(JSON.stringify(progress)))).toEqual(progress);
  });

  it('rejects damaged, outdated or incomplete completed rounds', () => {
    const progress = startChallenge(challengeQuestions, emptyChallenge());
    expect(validateChallenge(null)).toBeNull();
    expect(validateChallenge({ ...progress, version: 999 })).toBeNull();
    const damaged = structuredClone(progress);
    damaged.round!.questionIds[1] = damaged.round!.questionIds[0];
    expect(validateChallenge(damaged)).toBeNull();
    const wrongOrder = structuredClone(progress);
    wrongOrder.round!.optionOrders[wrongOrder.round!.questionIds[0]] = ['0', '0', '1', '2'];
    expect(validateChallenge(wrongOrder)).toBeNull();
    const incomplete = structuredClone(progress);
    incomplete.round!.completed = true;
    expect(validateChallenge(incomplete)).toBeNull();
    expect(validateChallenge({ ...progress, round: { ...progress.round, questionIndex: -1 } })).toBeNull();
  });

  it('filters unrelated answer data and remains usable when browser storage is blocked', () => {
    const progress = startChallenge(challengeQuestions, emptyChallenge());
    progress.round!.answers['unrelated'] = '0';
    progress.round!.answers[progress.round!.questionIds[0]] = 'bad-option';
    expect(validateChallenge(progress)?.round?.answers).toEqual({});
    vi.stubGlobal('localStorage', { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } });
    expect(localChallengeRepository.load()).toBeNull();
    expect(localChallengeRepository.save(progress)).toBe(false);
    expect(localChallengeRepository.clear()).toBe(false);
    vi.unstubAllGlobals();
  });
});
