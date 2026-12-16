import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, Clock3, RefreshCw, Shuffle, Sparkles, X } from 'lucide-react';
import { AppLink } from '../../../components/AppLink';
import { GENESIS_HOME, CHALLENGE_HOME } from '../../../lib/navigation';
import { journeyArt } from '../../../lib/assets';
import { challengeQuestions } from '../data/challengeQuestions';
import { challengeScriptures, defaultChallengeScripture } from '../data/challengeScriptures';
import { gradeRound } from './engine';
import { challengeSections, difficultyLabels, ROUND_SIZE } from './types';
import type { ChallengeProgress, ChallengeQuestion, ChallengeRound } from './types';

const questionMap = new Map(challengeQuestions.map(q => [q.id, q]));
export type ReviewFilter = 'wrong' | 'all';

export function ChallengeHome({ progress, onStart, onResume, onResult }: {
  progress: ChallengeProgress; onStart: () => void; onResume: () => void; onResult: () => void;
}) {
  const round = progress.round;
  const answered = round ? Object.keys(round.answers).length : 0;
  return <div className="challenge-page page-enter">
    <div className="reading-topline"><AppLink to={GENESIS_HOME} className="text-button"><ArrowLeft size={16} />返回創世紀</AppLink><span className="eyebrow">GENESIS / BIBLE CHALLENGE</span></div>
    <section className="challenge-hero" aria-labelledby="page-title">
      <div className="challenge-hero-copy"><span className="eyebrow">每一次翻閱，都有新的發現</span><h1 id="page-title" tabIndex={-1}>創世紀・聖經挑戰</h1><p className="challenge-lead">你記得多少故事裡的細節？</p><p>從世界的起初，到若瑟與兄弟重逢。<br />走過四段故事，看看這一次的讀經收穫。</p>
        <div className="challenge-facts"><span><BookOpen size={16} />20 道選擇題</span><span><Clock3 size={16} />約 8–12 分鐘</span><span><Shuffle size={16} />每次重新抽題</span></div>
        <div className="challenge-actions"><button className="button button-olive" onClick={round && !round.completed ? onResume : onStart}>{round && !round.completed ? '繼續挑戰' : round?.completed ? '再挑戰一次' : '開始挑戰'}<ArrowRight size={17} /></button>{round?.completed && <button className="button button-outline" onClick={onResult}>查看上次成績</button>}{round && !round.completed && <button className="text-button" onClick={onStart}><RefreshCw size={14} />重新抽題</button>}</div>
        {round && !round.completed && <p className="challenge-bookmark" role="status">書籤已留下・本輪已答 {answered} / {ROUND_SIZE} 題</p>}
      </div><div className="challenge-hero-art"><img src={journeyArt} alt="星空下的旅人與橄欖樹" /><span>沿著故事，重拾讀過的聖言。</span></div>
    </section>
    <section className="challenge-outline" aria-labelledby="challenge-story-title"><div className="challenge-section-heading"><span className="eyebrow">FOUR CHAPTERS OF A JOURNEY</span><h2 id="challenge-story-title">四段故事，一次探索。</h2><p>120 題題庫，每輪從各區抽出 5 題，陪你回顧全書重點。</p></div><div className="challenge-story-grid">{challengeSections.map((section, index) => <div key={section.id}><span className="challenge-story-number">0{index + 1}</span><h3>{section.title}</h3><p>{section.description}</p><small>{section.range}</small></div>)}</div></section>
    <div className="challenge-guidance"><Sparkles size={18} /><p>每題 5 分，滿分 100 分，不倒扣。交卷後可看答案、解說與經文章節。<br />每輪包含 12 題基礎、6 題理解、2 題進階；隨時暫停，回來接續。</p></div>
  </div>;
}

