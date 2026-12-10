import { useMemo, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { useGame } from '../context/GameContext.jsx';
import D from '../data/index.js';
import { translate } from '../utils/i18n.js';
import Button from '../components/ui/Button.jsx';
import GameImage from '../components/ui/GameImage.jsx';
import Icon from '../components/ui/Icon.jsx';
import TopBar from '../components/navigation/TopBar.jsx';
import Dialogue from '../components/dialogue/Dialogue.jsx';
import CardViewer from '../components/mission/CardViewer.jsx';
import Objectives from '../components/mission/Objectives.jsx';
import Challenge from '../components/challenge/Challenge.jsx';
import useScene from '../hooks/useScene.js';
import { missionStatus, mState, finalAvailable, XP } from '../game/engine.js';
import { buildMissionQuestions } from '../game/challenges.js';
import audio from '../audio/AudioManager.js';

export default function MissionInterface() {
  const { missionId } = useParams(); const m = D.missionById[missionId];
  const { t, L, game, act, lang } = useGame(); const nav = useNavigate();
  const st = m ? mState(game, m.id) : {};
  const initial = !m ? 'dialog' : st.talk ? (st.cards ? 'challenge' : 'notes') : 'dialog';
  const [step, setStep] = useState(initial); const [attempt, setAttempt] = useState(0);
  const questions = useMemo(() => (m ? buildMissionQuestions(m.id) : []), [m?.id, attempt]); // eslint-disable-line
  useScene(m?.worldId || 'hub', { sacred: !!m?.sacred });
  if (!m) return <Navigate to="/hub" replace />;
  const status = missionStatus(game, m); const npc = D.npcById[m.npcId]; const area = D.areaById[m.areaId]; const ch = D.chapterById[m.chapterId]; const item = m.objects[0];
  if (status === 'locked') return (<div className="page"><TopBar /><main className="center"><div className="paper dashed pad"><p>{t('mission.locked')}</p><Button variant="back" icon="left" onClick={() => nav('/map')}>{t('world.back')}</Button></div></main></div>);
  const lines = [{ ...D.dialogueByNpc[npc.id].lines[0], key: `npc_${npc.id}_greeting` }, { ...m.instructions, key: `${m.id}_instr` }, { id: translate('id', 'mission.dialogHint', { item: item.name.id }), ar: translate('ar', 'mission.dialogHint', { item: item.name.ar }), key: `${m.id}_hint` }];
  const done = status === 'completed'; const canNotes = st.talk; const canChallenge = st.cards;
  const tab = (k, label, enabled) => (<button type="button" className={`tab ${step === k ? 'on' : ''}`} disabled={!enabled} aria-current={step === k ? 'step' : undefined} onClick={() => { audio.sfx('page-turn'); setStep(k); }}>{!enabled && <Icon name="lock" size={14} />} {label}</button>);
  const fr = finalAvailable(game, m.worldId) && !game.finalPassed[m.worldId];
  return (
    <div className="page">
      <TopBar />
      <main className="mission">
        <GameImage assetId={area.envAsset} className="mission-bg" label={false} />
        <section className="mission-main">
          <div className="area-chip paper">{L(D.worldById[m.worldId].name)} · {L(area.name)}</div>
          {step === 'dialog' && <Dialogue key={m.id} npcId={npc.id} lines={lines} doneLabel={t('btn.next')} onDone={() => { act('talkNpc', m.id); setStep('notes'); }} />}
          {step === 'notes' && (
            <div className="panel paper dashed">
              <h2 className="heading">{t('mission.notes')}</h2>
              {m.sacred && <p className="note-paper" role="note">{t('mission.sacredNote')}</p>}
              {m.sensitive && <p className="note-paper" role="note">{t('mission.sensitiveNote')}</p>}
              <p className="muted">{L(m.historicalContext)}</p>
              <CardViewer key={m.id} cards={ch.cards} viewed={game.cardsViewed} onView={(id) => act('viewCard', id, m.id)} onDone={() => setStep('challenge')} />
            </div>)}
          {step === 'challenge' && (
            <div className="panel paper dashed">
              <h2 className="heading">{t('mission.challenge')}</h2>
              {!canChallenge ? <p>{t('mission.needNotes')}</p> : st.challenge ? <p>{t('ch.allDone')}</p> :
                <Challenge key={attempt} questions={questions} mode="mission" onFinish={() => { act('passMissionChallenge', m.id); setStep('done'); setAttempt((a) => a + 1); }} />}
              {st.challenge && <div className="row end"><Button variant="secondary" onClick={() => setStep('done')}>{t('btn.next')}</Button></div>}
            </div>)}
          {step === 'done' && (
            <div className="panel paper dashed reward">
              <h2 className="heading">{done ? t('mission.complete') : L(m.title)}</h2>
              {done ? (<>
                <div className="reward-row"><div className="reward-item"><GameImage assetId={D.itemById[m.reward.itemId].assetId} alt="" /></div>
                  <ul><li><Icon name="star" size={16} /> {t('mission.xpEarned', { n: XP.mission })}</li><li>{t('mission.item', { name: L(item.name) })}</li></ul></div>
                <div className="row wrap"><Button onClick={() => nav(`/world/${m.worldId}`)} icon="flag">{t('mission.backWorld')}</Button>{fr && <Button variant="gold" icon="star" onClick={() => nav(`/world/${m.worldId}/final`)}>{t('world.toFinal')}</Button>}</div></>) : (<>
                <p>{t('mission.goFind', { area: L(area.name) })}</p>
                <Button icon="flag" onClick={() => { act('startMission', m.id); nav(`/world/${m.worldId}`); }}>{t('mission.goWorld')}</Button></>)}
            </div>)}
        </section>
        <aside className="mission-side">
          <div className="panel paper dashed"><h2 className="heading sm">{L(m.title)}</h2>
            <p className="muted">{L(m.instructions)}</p><Objectives mission={m} />
            <p className="source">{t('mission.source', { p: `${m.sourceRef.printedPages[0]}–${m.sourceRef.printedPages[1]}`, pdf: `${m.sourceRef.pdfPages[0]}–${m.sourceRef.pdfPages[1]}` })}</p></div>
          <div className="steps">{tab('dialog', npc ? L(npc.name) : '', true)}{tab('notes', t('mission.notes'), canNotes)}{tab('challenge', t('mission.challenge'), canChallenge)}{tab('done', t('mission.reward'), true)}</div>
          <Button variant="back" icon="left" onClick={() => nav(`/world/${m.worldId}`)}>{t('mission.backWorld')}</Button>
        </aside>
      </main>
    </div>
  );
}
