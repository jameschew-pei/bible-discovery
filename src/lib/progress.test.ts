import { afterEach, describe, expect, it, vi } from 'vitest';
import { emptyProgress, localProgressRepository, STORAGE_KEY, validateProgress } from './progress';
import { questions } from '../modules/genesis/data/questions';

afterEach(() => vi.unstubAllGlobals());
describe('本機測驗進度', () => {
  it('還原有效答案、位置，過濾未知題目與無效選項', () => {
    const input = { ...emptyProgress(), questionIndex: 3, answers: { 'genesis-1': 'option-2', 'genesis-2': 'bogus', unknown: 'option-1' } };
    expect(validateProgress(input)).toEqual({ ...input, answers: { 'genesis-1': 'option-2' } });
  });
  it.each([null, '', [], { version: 999 }, { ...emptyProgress(), questionIndex: -1 }, { ...emptyProgress(), questionIndex: 15 }, { ...emptyProgress(), questionIndex: 1.2 }, { ...emptyProgress(), answers: [] }])('損毀或不相容的進度安全返回空值', value => {
    expect(validateProgress(value)).toBeNull();
  });
  it('缺少答案時不可偽造 completed 狀態', () => {
    expect(validateProgress({ ...emptyProgress(), completed: true })?.completed).toBe(false);
    const answers = Object.fromEntries(questions.map(q => [q.id, q.options[0].id]));
    expect(validateProgress({ ...emptyProgress(), completed: true, answers })?.completed).toBe(true);
  });
  it('localStorage 被封鎖或內容損毀時不拋出例外', () => {
    vi.stubGlobal('localStorage', { getItem: () => '{bad json', setItem: () => { throw new Error('quota'); }, removeItem: () => { throw new Error('denied'); } });
    expect(localProgressRepository.load()).toBeNull();
    expect(localProgressRepository.save(emptyProgress())).toBe(false);
    expect(localProgressRepository.clear()).toBe(false);
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('denied'); } });
    expect(localProgressRepository.load()).toBeNull();
  });
  it('透過 repository 介面寫入、讀取與清除', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => store.set(key, value), removeItem: (key: string) => store.delete(key) });
    expect(localProgressRepository.save(emptyProgress())).toBe(true);
    expect(store.has(STORAGE_KEY)).toBe(true);
    expect(localProgressRepository.load()).toEqual(emptyProgress());
    expect(localProgressRepository.clear()).toBe(true);
    expect(localProgressRepository.load()).toBeNull();
  });
});
