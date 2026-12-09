import { useNavigate, Navigate } from 'react-router-dom';
import { useGame } from '../context/GameContext.jsx';
import D, { TOTAL_MISSIONS } from '../data/index.js';
import Button from '../components/ui/Button.jsx';
import GameImage from '../components/ui/GameImage.jsx';
import useScene from '../hooks/useScene.js';
import { artifactCount, completedMissionCount } from '../game/engine.js';

export default function GameCompletion() {
  const { t, L, game } = useGame(); const nav = useNavigate(); useScene('completion');
  if (!game.completedGame) return <Navigate to="/hub" replace />;
  const p = D.playerById[game.player.avatarId] || D.players[0];
  return (
    <main className="completion page-desk">
      <div className="panel paper dashed center-text">
        <h1 className="heading">{t('done.title')}</h1>
        <div className="done-avatar"><GameImage assetId={p.portraitAsset} alt={p.nickname} /></div>
        <p>{t('done.text')}</p>
        <div className="reward-row"><div className="reward-item"><GameImage assetId="badge_time_master" alt={t('done.badge')} /></div>
          <ul><li>{t('done.badge')}</li><li>{t('pass.xp')}: <b>{game.xp}</b></li><li>{t('pass.missions')}: <b>{completedMissionCount(game)}/{TOTAL_MISSIONS}</b></li><li>{t('pass.artifacts')}: <b>{artifactCount(game)}</b></li></ul></div>
        <div className="stamps-row">{D.worlds.map((w) => <div key={w.id} className="stamp-tile found"><GameImage assetId={w.stampAsset} alt={L(w.name)} /></div>)}</div>
        <div className="row wrap center"><Button onClick={() => nav('/hub')}>{t('done.hub')}</Button><Button variant="gold" onClick={() => nav('/map')}>{t('done.explore')}</Button></div>
      </div>
    </main>
  );
}
