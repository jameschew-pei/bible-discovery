import type { CharacterId } from '../types';
import { characters } from './characters';

// Reading order is independent of the stable scoring tie-break order.
export const readingOrder: CharacterId[] = [
  'adam', 'eve', 'noah', 'abraham', 'sarah', 'hagar', 'isaac',
  'rebecca', 'esau', 'jacob', 'leah', 'judah', 'joseph',
];
export const characterReadings = readingOrder.map(id => {
  const character = characters.find(item => item.id === id);
  if (!character) throw new Error(`找不到人物：${id}`);
  return character;
});