export function ChallengePlay({ round, saved, onSelect, onPrevious, onNext, onHome }: {
  round: ChallengeRound; saved: boolean; onSelect: (id: string) => void; onPrevious: () => void; onNext: () => void; onHome: () => void;
}) {
  const question = questionMap.get(round.questionIds[round.questionIndex])!;
  const section = challengeSections.find(s => s.id === question.section)!;
  const answered = Object.keys(round.answers).length;
  const selected = round.answers[question.id];
  return <div className="challenge-page page-enter">
    <div className="quiz-topline"><button className="text-button" onClick={onHome}><ArrowLeft size={16} />暫停，返回挑戰首頁</button><span className="save-status" role="status">{saved ? '進度已儲存在此裝置' : '無法儲存，請保持此頁開啟'}</span></div>
    <div className="challenge-play-layout"><aside className="challenge-story-aside"><BookOpen size={26} strokeWidth={1.3} /><span className="eyebrow">創世紀・聖經挑戰</span><h2>{section.title}</h2><p>{section.description}</p><div className="challenge-aside-rule" /><p>先選擇你的答案。<br />交卷後，一起回到經文找線索。</p><span className="challenge-aside-note">20 題 · 滿分 100 分</span></aside>
      <section className="question-panel challenge-question" aria-labelledby="page-title"><div className="question-progress"><span>{difficultyLabels[question.difficulty]}</span><span><strong>{String(round.questionIndex + 1).padStart(2, '0')}</strong> / {ROUND_SIZE}</span></div><div className="progress-track" role="progressbar" aria-label="聖經挑戰已回答題數" aria-valuemin={0} aria-valuemax={ROUND_SIZE} aria-valuenow={answered}><div style={{ width: `${answered / ROUND_SIZE * 100}%` }} /></div>
        <div className="question-body" key={question.id}><fieldset><legend><h1 id="page-title" tabIndex={-1}>{question.prompt}</h1></legend><p className="question-hint">四個選項中，選出一個正確答案。</p><div className="options-list">{round.optionOrders[question.id].map((id, index) => {
          const option = question.options.find(o => o.id === id)!;
          return <label key={id} className={`option ${selected === id ? 'is-selected' : ''}`}><input type="radio" name={question.id} value={id} checked={selected === id} onChange={() => onSelect(id)} /><span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span><span className="option-text">{option.text}</span><span className="option-check" aria-hidden="true">{selected === id && <Check size={15} />}</span></label>;
        })}</div></fieldset></div>
        <div className="question-actions"><button className="text-button" onClick={onPrevious} disabled={round.questionIndex === 0}><ArrowLeft size={16} />上一題</button><button className="button button-olive" onClick={onNext} disabled={!selected}>{round.questionIndex === ROUND_SIZE - 1 ? '交卷查看成績' : '下一題'}<ArrowRight size={17} /></button></div><p className="challenge-answer-note">已回答 {answered} 題 · 交卷前都可以返回改答</p>
      </section>
    </div>
  </div>;
}

export function ChallengeResult({ round, onRestart, onReview }: { round: ChallengeRound; onRestart: () => void; onReview: (filter: ReviewFilter) => void }) {
  const result = gradeRound(round, challengeQuestions);
  const encouragement = challengeScriptures.find(s => s.id === round.encouragementId) ?? defaultChallengeScripture;
  const message = result.score === 100 ? '這次的故事細節，你都記住了。' : result.score >= 70 ? '熟悉的故事，還有值得再發現的地方。' : '每一次回到經文，都是新的發現。';
  return <div className="challenge-page page-enter"><div className="reading-topline"><AppLink to={CHALLENGE_HOME} className="text-button"><ArrowLeft size={16} />返回挑戰首頁</AppLink><span className="eyebrow">YOUR DISCOVERIES</span></div>
    <section className="challenge-result" aria-labelledby="page-title"><div className="challenge-result-intro"><span className="eyebrow">創世紀・聖經挑戰</span><h1 id="page-title" tabIndex={-1}>這一次，你收穫了多少？</h1><p>{message}</p></div><div className="challenge-result-layout"><div className="challenge-score-card"><CheckCircle2 size={30} strokeWidth={1.3} /><p>本次挑戰</p><div className="challenge-score"><strong>{result.score}</strong><span>／100 分</span></div><p>答對 <strong>{result.correct}／{ROUND_SIZE}</strong> 題</p><span className="challenge-score-caption">每一個發現，都讓故事更靠近。</span></div><div className="challenge-section-scores"><h2>你的故事足跡</h2>{result.sections.map(score => <div key={score.id}><div><span>{challengeSections.find(s => s.id === score.id)!.title}</span><strong>{score.correct} / {score.total}</strong></div><div className="challenge-score-track"><span style={{ width: `${score.correct / score.total * 100}%` }} /></div></div>)}<p>可以從想再認識的故事開始，慢慢翻閱。</p></div></div>
      <aside className="challenge-result-scripture" aria-label="聖言同行"><span className="eyebrow">帶走一句聖言</span><blockquote>「{encouragement.text}」</blockquote><a href={encouragement.sourceUrl} target="_blank" rel="noopener noreferrer">{encouragement.reference}{encouragement.excerpt ? '（節錄）' : ''}· 思高譯本<span className="sr-only">（另開視窗）</span></a><details open><summary>這句聖言的背景</summary><p>{encouragement.context}</p></details></aside>
      <div className="challenge-result-actions">{result.wrongIds.length > 0 && <button className="button button-olive" onClick={() => onReview('wrong')}>複習錯題（{result.wrongIds.length}）<ArrowRight size={17} /></button>}<button className={`button ${result.wrongIds.length ? 'button-outline' : 'button-olive'}`} onClick={() => onReview('all')}>查看全部解析<BookOpen size={16} /></button><button className="text-button" onClick={onRestart}><RefreshCw size={16} />再挑戰一次</button></div><p className="challenge-result-note">成績只反映本次 20 題的作答。可以不限次挑戰，繼續發現故事中的細節。</p>
    </section></div>;
}

