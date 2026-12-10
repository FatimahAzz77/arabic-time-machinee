import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { useGame } from '../context/GameContext.jsx';
import D from '../data/index.js';
import GameImage from '../components/ui/GameImage.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import Ar from '../components/ui/Ar.jsx';
import Icon from '../components/ui/Icon.jsx';
import Progress from '../components/ui/Progress.jsx';
import SpeakButton from '../components/ui/SpeakButton.jsx';
import TopBar from '../components/navigation/TopBar.jsx';
import Scene, { Hotspot, rectStyle } from '../game/exploration/Scene.jsx';
import useScene from '../hooks/useScene.js';
import { missionStatus, mState, finalAvailable, worldProgress } from '../game/engine.js';
import audio from '../audio/AudioManager.js';
import { voiceFile } from '../utils/voice.js';

// Sprite samping pada desain asli menghadap KIRI.
const SIDE_FACES_LEFT = true;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const inside = (x, y, r) => x >= r.x - 1 && x <= r.x + r.w + 1 && y >= r.y - 1 && y <= r.y + r.h + 1;

export default function HistoricalWorld() {
  const { worldId } = useParams(); const world = D.worldById[worldId];
  const { t, L, game, act, lang } = useGame(); const nav = useNavigate();
  const unlocked = !!world && game.unlockedWorlds.includes(worldId);
  const areaId = unlocked && D.areaById[game.location.areaId]?.worldId === worldId ? game.location.areaId : world?.startArea;
  const area = D.areaById[areaId];
  const [pos, setPos] = useState(area?.start || { x: 15, y: 80 }); const [dir, setDir] = useState('front'); const [popup, setPopup] = useState(null);
  const timer = useRef(null);
  const areaMissions = area ? D.missions.filter((m) => m.areaId === area.id) : [];
  useScene(worldId, { sacred: areaMissions.some((m) => m.sacred) });
  useEffect(() => { if (area) { setPos(area.start); setDir('front'); setPopup(null); } }, [areaId]); // eslint-disable-line
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (unlocked && game.location.worldId !== worldId) act('setLocation', { worldId, areaId: world.startArea }); }, [worldId]); // eslint-disable-line
  if (!world || !unlocked) return <Navigate to="/map" replace />;

  const player = D.playerById[game.player.avatarId] || D.players[0];
  const npc = D.npcById[area.npc.id];
  const visibleMissionObjs = (area.missionObjects || []).filter((mo) => { const st = mState(game, mo.missionId); return missionStatus(game, D.missionById[mo.missionId]) !== 'locked' && st.talk && !st.find; });
  const blockers = [area.npc, ...area.objects, ...visibleMissionObjs];
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const walk = (x, y, after) => {
    let tx = clamp(x, area.walkable.x1, area.walkable.x2), ty = clamp(y, area.walkable.y1, area.walkable.y2);
    for (const b of blockers) if (inside(tx, ty, b)) ty = clamp(b.y + b.h + 2, area.walkable.y1, area.walkable.y2); // tidak menembus NPC/objek
    setDir(tx < pos.x ? 'left' : 'right'); setPos({ x: tx, y: ty });
    clearTimeout(timer.current); const ms = reduce ? 0 : 600;
    timer.current = setTimeout(() => { setDir('front'); after?.(); }, ms);
  };
  const near = (r, after) => walk(r.x + r.w / 2, r.y + r.h + 2, after);
  const onScene = (e) => { const b = e.currentTarget.getBoundingClientRect(); walk(((e.clientX - b.left) / b.width) * 100, ((e.clientY - b.top) / b.height) * 100); };

  const talk = () => near(area.npc, () => {
    audio.sfx('button-click');
    const m = areaMissions.find((x) => ['available', 'in_progress'].includes(missionStatus(game, x)));
    if (m) { act('startMission', m.id); nav(`/mission/${m.id}`); return; }
    const g = D.dialogueByNpc[npc.id].lines[0];
    setPopup({ type: 'npc', lines: [g, areaMissions.length && areaMissions.every((x) => mState(game, x.id).completed) ? { id: t('world.npcDone'), ar: 'شُكْرًا لَكَ عَلَى مُسَاعَدَتِكَ!' } : { id: t('world.npcNoMission'), ar: 'لَا تُوجَدُ مُهِمَّةٌ هُنَا الآنَ. جَرِّبْ مِنْطَقَةً أُخْرَى!' }] });
  });
  const inspect = (o) => near(o, () => { act('discoverObject', area.id, o.id); setPopup({ type: 'vocab', o }); });
  const collect = (mo) => near(mo, () => { act('collectMissionObject', mo.missionId); setPopup({ type: 'item', item: D.itemById[mo.itemId] }); });
  const travel = (ex) => near(ex, () => { audio.sfx('page-turn'); act('setLocation', { worldId, areaId: ex.to }); });
  const goArea = (id) => { audio.sfx('page-turn'); act('setLocation', { worldId, areaId: id }); };

  const pr = worldProgress(game, worldId); const finalReady = finalAvailable(game, worldId);
  const activeMission = areaMissions.find((m) => ['available', 'in_progress'].includes(missionStatus(game, m)));
  const faceFlip = (dir === 'left') !== SIDE_FACES_LEFT && dir !== 'front';
  const avatarAsset = dir === 'front' ? player.frontAsset : player.sideAsset;
  const ex = (e) => ({ ...e });

  return (
    <div className="page">
      <TopBar />
      <main className="world">
        <section className="stage" aria-label={L(area.name)}>
          <Scene assetId={area.envAsset} className="world-scene">
            <div className="scene-click" onClick={onScene} />
            <Hotspot rect={area.npc} label={t('world.talk', { name: L(npc.name) })} onClick={talk} className="hs-npc"><GameImage assetId={npc.spriteAsset} alt={L(npc.name)} label={false} /><span className="hs-tag">{L(npc.name)}</span></Hotspot>
            {area.objects.map((o) => { const found = game.discoveredObjects.includes(o.id); return (
              <Hotspot key={o.id} rect={o} label={t('world.explore', { name: L(o.name) })} onClick={() => inspect(o)} pulse={!found} className={`hs-obj ${found ? 'found' : ''}`}><GameImage assetId={o.assetId} alt="" label={false} /></Hotspot>); })}
            {visibleMissionObjs.map((mo) => (<Hotspot key={mo.id} rect={mo} label={L(D.itemById[mo.itemId].name)} onClick={() => collect(mo)} className="hs-mission"><GameImage assetId={D.itemById[mo.itemId].assetId} alt="" label={false} /><span className="hs-star"><Icon name="star" size={16} /></span></Hotspot>))}
            {area.exits.map((e) => (<Hotspot key={e.to} rect={e} label={t('world.travel', { name: L(D.areaById[e.to].name) })} onClick={() => travel(e)} className={`hs-exit ${e.side}`}><Icon name={e.side === 'left' ? 'left' : 'right'} size={26} /><span className="hs-tag">{L(D.areaById[e.to].name)}</span></Hotspot>))}
            <div className={`avatar ${dir !== 'front' ? 'walking' : ''}`} style={{ left: `${pos.x}%`, top: `${pos.y}%` }}>
              <GameImage assetId={avatarAsset} alt={player.nickname} label={false} style={faceFlip ? { transform: 'scaleX(-1)' } : undefined} />
              <span className="avatar-tag">{game.player.name}</span>
            </div>
          </Scene>
          <p className="muted tap-hint">{t('world.tapHint')}</p>
        </section>
        <aside className="hud paper dashed">
          <header><h1 className="heading sm">{L(world.name)}</h1><h2 className="heading">{L(area.name)}</h2></header>
          <nav aria-label={t('world.areas')} className="area-tabs">
            {world.areas.map((id) => (<button key={id} type="button" className={`tab ${id === area.id ? 'on' : ''}`} aria-current={id === area.id ? 'page' : undefined} onClick={() => goArea(id)}>{L(D.areaById[id].name)}</button>))}
          </nav>
          <section className="hud-block"><h3 className="heading sm">{t('world.mission')}</h3>
            {activeMission ? (<><p><b>{L(activeMission.title)}</b></p><Button variant="secondary" onClick={() => { act('startMission', activeMission.id); nav(`/mission/${activeMission.id}`); }}>{t('btn.openMission')}</Button>
              {mState(game, activeMission.id).talk === false && <p className="muted">{t('world.hintTalk')}</p>}</>) : <p className="muted">{t('world.noMission')}</p>}
          </section>
          <section className="hud-block"><h3 className="heading sm">{t('world.here')}</h3>
            <ul className="here-list">
              <li><button type="button" className="link" onClick={talk}>{t('world.talk', { name: L(npc.name) })}</button></li>
              {area.objects.map((o) => <li key={o.id}><button type="button" className="link" onClick={() => inspect(o)}>{t('world.explore', { name: L(o.name) })}{game.discoveredObjects.includes(o.id) && <Icon name="check" size={14} />}</button></li>)}
              {visibleMissionObjs.map((mo) => <li key={mo.id}><button type="button" className="link" onClick={() => collect(mo)}>{t('world.explore', { name: L(D.itemById[mo.itemId].name) })}</button></li>)}
              {area.exits.map((e) => <li key={e.to}><button type="button" className="link" onClick={() => travel(e)}>{t('world.travel', { name: L(D.areaById[e.to].name) })}</button></li>)}
            </ul>
          </section>
          <section className="hud-block"><p>{t('map.progress', { done: pr.done, total: pr.total })}</p><Progress value={pr.done} max={pr.total} label={t('map.progress', { done: pr.done, total: pr.total })} />
            {finalReady ? (<><p>{t('world.finalReady')}</p><Button variant="gold" icon="star" onClick={() => nav(`/world/${worldId}/final`)}>{t('world.toFinal')}</Button></>) : <p className="muted">{t('world.missionsLeft')}</p>}
          </section>
          <Button variant="back" icon="left" onClick={() => nav('/map')}>{t('world.back')}</Button>
        </aside>
      </main>
      {popup?.type === 'vocab' && (() => { const v = D.vocabById[popup.o.vocabId].word; return (
        <Modal title={t('world.vocabFound')} onClose={() => setPopup(null)}>
          <div className="vocab-pop"><div className="vocab-img"><GameImage assetId={popup.o.assetId} alt={L(popup.o.name)} /></div>
            <p className="vocab-ar"><Ar className="ar-xl">{v.ar}</Ar></p><p className="vocab-id">{v.id}</p><p className="muted">{L(popup.o.name)}</p>
            <SpeakButton text={v.ar} vocabId={popup.o.vocabId} /><p className="muted small">{t('audio.disclaimer')}</p></div>
          <div className="row end"><Button onClick={() => setPopup(null)}>{t('btn.ok')}</Button></div></Modal>); })()}
      {popup?.type === 'item' && (<Modal title={t('world.itemFound', { name: L(popup.item.name) })} onClose={() => setPopup(null)}><div className="vocab-pop"><div className="vocab-img"><GameImage assetId={popup.item.assetId} alt={L(popup.item.name)} /></div><p>{L(popup.item.desc)}</p></div><div className="row end"><Button onClick={() => setPopup(null)}>{t('btn.ok')}</Button></div></Modal>)}
      {popup?.type === 'npc' && (<Modal title={L(npc.name)} onClose={() => setPopup(null)}><div className="row"><div className="npc-mini"><GameImage assetId={npc.portraitAsset} alt="" label={false} /></div><div>{popup.lines.map((l, i) => <p key={i}>{lang === 'ar' ? <Ar>{l.ar}</Ar> : l.id}</p>)}<SpeakButton text={L(popup.lines[0])} lang={lang} file={voiceFile(lang, `npc_${npc.id}_greeting`)} /></div></div><div className="row end"><Button onClick={() => setPopup(null)}>{t('btn.ok')}</Button></div></Modal>)}
    </div>
  );
}
