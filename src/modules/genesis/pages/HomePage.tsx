import { ArrowRight, BookOpen, Clock3, Compass, RefreshCw, Sparkles } from 'lucide-react';
import { AppLink } from '../../../components/AppLink';
import { CHARACTERS_ROUTE, RESULT_ROUTE, CHALLENGE_HOME } from '../../../lib/navigation';
import { genesisBook } from '../../books';
import { characterSeries } from '../../series';
import { journeyArt } from '../../../lib/assets';
import { characters } from '../data/characters';
import { questions } from '../data/questions';
import type { QuizProgress } from '../types';

export function HomePage({ progress, start, restart }: { progress: QuizProgress; start: () => void; restart: () => void }) {
  const answered = Object.keys(progress.answers).length;
  return <div className="genesis-home page-enter">
    <div className="intro-line"><span><span className="little-star">✦</span> 創世紀・人物相遇</span><span className="edition">GENESIS / 01</span></div>
    <section className="hero-card genesis-hero" aria-labelledby="page-title">
      <img className="hero-art" src={journeyArt} alt="星夜下，旅人在橄欖樹旁眺望曠野與遠方的山丘" fetchPriority="high" />
      <div className="hero-shade" />
      <div className="hero-top"><span className="glass-label"><Sparkles size={13} />{characterSeries.name}</span><span className="hero-number">THE BOOK OF {genesisBook.englishName}</span></div>
      <div className="hero-copy"><p className="hero-eyebrow">AN ANCIENT STORY. YOUR OWN JOURNEY.</p>
        <h1 id="page-title" tabIndex={-1}>{genesisBook.gameTitle}</h1>
        <p className="hero-subtitle">{characterSeries.tagline}</p>
        <p className="hero-description">你與這一卷裡的哪位人物最相似？<br />在選擇中認識自己，帶走一句陪伴你的聖言。</p>
        <div className="hero-actions"><button className="button button-gold" onClick={progress.completed ? restart : start}>{progress.completed ? <><RefreshCw size={17} />重新測驗</> : <>{answered ? '繼續我的旅程' : '開始探索'}<ArrowRight size={19} /></>}</button>
          {progress.completed ? <AppLink className="button button-glass" to={RESULT_ROUTE}>查看上次結果<ArrowRight size={17} /></AppLink> : answered > 0 && <button className="hero-reset" onClick={restart}><RefreshCw size={14} />重新開始</button>}
        </div>
        <div className="hero-meta"><span><Compass size={14} /> {questions.length} 道情境題</span><i /><span><Clock3 size={14} /> 約 5 分鐘</span><i /><span>{characters.length} 位聖經人物</span></div>
        {answered > 0 && !progress.completed && <p className="hero-resume" role="status">已為你留下書籤・完成 {answered} / {questions.length} 題</p>}
        <AppLink className="hero-people-link" to={CHARACTERS_ROUTE}><BookOpen size={15} />認識本次測驗的 {characters.length} 位人物<ArrowRight size={15} /></AppLink>
      </div>
      <span className="art-caption">曠野之上，故事正要開始。</span>
    </section>
    <section className="challenge-entry" aria-labelledby="challenge-entry-title"><div className="challenge-entry-icon"><BookOpen size={26} strokeWidth={1.4} /></div><div><span className="eyebrow">另一種探索，新的發現</span><h2 id="challenge-entry-title">創世紀・聖經挑戰</h2><p>記得多少故事細節？每次隨機 20 題，看看你的讀經收穫。</p></div><AppLink to={CHALLENGE_HOME} className="button button-outline">進入聖經挑戰<ArrowRight size={17} /></AppLink></section>
    <div className="genesis-home-note"><p>沒有標準答案，選擇最貼近你當下想法的回應就好。</p><span>人物配對僅供趣味探索與生活反省，不是心理診斷、信德評估或人格鑑定。</span></div>
  </div>;
}
