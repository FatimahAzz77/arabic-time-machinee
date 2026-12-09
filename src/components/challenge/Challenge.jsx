import { useState } from 'react';
import { useGame } from '../../context/GameContext.jsx';
import D from '../../data/index.js';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import Ar from '../ui/Ar.jsx';
import SpeakButton from '../ui/SpeakButton.jsx';
import Timeline from './Timeline.jsx';
import Progress from '../ui/Progress.jsx';
import audio from '../../audio/AudioManager.js';

const LETTERS = ['A', 'B', 'C', 'D'];
/** mode "mission": jawaban salah boleh diulang sampai benar. mode "final": satu kali per soal, nilai dihitung di akhir. */
export default function Challenge({ questions, mode, onFinish }) {
  const { t } = useGame();
  const [i, setI] = useState(0); const [sel, setSel] = useState(null); const [res, setRes] = useState(null); const [score, setScore] = useState(0); const [tlDone, setTlDone] = useState(null);
  const q = questions[i]; const total = questions.length;
  const next = (gotIt) => {
    const sc = score + (gotIt ? 1 : 0);
    if (i + 1 >= total) onFinish({ correct: mode === 'mission' ? total : sc, total });
    else { setScore(sc); setI(i + 1); setSel(null); setRes(null); setTlDone(null); }
  };
  const pick = (o) => {
    if (res === 'right' || (mode === 'final' && res)) return;
    setSel(o.id); const ok = o.id === q.correctId; setRes(ok ? 'right' : 'wrong'); audio.sfx(ok ? 'correct-answer' : 'incorrect-answer');
  };
  const w = q.vocabId ? D.vocabById[q.vocabId].word : null;
  const pair = w && { ar: w.ar, id: w.id };
  return (
    <div className="challenge">
      <div className="ch-top"><span className="muted">{t('ch.progress', { i: i + 1, n: total })}</span><Progress value={i} max={total} label={t('ch.progress', { i: i + 1, n: total })} /></div>
      {q.kind === 'mcq' ? (
        <>
          <div className="ch-prompt paper">
            {q.type === 'ar2id' && <><p>{t('ch.q.ar2id')}</p><Ar className="ar-xl">{w.ar}</Ar><SpeakButton text={w.ar} vocabId={q.vocabId} /></>}
            {q.type === 'id2ar' && <p className="prompt-big">{t('ch.q.id2ar', { w: w.id })}</p>}
            {q.type === 'listen' && <><p>{t('ch.q.listen')}</p><SpeakButton text={w.ar} vocabId={q.vocabId} /></>}
          </div>
          <div className="answers" role="group" aria-label={t('mission.challenge')}>
            {q.options.map((o, k) => {
              const picked = sel === o.id; const isRight = o.id === q.correctId;
              const show = res && (picked || (mode === 'final' && isRight) || (res === 'right' && isRight));
              const state = !res ? '' : picked ? (res === 'right' ? 'right' : 'wrong') : (mode === 'final' && isRight ? 'right' : '');
              return (
                <button key={o.id} type="button" className={`answer ${state}`} disabled={!!res && (res === 'right' || mode === 'final')} onClick={() => pick(o)} aria-pressed={picked}>
                  <span className="letter">{LETTERS[k]}</span>
                  {o.arabic ? <Ar className="ar-lg">{o.text}</Ar> : <span>{o.text}</span>}
                  {show && state && <Icon name={state === 'right' ? 'check' : 'x'} size={20} title={state === 'right' ? t('ch.correctMark') : t('ch.wrongMark')} />}
                </button>
              );
            })}
          </div>
          {res && (
            <div className={`feedback paper ${res}`} role="status">
              <Icon name={res === 'right' ? 'check' : 'x'} size={28} />
              <div>
                <b>{res === 'right' ? t('ch.correct') : t('ch.wrong')}</b>
                <p>{res === 'right' ? t('ch.correctText', pair) : mode === 'final' ? t('ch.wrongFinal', pair) : t('ch.wrongText')}</p>
              </div>
              {res === 'right' || mode === 'final'
                ? <Button onClick={() => next(res === 'right')}>{i + 1 >= total ? t('btn.finish') : t('btn.next')}</Button>
                : <Button variant="secondary" onClick={() => { setSel(null); setRes(null); }}>{t('btn.retry')}</Button>}
            </div>
          )}
        </>
      ) : (
        <>
          <Timeline key={q.id} q={q} onResult={(ok) => setTlDone(ok)} />
          {tlDone !== null && <div className="row end"><Button onClick={() => next(tlDone)}>{i + 1 >= total ? t('btn.finish') : t('btn.next')}</Button></div>}
        </>
      )}
    </div>
  );
}
