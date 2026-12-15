import type { Character } from '../modules/genesis/types';
import { journeyArt } from './assets';
import { genesisBook } from '../modules/books';
import { projectIdentity } from '../modules/project';

function wrapText(context: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, lineHeight: number) {
  let line = '';
  for (const char of text) {
    if (context.measureText(line + char).width > width) {
      context.fillText(line, x, y); line = char; y += lineHeight;
    } else line += char;
  }
  if (line) context.fillText(line, x, y);
  return y + lineHeight;
}

export async function createResultCard(character: Character): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1440;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器無法製作結果圖片。');
  const image = new Image();
  image.src = journeyArt;
  await image.decode();
  ctx.fillStyle = '#f8f5eb'; ctx.fillRect(0, 0, 1080, 1440);
  const scale = Math.max(1080 / image.width, 530 / image.height);
  const width = image.width * scale; const height = image.height * scale;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1080, 530); ctx.clip();
  ctx.drawImage(image, (1080 - width) / 2, (530 - height) / 2, width, height); ctx.restore();
  ctx.textAlign = 'center'; ctx.fillStyle = '#82704e';
  ctx.font = '22px sans-serif'; ctx.fillText('B I B L E   D I S C O V E R Y', 540, 603);
  ctx.font = '28px sans-serif'; ctx.fillText(`${genesisBook.gameTitle}・趣味人物配對`, 540, 660);
  ctx.font = 'bold 90px serif'; ctx.fillStyle = '#354332'; ctx.fillText(character.name, 540, 795);
  ctx.font = '34px serif'; ctx.fillText(character.title, 540, 865);
  ctx.font = '25px sans-serif'; ctx.fillStyle = '#82704e'; ctx.fillText(character.keywords.join('  ·  '), 540, 935);
  ctx.strokeStyle = '#d9cbb0'; ctx.beginPath(); ctx.moveTo(160, 987); ctx.lineTo(920, 987); ctx.stroke();
  ctx.fillStyle = '#554b40'; ctx.font = '30px sans-serif';
  wrapText(ctx, character.description, 540, 1050, 800, 51);
  ctx.font = '30px serif'; ctx.fillStyle = '#46553b';
  const verseEnd = wrapText(ctx, `「${character.scripture.text}」`, 540, 1170, 860, 46);
  ctx.font = '22px sans-serif'; ctx.fillStyle = '#726348';
  ctx.fillText(`${character.scripture.reference}${character.scripture.excerpt ? '（節錄）' : ''}・思高譯本`, 540, verseEnd + 14);
  ctx.font = '18px sans-serif'; ctx.fillText(projectIdentity.personalNotice, 540, 1304);
  ctx.font = '16px sans-serif'; ctx.fillText(projectIdentity.referenceNotice, 540, 1332);
  ctx.font = '20px sans-serif'; ctx.fillText(`Instagram @${projectIdentity.author}`, 540, 1364);
  ctx.font = '16px sans-serif'; ctx.fillText('經文 © Studium Biblicum O.F.M.', 540, 1396);
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('圖片製作失敗，請再試一次。')), 'image/png'));
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = filename;
  document.body.appendChild(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
