import { useLayoutEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { AppLink } from '../components/AppLink';
import { Dialog } from '../components/Dialog';
import { SiteFooter } from '../components/SiteFooter';
import { emptyProgress, localProgressRepository } from '../lib/progress';
import { GENESIS_HOME, QUIZ_ROUTE, RESULT_ROUTE, CHARACTERS_ROUTE, CHALLENGE_HOME, challengeRoutes, navigate, readRoute } from '../lib/navigation';
import { genesisBook } from '../modules/books';
import { characters } from '../modules/genesis/data/characters';
import { questions } from '../modules/genesis/data/questions';
import { scoreQuiz } from '../modules/genesis/engine/scoring';
import { HomePage } from '../modules/genesis/pages/HomePage';
import { QuizPage } from '../modules/genesis/pages/QuizPage';
import { ResultPage } from '../modules/genesis/pages/ResultPage';
import { CharacterPage, CharactersPage } from '../modules/genesis/pages/CharactersPage';
import { BooksPage } from './BooksPage';
import type { QuizProgress } from '../modules/genesis/types';
import { ChallengeModule } from '../modules/genesis/challenge/ChallengeModule';
import { localChallengeRepository } from '../modules/genesis/challenge/storage';

type Modal = { kind: 'privacy' | 'restart' | 'challengeClear' } | { kind: 'copy'; value: string } | null;

export function App() {
  const [route, setRoute] = useState(readRoute);
  const [progress, setProgress] = useState(() => localProgressRepository.load() ?? emptyProgress());
  const [saved, setSaved] = useState(true);
  const [modal, setModal] = useState<Modal>(null);
  const [challengeKey, setChallengeKey] = useState(0);
  const result = scoreQuiz(questions, progress.answers);
  const isQuiz = route === QUIZ_ROUTE;
  const isChallenge = challengeRoutes.includes(route);
  const sharedId = route.startsWith(`${RESULT_ROUTE}/`) ? route.slice(RESULT_ROUTE.length + 1) : null;
  const character = characters.find(c => c.id === (sharedId ?? (progress.completed ? result.winner : null)));
  const isResult = route === RESULT_ROUTE || sharedId !== null;
  const isBooks = route === '/';
  const isPeople = route === CHARACTERS_ROUTE;
  const profileId = route.startsWith(`${CHARACTERS_ROUTE}/`) ? route.slice(CHARACTERS_ROUTE.length + 1) : null;
  const isProfile = profileId !== null;
  const profile = characters.find(item => item.id === profileId);
  const readingReturnRoute = progress.completed ? GENESIS_HOME : QUIZ_ROUTE;
  const readingReturnLabel = progress.completed ? '返回測驗首頁' : Object.keys(progress.answers).length > 0 ? '繼續測驗' : '開始測驗';

  useLayoutEffect(() => {
    const change = () => { setRoute(readRoute()); window.scrollTo({ top: 0, behavior: 'instant' }); };
    window.addEventListener('popstate', change);
    return () => window.removeEventListener('popstate', change);
  }, []);
  useLayoutEffect(() => {
    if (isChallenge) return;
    if (isResult && !character) { navigate(GENESIS_HOME, true); return; }
    if (isProfile && !profile) { navigate(CHARACTERS_ROUTE, true); return; }
    if (!isBooks && !isQuiz && !isResult && !isPeople && !isProfile && route !== GENESIS_HOME) { navigate('/', true); return; }
    if (isQuiz && progress.completed) { navigate(RESULT_ROUTE, true); return; }
    document.title = `${isBooks ? '選擇書卷' : isPeople ? `${genesisBook.name}・本次測驗人物` : isProfile && profile ? `${profile.name}・人物介紹` : isQuiz ? `${genesisBook.name}・探索旅程` : isResult && character ? `${character.name}・你的配對結果` : genesisBook.gameTitle} | Bible Discovery`;
    document.getElementById('page-title')?.focus({ preventScroll: true });
  }, [route, progress.questionIndex, progress.completed, isQuiz, isResult, isBooks, isPeople, isProfile, profile, character, isChallenge]);

  function update(next: QuizProgress) { setProgress(next); setSaved(localProgressRepository.save(next)); }
  function start() { navigate(progress.completed ? RESULT_ROUTE : QUIZ_ROUTE); }
  function restart() { update(emptyProgress()); setModal(null); navigate(QUIZ_ROUTE); }
  function requestRestart() {
    if (!progress.completed && Object.keys(progress.answers).length > 0) setModal({ kind: 'restart' });
    else restart();
  }
  function next() {
    const question = questions[progress.questionIndex];
    if (!progress.answers[question.id]) return;
    if (progress.questionIndex < questions.length - 1) update({ ...progress, questionIndex: progress.questionIndex + 1 });
    else if (result.complete) { update({ ...progress, completed: true }); navigate(RESULT_ROUTE); }
    else update({ ...progress, questionIndex: questions.findIndex(q => !progress.answers[q.id]) });
  }
  return <>
    <a className="skip-link" href="#main-content" onClick={e => { e.preventDefault(); document.getElementById('main-content')?.focus(); }}>跳至主要內容</a>
    <header className="site-header"><div className="header-inner simple-header">
      <AppLink className="brand" to={isBooks ? '/' : GENESIS_HOME} aria-label={isBooks ? '聖言探索之旅書卷選擇' : '創世紀遊戲首頁'}><span className="brand-mark"><BookOpen size={25} strokeWidth={1.5} /><span>✦</span></span><span><strong>聖言探索之旅</strong><small>BIBLE DISCOVERY</small></span></AppLink>
      {!isBooks && <AppLink to="/" className="book-back"><ArrowLeft size={15} /><span>書卷選擇</span></AppLink>}
    </div></header>
    <main id="main-content" className="main-container" tabIndex={-1}>
      {isChallenge ? <ChallengeModule key={challengeKey} route={route} /> : isBooks ? <BooksPage /> : isPeople ? <CharactersPage returnRoute={readingReturnRoute} returnLabel={readingReturnLabel} /> : isProfile && profile ? <CharacterPage key={profile.id} character={profile} returnRoute={readingReturnRoute} returnLabel={readingReturnLabel} /> : isQuiz ? <QuizPage progress={progress} saved={saved} onHome={() => navigate(GENESIS_HOME)} onSelect={id => update({ ...progress, answers: { ...progress.answers, [questions[progress.questionIndex].id]: id } })} onPrevious={() => update({ ...progress, questionIndex: Math.max(0, progress.questionIndex - 1) })} onNext={next} /> : isResult && character ? <ResultPage key={character.id} character={character} shared={!!sharedId} home={() => navigate(GENESIS_HOME)} restart={requestRestart} onCopyFallback={url => setModal({ kind: 'copy', value: url })} /> : <HomePage progress={progress} start={start} restart={requestRestart} />}
    </main>
    <SiteFooter onPrivacy={() => setModal({ kind: 'privacy' })} />
    {modal && <Dialog title={modal.kind === 'privacy' ? '安心探索，進度留在你手中。' : modal.kind === 'restart' ? '準備好，展開一段新旅程？' : modal.kind === 'challengeClear' ? '清除聖經挑戰的紀錄？' : '分享這次相遇'} onClose={() => setModal(null)}>
      {modal.kind === 'privacy' && <><p>不需登入，不收集姓名、聯絡方式或作答紀錄，也未加入追蹤工具與廣告。</p><p>人物相遇與聖經挑戰分別保存進度，只留在這個瀏覽器，不會傳送至伺服器。聖經挑戰另會記住抽過的題目，方便下次優先探索新題。清除網站資料或使用其他裝置時，不會保留紀錄。</p><p>若瀏覽器限制儲存，請保持目前遊戲開啟。人物分享連結只包含人物代號，結果圖片由你的瀏覽器在裝置上製作。</p><button className="button button-outline" onClick={() => setModal({ kind: isChallenge ? 'challengeClear' : 'restart' })}>{isChallenge ? '清除聖經挑戰紀錄' : '清除進度並重新開始'}<ArrowRight size={17} /></button></>}
      {modal.kind === 'challengeClear' && <><p>這會清除本裝置的聖經挑戰答案、成績與抽題紀錄。人物相遇的進度會保留。</p><div className="dialog-buttons"><button className="button button-outline" onClick={() => setModal(null)}>保留紀錄</button><button className="button button-olive" onClick={() => { localChallengeRepository.clear(); setChallengeKey(key => key + 1); setModal(null); navigate(CHALLENGE_HOME); }}>清除聖經挑戰紀錄</button></div></>}
      {modal.kind === 'restart' && <><p>重新開始會取代此裝置上的作答進度與結果。你可以先下載結果卡，留下這次的相遇。</p><div className="dialog-buttons"><button className="button button-outline" onClick={() => setModal(null)}>保留目前旅程</button><button className="button button-olive" onClick={restart}>重新開始<ArrowRight size={17} /></button></div></>}
      {modal.kind === 'copy' && <><p>請複製以下分享內容，已包含作品說明與人物卡連結，不包含你的作答紀錄。</p><textarea className="share-url" aria-label="分享內容" rows={7} value={modal.value} readOnly onFocus={e => e.currentTarget.select()} /></>}
    </Dialog>}
  </>;
}