function ReviewQuestion({ question, round, index }: { question: ChallengeQuestion; round: ChallengeRound; index: number }) {
  const answer = round.answers[question.id];
  const correct = answer === question.correctId;
  return <article className="challenge-review-card" aria-labelledby={`review-${question.id}`}><div className="challenge-review-meta"><span>第 {index + 1} 題 · {difficultyLabels[question.difficulty]}</span><span className={correct ? 'answer-correct' : 'answer-wrong'}>{correct ? <CheckCircle2 size={15} /> : <X size={15} />}{correct ? '答對了' : '再認識一次'}</span></div><h2 id={`review-${question.id}`}>{question.prompt}</h2><ul className="challenge-review-options">{round.optionOrders[question.id].map((id, position) => {
    const option = question.options.find(o => o.id === id)!;
    return <li key={id} className={id === question.correctId ? 'is-correct' : id === answer ? 'is-wrong' : ''}><span aria-hidden="true">{String.fromCharCode(65 + position)}</span><span>{option.text}</span>{id === question.correctId && <strong>正確答案{id === answer ? '・你的選擇' : ''}</strong>}{id === answer && id !== question.correctId && <strong>你的選擇</strong>}</li>;
  })}</ul><div className="challenge-explanation"><span>故事裡的線索</span><p>{question.explanation}</p><a href={question.scripture.sourceUrl} target="_blank" rel="noopener noreferrer"><BookOpen size={15} />{question.scripture.reference} · 思高譯本<ArrowRight size={14} /><span className="sr-only">（另開視窗）</span></a></div></article>;
}

export function ChallengeReview({ round, filter, onFilter, onResult, onRestart }: { round: ChallengeRound; filter: ReviewFilter; onFilter: (filter: ReviewFilter) => void; onResult: () => void; onRestart: () => void }) {
  const result = gradeRound(round, challengeQuestions);
  const visible = round.questionIds.filter(id => filter === 'all' || result.wrongIds.includes(id));
  return <div className="challenge-page page-enter"><div className="reading-topline"><button className="text-button" onClick={onResult}><ArrowLeft size={16} />返回成績</button><span className="eyebrow">READ. DISCOVER. REMEMBER.</span></div><div className="challenge-review-intro"><h1 id="page-title" tabIndex={-1}>再讀一次，多發現一點。</h1><p>看看答案背後的故事，再沿著章節回到聖經。</p></div><div className="challenge-review-filters" role="group" aria-label="解析範圍"><button aria-pressed={filter === 'wrong'} onClick={() => onFilter('wrong')}>錯題（{result.wrongIds.length}）</button><button aria-pressed={filter === 'all'} onClick={() => onFilter('all')}>全部題目（{ROUND_SIZE}）</button></div><p className="challenge-review-count" role="status">顯示 {visible.length} 題解析</p><div className="challenge-review-list">{visible.map(id => <ReviewQuestion key={id} question={questionMap.get(id)!} round={round} index={round.questionIds.indexOf(id)} />)}</div>{!visible.length && <div className="challenge-review-empty"><CheckCircle2 size={30} /><h2>這輪全部答對了！</h2><p>也可以切換「全部題目」，重溫每一段故事。</p></div>}<div className="challenge-review-bottom"><button className="button button-outline" onClick={onResult}>返回成績</button><button className="button button-olive" onClick={onRestart}>再挑戰一次<RefreshCw size={16} /></button></div></div>;
}
