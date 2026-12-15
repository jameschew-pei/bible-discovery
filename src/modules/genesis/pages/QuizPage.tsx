import { ArrowLeft, ArrowRight, BookmarkCheck, Check, Leaf } from 'lucide-react';
import { questions } from '../data/questions';
import { journeyArt } from '../../../lib/assets';
import type { QuizProgress } from '../types';
import { AppLink } from '../../../components/AppLink';
import { CHARACTERS_ROUTE } from '../../../lib/navigation';

export function QuizPage({ progress, onSelect, onPrevious, onNext, onHome, saved }: {
  progress: QuizProgress; onSelect: (id: string) => void; onPrevious: () => void;
  onNext: () => void; onHome: () => void; saved: boolean;
}) {
  const question = questions[progress.questionIndex];
  const selected = progress.answers[question.id];
  const count = Object.keys(progress.answers).length;
  return <div className="quiz-page page-enter">
    <div className="quiz-topline"><button className="text-button" onClick={onHome}><ArrowLeft size={16} />暫停，返回首頁</button><span className="save-status"><BookmarkCheck size={15} />{saved ? '進度已儲存在此裝置' : '無法儲存，請保持此頁開啟'}</span></div>
    <div className="quiz-layout">
      <aside className="scene-panel"><img src={journeyArt} alt="星空與曠野的旅途意象插畫" /><div className="scene-shade" /><div className="scene-content"><span className="eyebrow">YOUR GENESIS JOURNEY</span><span className="scene-ornament" aria-hidden="true">✦</span><h2>每一次選擇，<br />都是認識自己的起點。</h2><div className="scene-divider" /><p key={question.id}>{question.scene}</p><span className="scene-footnote">想像情境・非聖經原文</span></div></aside>
      <section className="question-panel" aria-labelledby="page-title"><div className="question-progress"><span>{question.chapter}</span><span><strong>{String(progress.questionIndex + 1).padStart(2, '0')}</strong> / {questions.length}</span></div><div className="progress-track" role="progressbar" aria-label="已回答題數" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={count}><div style={{ width: `${count / questions.length * 100}%` }} /></div>
        <div key={question.id} className="question-body page-enter"><span className="eyebrow">PAUSE. IMAGINE. CHOOSE.</span><fieldset><legend><h1 id="page-title" tabIndex={-1}>{question.title}</h1></legend><p className="question-hint">選擇最貼近你想法的一項，沒有對錯。</p><div className="options-list">{question.options.map((option, i) => <label key={option.id} className={`option ${selected === option.id ? 'is-selected' : ''}`}><input type="radio" name={question.id} value={option.id} checked={selected === option.id} onChange={() => onSelect(option.id)} /><span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + i)}</span><span className="option-text">{option.text}</span><span className="option-check" aria-hidden="true">{selected === option.id && <Check size={15} />}</span></label>)}</div></fieldset></div>
        <div className="question-actions"><button className="text-button" disabled={progress.questionIndex === 0} onClick={onPrevious}><ArrowLeft size={17} />上一題</button><button className="button button-olive" disabled={!selected} onClick={onNext}>{progress.questionIndex === questions.length - 1 ? '揭開我的人物' : '下一題'}<ArrowRight size={18} /></button></div><p className="quiz-reassurance"><Leaf size={14} />不必想成為誰，做此刻的自己就好。</p>
      </section>
    </div>
    <div className="quiz-reading-link"><AppLink to={CHARACTERS_ROUTE}>認識測驗人物<ArrowRight size={15} /></AppLink><span>閱讀後，可回來接續目前進度。</span></div>
    <p className="reflection-note">情境選擇沒有對錯，讓這段旅程陪你認識當下的自己。</p>
  </div>;
}
