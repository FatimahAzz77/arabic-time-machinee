import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext.jsx';
import D from '../data/index.js';
import GameImage from '../components/ui/GameImage.jsx';
import Button from '../components/ui/Button.jsx';
import LangSwitch from '../components/navigation/LangSwitch.jsx';
import Icon from '../components/ui/Icon.jsx';
import useScene from '../hooks/useScene.js';
import audio from '../audio/AudioManager.js';

export default function PlayerSetup() {
  const { t, game, setPlayer } = useGame(); const nav = useNavigate();
  const [name, setName] = useState(game.player.name); const [av, setAv] = useState(game.player.avatarId); const [err, setErr] = useState(false);
  useScene('setup');
  const ok = name.trim().length > 0 && !!av;
  const go = (e) => { e?.preventDefault(); if (!ok) { setErr(true); return; } audio.sfx('page-turn'); setPlayer(name.trim(), av); nav('/hub'); };
  const sel = D.playerById[av];
  return (
    <main className="setup page-desk">
      <GameImage assetId="bg_setup" className="page-bg" eager />
      <div className="setup-tools"><LangSwitch /></div>
      <form className="setup-card paper dashed" onSubmit={go} noValidate>
        <h1 className="heading">{t('setup.title')}</h1>
        <div className="setup-grid">
          <div className="preview paper">
            {sel ? <GameImage assetId={sel.portraitAsset} alt={sel.nickname} /> : <div className="preview-empty">?</div>}
            {sel && <p className="preview-name"><b>{sel.nickname}</b><br /><small className="tag">{t('setup.fictional')}</small></p>}
          </div>
          <div className="setup-form">
            <label className="field"><span>{t('setup.name')}</span><input value={name} maxLength={16} placeholder={t('setup.namePh')} onChange={(e) => setName(e.target.value)} autoComplete="off" aria-describedby="nm-hint" /></label>
            <p id="nm-hint" className="muted">{t('setup.hint')}</p>
            <h2 className="heading sm">{t('setup.pick')}</h2>
            <div className="avatar-grid" role="radiogroup" aria-label={t('setup.pick')}>
              {D.players.map((p) => (
                <button key={p.id} type="button" role="radio" aria-checked={av === p.id} className={`avatar-card ${av === p.id ? 'selected' : ''}`} onClick={() => { setAv(p.id); audio.sfx('button-click'); }}>
                  <GameImage assetId={p.portraitAsset} alt="" label={false} /><span className="avatar-name">{p.nickname}</span>
                  {av === p.id && <span className="sel-mark"><Icon name="check" size={16} title={t('setup.selected')} /></span>}
                </button>))}
            </div>
            {err && !ok && <p className="error" role="alert">{t('setup.need')}</p>}
          </div>
        </div>
        <div className="row between"><Button variant="back" icon="left" onClick={() => nav('/')}>{t('nav.back')}</Button><Button type="submit" variant="primary" aria-disabled={!ok} className={!ok ? 'is-soft-disabled' : ''}>{t('btn.continueSetup')}</Button></div>
      </form>
    </main>
  );
}
