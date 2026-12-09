import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext.jsx';
import D, { TOTAL_MISSIONS } from '../data/index.js';
import TopBar from '../components/navigation/TopBar.jsx';
import GameImage from '../components/ui/GameImage.jsx';
import Progress from '../components/ui/Progress.jsx';
import Icon from '../components/ui/Icon.jsx';
import useScene from '../hooks/useScene.js';
import { levelProgress, explorerTitle, completedMissionCount, mainProgress, artifactCount, worldStatus } from '../game/engine.js';

export default function PlayerPassport() {
  const { t, L, game } = useGame(); useScene('passport');
  const p = D.playerById[game.player.avatarId] || D.players[0]; const lp = levelProgress(game.xp); const title = explorerTitle(game.xp);
  const last = D.worldById[game.location.worldId];
  return (
    <div className="page"><TopBar />
      <main className="passport">
        <GameImage assetId="bg_passport" className="page-bg" />
        <section className="pass-left paper dashed">
          <h1 className="heading sm">{t('pass.title')}</h1>
          <div className="pass-photo"><GameImage assetId={p.portraitAsset} alt={p.nickname} /></div>
          <dl className="pass-data">
            <dt>{t('pass.name')}</dt><dd>{game.player.name}</dd><dt>{t('pass.rank')}</dt><dd>{L(title)}</dd>
            <dt>{t('pass.level')}</dt><dd>{lp.level}</dd><dt>{t('pass.xp')}</dt><dd>{game.xp}</dd><dt>{t('pass.score')}</dt><dd>{game.xp}</dd>
          </dl>
          <p className="muted">{t('pass.toNext', { n: lp.need - lp.into })}</p><Progress value={lp.into} max={lp.need} tone="gold" label={t('pass.level')} />
        </section>
        <section className="pass-right paper dashed">
          <h2 className="heading sm">{t('pass.progress')}</h2>
          <Progress value={mainProgress(game)} max={100} label={t('pass.progress')} /><p>{mainProgress(game)}% — {completedMissionCount(game)}/{TOTAL_MISSIONS}</p>
          <ul className="pass-stats">
            <li><Icon name="scroll" size={16} /> {t('pass.missions')}: <b>{completedMissionCount(game)}</b></li>
            <li><Icon name="chest" size={16} /> {t('pass.artifacts')}: <b>{artifactCount(game)}</b></li>
            <li><Icon name="book" size={16} /> {t('pass.knowledge')}: <b>{game.cardsViewed.length}</b></li>
            <li><Icon name="key" size={16} /> {t('pass.worlds')}: <b>{game.unlockedWorlds.length}/7</b></li>
            <li><Icon name="star" size={16} /> {t('pass.finals')}: <b>{Object.values(game.finalPassed).filter(Boolean).length}/7</b></li>
            <li><Icon name="flag" size={16} /> {t('pass.last')}: <b>{L(last.name)}</b></li>
          </ul>
          <h2 className="heading sm">{t('pass.stamps')}</h2>
          <div className="stamps-row">{D.worlds.map((w) => { const f = game.stamps.includes(w.id); return (<div key={w.id} className={`stamp-tile ${f ? 'found' : 'locked'}`} title={`${L(w.name)} — ${t('status.' + worldStatus(game, w.id))}`}>{f ? <GameImage assetId={w.stampAsset} alt={L(w.name)} /> : <span className="stamp-empty"><Icon name="lock" size={16} /> {w.order}</span>}</div>); })}</div>
          <h2 className="heading sm">{t('pass.achievements')}</h2>
          <div className="stamps-row">{D.achievements.map((a) => { const f = game.achievements.includes(a.id); return <div key={a.id} className={`stamp-tile ${f ? 'found' : 'locked'}`} title={L(a.name)}>{f ? <GameImage assetId={a.assetId} alt={L(a.name)} label={false} /> : <span className="stamp-empty"><Icon name="lock" size={16} /></span>}<small>{L(a.name)}</small></div>; })}</div>
        </section>
      </main>
    </div>
  );
}
