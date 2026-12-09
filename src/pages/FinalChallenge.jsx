import { useMemo, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { useGame } from '../context/GameContext.jsx';
import D from '../data/index.js';
import Button from '../components/ui/Button.jsx';
import GameImage from '../components/ui/GameImage.jsx';
import Icon from '../components/ui/Icon.jsx';
import TopBar from '../components/navigation/TopBar.jsx';
import Challenge from '../components/challenge/Challenge.jsx';
import useScene from '../hooks/useScene.js';
import { finalAvailable, FINAL_PASS } from '../game/engine.js';
import { buildFinalQuestions } from '../game/challenges.js';
import audio from '../audio/AudioManager.js';

export default function FinalChallenge() {
  const { worldId } = useParams(); const world = D.worldById[worldId];
  const { t, L, game, act } = useGame(); const nav = useNavigate();
  const [phase, setPhase] = useState('intro'); const [attempt, setAttempt] = useState(0); const [res, setRes] = useState(null); const [firstTime, setFirst] = useState(false);
  const questions = useMemo(() => (world ? buildFinalQuestions(worldId, { speech: audio.hasArabicVoice() }) : []), [worldId, attempt]); // eslint-disable-line
  useScene(worldId);
  if (!world || !game.unlockedWorlds.includes(worldId)) return <Navigate to="/map" replace />;
  if (!finalAvailable(game, worldId)) return (<div className="page"><TopBar /><main className="center"><div className="paper dashed pad"><p>{t('final.locked')}</p><Button variant="back" icon="left" onClick={() => nav(`/world/${worldId}`)}>{t('world.back')}</Button></div></main></div>);
  const finish = ({ correct, total }) => {
    const pass = correct / total >= FINAL_PASS; setFirst(pass && !game.finalPassed[worldId]);
    act('passFinal', worldId, correct, total); setRes({ correct, total, pass, pct: Math.round((correct / total) * 100) }); setPhase('result'); audio.sfx(pass ? 'mission-complete' : 'incorrect-answer');
  };
  const next = world.portal.nextWorld;
  return (
    <div className="page"><TopBar />
      <main className="final">
        <div className="panel paper dashed">
          <h1 className="heading">{t('final.title')} — {L(world.name)}</h1>
          {phase === 'intro' && (<><p>{L(world.finalChallenge.description)}</p><p className="muted">{t('final.intro')}</p>{game.finalPassed[worldId] && <p className="note-paper">{t('final.already')}</p>}
            <div className="row"><Button variant="back" icon="left" onClick={() => nav(`/world/${worldId}`)}>{t('mission.backWorld')}</Button><Button icon="star" onClick={() => setPhase('play')}>{t('btn.startChallenge')}</Button></div></>)}
          {phase === 'play' && <Challenge key={attempt} questions={questions} mode="final" onFinish={finish} />}
          {phase === 'result' && res && (
            <div className="result" role="status">
              <h2 className="heading">{res.pass ? t('ch.pass') : t('ch.wrong')}</h2>
              <p className="score">{t('ch.score', { c: res.correct, n: res.total, p: res.pct })}</p>
              {!res.pass && <p>{t('ch.fail', { p: Math.round(FINAL_PASS * 100) })}</p>}
              {res.pass && firstTime && (<div className="reward-row"><div className="reward-item"><GameImage assetId={world.stampAsset} alt={t('final.stampEarned')} /></div>
                <ul><li><Icon name="star" size={16} /> +{D.xpConfig.xp.finalChallenge} XP</li><li>{t('final.stampEarned')}</li>{next && <li><Icon name="key" size={16} /> {t('final.keyEarned', { world: L(D.worldById[next].name) })}</li>}</ul></div>)}
              <div className="row wrap">
                {!res.pass && <Button onClick={() => { setAttempt((a) => a + 1); setPhase('play'); }}>{t('btn.retry')}</Button>}
                {res.pass && (game.completedGame ? <Button variant="gold" icon="award" onClick={() => nav('/completion')}>{t('final.finishGame')}</Button> : <Button variant="gold" icon="map" onClick={() => nav('/map')}>{t('final.nextWorld')}</Button>)}
                <Button variant="back" icon="left" onClick={() => nav(`/world/${worldId}`)}>{t('mission.backWorld')}</Button>
              </div>
            </div>)}
        </div>
      </main>
    </div>
  );
}
