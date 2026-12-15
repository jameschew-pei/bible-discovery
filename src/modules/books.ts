import { bookGameTitle, characterSeries } from './series';

interface BookDefinition {
  id: string; name: string; englishName: string; game: string; gameTitle: string;
  description: string; route: string;
}

export const genesisBook: BookDefinition = {
  id: 'genesis', name: '創世紀', englishName: 'GENESIS',
  game: characterSeries.name, gameTitle: bookGameTitle('創世紀'),
  description: '從伊甸的起初，到星空下的啟程。走進十三位人物的故事，在選擇中認識自己。',
  route: '/genesis',
};

export const books: BookDefinition[] = [genesisBook];
