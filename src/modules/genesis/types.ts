export const characterIds = ['abraham', 'sarah', 'isaac', 'rebecca', 'jacob', 'esau', 'joseph', 'noah', 'adam', 'eve', 'hagar', 'leah', 'judah'] as const;
export type CharacterId = typeof characterIds[number];
export type Weights = Partial<Record<CharacterId, number>>;
export interface Option { id: string; text: string; weights: Weights }
export interface Question { id: string; chapter: string; scene: string; title: string; options: Option[] }
export interface Character {
  id: CharacterId; name: string; title: string; symbol: string; keywords: string[];
  description: string; story: string; storyReference: string; storySource: string;
  strength: string; growth: string; reflection: string;
  scripture: { text: string; reference: string; sourceUrl: string; context: string; excerpt: boolean };
}
export type Answers = Record<string, string>;
export interface QuizProgress {
  version: number; answers: Answers; questionIndex: number; completed: boolean;
}
