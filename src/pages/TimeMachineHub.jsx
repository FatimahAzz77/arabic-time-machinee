import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext.jsx';
import D from '../data/index.js';
import GameImage from '../components/ui/GameImage.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import Progress from '../components/ui/Progress.jsx';
import TopBar from '../components/navigation/TopBar.jsx';
import useScene from '../hooks/useScene.js';
import { currentMission, pendingFinalWorld, levelProgress, hasSeen, mState } from '../game/engine.js';

export default function TimeMachineHub() {
  const { t, L, game, act } = useGame(); const nav = useNavigate();
  useScene('hub');
  const cm = currentMission(game); const fw = pendingFinalWorld(game); const lp = levelProgress(game.xp);
  const cont = () => { if (fw && !cm) { nav(`/world/${fw.id}/final`); return; } if (cm) { act('startMission', cm.id); nav(`/world/${cm.worldId}`); } else nav('/map'); };
  return (
    <div className="page">
      <TopBar />
      <main className="hub">
        <GameImage assetId="bg_hub" className="page-bg" eager />
        <section className="hub-panel paper dashed">
          <h1 className="heading">{t('hub.welcome', { name: game.player.name })}</h1>
          <div className="hub-level"><span>{t('hub.level', { n: lp.level })}</span><Progress value={lp.into} max={lp.need} label={t('hub.level', { n: lp.level })} /><small>{lp.into}/{lp.need} XP</small></div>
          <div className="hub-current paper">
            <h2 className="heading sm">{t('hub.currentMission')}</h2>
            {cm ? (<><p><b>{L(cm.title)}</b></p><p className="muted">{L(D.worldById[cm.worldId].name)} · {L(D.areaById[cm.areaId].name)}</p></>) : fw ? <p>{t('hub.finalReady')}</p> : <p>{t('hub.allDone')}</p>}
          </div>
          <div className="hub-actions">
            <Button icon="flag" onClick={cont}>{t('hub.continueAdv')}</Button>
            <Button variant="gold" icon="map" onClick={() => nav('/map')}>{t('hub.openMap')}</Button>
            <Button variant="secondary" icon="book" onClick={() => nav('/journal')}>{t('nav.journal')}</Button>
            <Button variant="secondary" icon="user" onClick={() => nav('/passport')}>{t('nav.passport')}</Button>
          </div>
        </section>
      </main>
      {!hasSeen(game, 'intro') && (
        <Modal title={t('story.title')} wide>
          <p>{t('story.1')}</p><p>{t('story.2')}</p><p>{t('story.3')}</p><p className="muted">{t('story.note')}</p>
          <div className="row end"><Button onClick={() => act('markSeen', 'intro')}>{t('story.start')}</Button></div>
        </Modal>)}
    </div>
  );
}
