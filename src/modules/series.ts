/** Shared naming for character matching games across different Bible books. */
export const characterSeries = {
  name: '聖經人物相遇',
  gameName: '人物相遇',
  tagline: '在故事中，遇見自己。',
};

export function bookGameTitle(bookName: string) {
  return `${bookName}・${characterSeries.gameName}`;
}
