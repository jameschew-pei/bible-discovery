import { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Download, RefreshCw, Share2, Sparkles } from 'lucide-react';
import type { Character } from '../types';
import { journeyArt } from '../../../lib/assets';
import { createResultCard, downloadBlob } from '../../../lib/resultCard';
import { CHARACTERS_ROUTE, RESULT_ROUTE, characterRoute, routeHref } from '../../../lib/navigation';
import { AppLink } from '../../../components/AppLink';
import { genesisBook } from '../../books';
import { projectIdentity } from '../../project';
import { CharacterScripture, CharacterStory } from '../components/CharacterContent';

export function ResultPage({ character, shared, restart, home, onCopyFallback }: {
  character: Character; shared: boolean; restart: () => void; home: () => void; onCopyFallback: (url: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const shareUrl = new URL(routeHref(`${RESULT_ROUTE}/${character.id}`), window.location.origin).href;
  const shareText = `${genesisBook.gameTitle}：${character.name}\n${character.title}｜在故事裡相遇，讓聖言陪你前行。\n\n${projectIdentity.personalNotice}\n${projectIdentity.referenceNotice}\nInstagram：@${projectIdentity.author}`;
  async function download() {
    setBusy(true); setStatus('正在製作你的結果卡…');
    try { downloadBlob(await createResultCard(character), `Bible-Discovery-${character.name}.png`); setStatus('結果卡已準備下載。'); }
    catch { setStatus('暫時無法製作圖片，請再試一次，或使用分享結果。'); }
    finally { setBusy(false); }
  }
  async function share() {
    try {
      if (navigator.share) { await navigator.share({ title: `${genesisBook.gameTitle}：${character.name}`, text: shareText, url: shareUrl }); setStatus('已開啟分享功能。'); }
      else { await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`); setStatus('分享內容與連結已複製！不包含作答紀錄。'); }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      onCopyFallback(`${shareText}\n${shareUrl}`);
    }
  }
  return <div className="result-page page-enter"><button className="text-button back-link" onClick={home}><ArrowLeft size={16} />返回創世紀</button>
    <div className="result-intro"><span className="eyebrow">A STORY THAT RESONATES WITH YOU</span><h1 id="page-title" tabIndex={-1}>{shared ? '一份故事的相遇' : '你的故事，有了新的相遇。'}</h1><p>{shared ? '這是分享的人物卡預覽。你也可以開始自己的探索。' : '沿著你的選擇，我們在這位人物的故事意象裡，看見了與你呼應的特質。'}</p></div>
    <div className="result-layout"><section className="result-card" aria-label="人物配對結果卡"><div className="result-art"><img src={journeyArt} alt="星夜中的旅人與橄欖樹，故事意象插畫" /><span>{genesisBook.englishName} / 人物相遇</span></div><div className="result-card-copy"><span className="eyebrow">{shared ? '分享的人物' : '與你相遇的人物'}</span><span className="result-symbol" aria-hidden="true">{character.symbol}</span><h2>{character.name}</h2><p className="result-title">{character.title}</p><div className="keyword-list">{character.keywords.map(k => <span key={k}>{k}</span>)}</div><AppLink to={characterRoute(character.id)} className="result-person-link">認識{character.name}<ArrowRight size={14} /></AppLink><div className="result-divider" /><p>{character.description}</p><div className="card-scripture"><p>「{character.scripture.text}」</p><span>{character.scripture.reference}{character.scripture.excerpt ? '（節錄）' : ''}・思高譯本</span></div></div></section>
      <div className="result-details"><CharacterScripture character={character} /><CharacterStory character={character} showMatchDetails /></div>
    </div>
    <section className="share-section"><div><span className="eyebrow">KEEP A LITTLE INSPIRATION</span><h2>把這次相遇，帶在身邊。</h2><p>儲存你的結果卡，或邀請朋友展開他們的旅程。</p></div><div className="share-buttons"><button className="button button-olive" disabled={busy} onClick={download}><Download size={18} />{busy ? '製作中…' : '下載結果卡'}</button><button className="button button-outline" onClick={share}><Share2 size={18} />分享結果</button></div></section><p className="result-status" role="status">{status && <><Check size={15} />{status}</>}</p>
    <div className="restart-row"><button className="text-button" onClick={restart}>{shared ? <CompassIcon /> : <RefreshCw size={16} />}{shared ? '開始我的探索' : '重新測驗'}<ArrowRight size={16} /></button><span>每一次選擇，都可能看見不同的自己。</span></div><div className="result-people-links"><AppLink to={CHARACTERS_ROUTE}><BookOpen size={17} />認識本次測驗的其他人物<ArrowRight size={16} /></AppLink></div><p className="reflection-note">人物配對取自故事中的部分特質，供趣味探索與生活反省；不是心理診斷、信德評估或人格鑑定。</p>
  </div>;
}
function CompassIcon() { return <Sparkles size={16} />; }
