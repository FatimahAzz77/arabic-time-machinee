import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext.jsx';
import D from '../data/index.js';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import Progress from '../components/ui/Progress.jsx';
import TopBar from '../components/navigation/TopBar.jsx';
import Scene, { rectStyle } from '../game/exploration/Scene.jsx';
import GameImage from '../components/ui/GameImage.jsx';
import Ar from '../components/ui/Ar.jsx';
import useScene from '../hooks/useScene.js';
import { TitleBoard } from './Home.jsx';
import { worldStatus, worldProgress } from '../game/engine.js';
import audio from '../audio/AudioManager.js';

export default function HistoricalMap() {
  const { t, L, game, lang } = useGame(); const nav = useNavigate();
  const [sel, setSel] = useState(game.location.worldId);
  useScene('map');
  const baked = !!D.assetById.map_master.labelsBaked; // label & nomor pin sudah ada pada gambar peta
  const w = D.worldById[sel]; const st = worldStatus(game, sel); const pr = worldProgress(game, sel);
  const enter = () => { audio.sfx('page-turn'); nav(`/world/${sel}`); };
  return (
    <div className="page">
      <TopBar />
      <main className="map-page">
        <Scene assetId="map_master" className="map-scene">
          <div className="map-logo"><GameImage assetId="logo_game" alt={t('app.name')} fallback={<TitleBoard />} label={false} /></div>
          {D.worlds.map((x) => {
            const s = worldStatus(game, x.id);
            return (
              <button key={x.id} type="button" className={`marker s-${s} ${sel === x.id ? 'sel' : ''} ${baked ? 'baked' : ''}`} style={{ left: `${x.mapMarker.x}%`, top: `${x.mapMarker.y}%` }}
                onClick={() => { setSel(x.id); audio.sfx('button-click'); }} aria-label={`${t('misc.world', { n: x.order })}: ${L(x.name)} — ${t('status.' + s)}`} aria-pressed={sel === x.id}>
                <span className="marker-num">{x.order}</span>
                {s === 'locked' && <Icon name="lock" size={14} />}{s === 'completed' && <Icon name="check" size={14} />}
                {!baked && <span className="marker-label">{L(x.name)}</span>}
              </button>);
          })}
        </Scene>
        <aside className="world-info paper dashed" aria-live="polite">
          <h1 className="heading sm">{t('map.title')}</h1>
          <h2 className="heading">{t('misc.world', { n: w.order })}: {L(w.name)}</h2>
          <p className="muted"><span lang="en">{w.name.en}</span>{lang !== 'ar' && <> · <Ar>{w.name.ar}</Ar></>}</p>
          <p><span className={`pill st-${st}`}>{t('status.' + st)}</span></p>
          {st === 'locked' ? <p>{t('map.lockedHint')}</p> : (<>
            <p>{t('map.progress', { done: pr.done, total: pr.total })}</p><Progress value={pr.done} max={pr.total} label={t('map.progress', { done: pr.done, total: pr.total })} />
            <p>{t('map.final')}: <b>{pr.final ? t('map.finalDone') : t('map.finalTodo')}</b></p></>)}
          {pr.final && <div className="stamp-mini"><GameImage assetId={w.stampAsset} alt={t('map.stamp')} /></div>}
          <div className="row wrap"><Button disabled={st === 'locked'} onClick={enter} icon="flag">{t('btn.enter')}</Button><Button variant="back" icon="left" onClick={() => nav('/hub')}>{t('nav.hub')}</Button></div>
          <details className="world-list"><summary>{t('map.worldList')}</summary>
            <ul>{D.worlds.map((x) => <li key={x.id}><button type="button" className="link" onClick={() => setSel(x.id)}>{x.order}. {L(x.name)} — {t('status.' + worldStatus(game, x.id))}</button></li>)}</ul></details>
        </aside>
      </main>
    </div>
  );
}
