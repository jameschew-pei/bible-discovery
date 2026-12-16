import { bookGameTitle, characterSeries } from './series';

interface BookDefinition {
  id: string; name: string; englishName: string; game: string; gameTitle: string;
  description: string; route: string;
}

export const genesisBook: BookDefinition = {
  id: 'genesis', name: '創世紀', englishName: 'GENESIS',
  game: characterSeries.name, gameTitle: bookGameTitle('創世紀'),
  description: '從伊甸的起初，到星空下的啟程。遇見故事中的人物，或用聖經挑戰回顧你的讀經收穫。',
  route: '/genesis',
};

export const books: BookDefinition[] = [genesisBook];
