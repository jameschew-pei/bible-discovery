import { CONTENT_VERSION, questions } from '../modules/genesis/data/questions';
import type { QuizProgress } from '../modules/genesis/types';
import { scoreQuiz } from '../modules/genesis/engine/scoring';

export const STORAGE_KEY = 'bible-discovery:genesis:progress';
export interface ProgressRepository {
  load(): QuizProgress | null;
  save(progress: QuizProgress): boolean;
  clear(): boolean;
}
export const emptyProgress = (): QuizProgress => ({ version: CONTENT_VERSION, answers: {}, questionIndex: 0, completed: false });

export function validateProgress(value: unknown): QuizProgress | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Partial<QuizProgress>;
  if (data.version !== CONTENT_VERSION || !data.answers || typeof data.answers !== 'object' || Array.isArray(data.answers)) return null;
  if (!Number.isInteger(data.questionIndex) || data.questionIndex! < 0 || data.questionIndex! >= questions.length) return null;
  const answers: Record<string, string> = {};
  for (const q of questions) {
    const answer = data.answers[q.id];
    if (q.options.some(o => o.id === answer)) answers[q.id] = answer;
  }
  return { version: CONTENT_VERSION, answers, questionIndex: data.questionIndex!, completed: data.completed === true && scoreQuiz(questions, answers).complete };
}

// Replace this adapter with a Firebase adapter later; UI and scoring remain independent.
export const localProgressRepository: ProgressRepository = {
  load() { try { return validateProgress(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')); } catch { return null; } },
  save(progress) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); return true; } catch { return false; } },
  clear() { try { localStorage.removeItem(STORAGE_KEY); return true; } catch { return false; } },
};
