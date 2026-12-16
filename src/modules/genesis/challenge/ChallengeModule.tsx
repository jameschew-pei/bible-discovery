import { useEffect, useLayoutEffect, useState } from 'react';
import { Dialog } from '../../../components/Dialog';
import { CHALLENGE_HOME, CHALLENGE_PLAY, CHALLENGE_RESULT, CHALLENGE_REVIEW, navigate } from '../../../lib/navigation';
import { challengeQuestions } from '../data/challengeQuestions';
import { gradeRound, startChallenge } from './engine';
import { emptyChallenge, localChallengeRepository } from './storage';
import { ChallengeHome, ChallengePlay, ChallengeResult, ChallengeReview } from './ChallengePages';
import type { ReviewFilter } from './ChallengePages';
import type { ChallengeProgress, ChallengeRound } from './types';

export function ChallengeModule({ route }: { route: string }) {
  const [progress, setProgress] = useState(() => localChallengeRepository.load() ?? emptyChallenge());
  const [saved, setSaved] = useState(true);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [filter, setFilter] = useState<ReviewFilter>('wrong');
  const round = progress.round;
  useEffect(() => {
    if (!round && route !== CHALLENGE_HOME) { navigate(CHALLENGE_HOME, true); return; }
    if (round?.completed && route === CHALLENGE_PLAY) { navigate(CHALLENGE_RESULT, true); return; }
    if (round && !round.completed && (route === CHALLENGE_RESULT || route === CHALLENGE_REVIEW)) { navigate(CHALLENGE_PLAY, true); return; }
  }, [route, round?.completed, round === null]);
  useLayoutEffect(() => {
    document.title = `${route === CHALLENGE_RESULT ? '本次成績' : route === CHALLENGE_REVIEW ? '答案與解說' : '創世紀・聖經挑戰'} | Bible Discovery`;
    document.getElementById('page-title')?.focus({ preventScroll: true });
  }, [route, round?.questionIndex, round?.completed, round === null]);

  function save(next: ChallengeProgress) { setProgress(next); setSaved(localChallengeRepository.save(next)); }
  function update(next: ChallengeRound) { save({ ...progress, round: next }); }
  function start() { save(startChallenge(challengeQuestions, progress)); setConfirmRestart(false); navigate(CHALLENGE_PLAY); }
  function requestRestart() {
    if (round && !round.completed && Object.keys(round.answers).length) setConfirmRestart(true);
    else start();
  }
  function next() {
    if (!round || !round.answers[round.questionIds[round.questionIndex]]) return;
    if (round.questionIndex < round.questionIds.length - 1) update({ ...round, questionIndex: round.questionIndex + 1 });
    else if (gradeRound(round, challengeQuestions).complete) { update({ ...round, completed: true }); navigate(CHALLENGE_RESULT); }
    else update({ ...round, questionIndex: round.questionIds.findIndex(id => !round.answers[id]) });
  }
  return <>
    {route === CHALLENGE_PLAY && round ? <ChallengePlay round={round} saved={saved} onSelect={id => update({ ...round, answers: { ...round.answers, [round.questionIds[round.questionIndex]]: id } })} onPrevious={() => update({ ...round, questionIndex: Math.max(0, round.questionIndex - 1) })} onNext={next} onHome={() => navigate(CHALLENGE_HOME)} />
      : route === CHALLENGE_RESULT && round?.completed ? <ChallengeResult round={round} onRestart={requestRestart} onReview={value => { setFilter(value); navigate(CHALLENGE_REVIEW); }} />
        : route === CHALLENGE_REVIEW && round?.completed ? <ChallengeReview round={round} filter={filter} onFilter={setFilter} onResult={() => navigate(CHALLENGE_RESULT)} onRestart={requestRestart} />
          : <ChallengeHome progress={progress} onStart={requestRestart} onResume={() => navigate(CHALLENGE_PLAY)} onResult={() => navigate(CHALLENGE_RESULT)} />}
    {confirmRestart && <Dialog title="重新抽題，開始新的挑戰？" onClose={() => setConfirmRestart(false)}><p>本輪尚未完成。重新抽題會取代這輪的答案與進度。</p><div className="dialog-buttons"><button className="button button-outline" onClick={() => setConfirmRestart(false)}>保留本輪</button><button className="button button-olive" onClick={start}>重新抽題</button></div></Dialog>}
  </>;
}
