import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGame } from '../../context/GameContext.jsx';
import { IconButton } from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import LangSwitch from './LangSwitch.jsx';
import SettingsModal from '../ui/SettingsModal.jsx';
import { level, completedMissionCount } from '../../game/engine.js';
import { TOTAL_MISSIONS } from '../../data/index.js';
import audio from '../../audio/AudioManager.js';

export default function TopBar() {
  const { t, game, audioSettings, setAudio } = useGame(); const nav = useNavigate(); const loc = useLocation(); const [open, setOpen] = useState(false);
  const go = (p) => { audio.unlock(); audio.sfx('page-turn'); nav(p); };
  const at = (p) => loc.pathname.startsWith(p);
  return (
    <header className="topbar paper">
      <button type="button" className="brand" onClick={() => go('/hub')} aria-label={t('nav.hub')}><Icon name="key" size={20} /><span className="brand-name">{t('app.name')}</span></button>
      <div className="stats" aria-label="status">
        <span className="chip"><Icon name="star" size={16} />{game.xp} XP</span>
        <span className="chip">{t('hub.level', { n: level(game.xp) })}</span>
        <span className="chip"><Icon name="scroll" size={16} />{completedMissionCount(game)}/{TOTAL_MISSIONS}</span>
      </div>
      <nav className="nav-icons" aria-label="menu">
        <IconButton icon="home" label={t('nav.hub')} active={at('/hub')} onClick={() => go('/hub')} />
        <IconButton icon="map" label={t('nav.map')} active={at('/map')} onClick={() => go('/map')} />
        <IconButton icon="user" label={t('nav.passport')} active={at('/passport')} onClick={() => go('/passport')} />
        <IconButton icon="book" label={t('nav.journal')} active={at('/journal')} onClick={() => go('/journal')} />
        <IconButton icon={audioSettings.muted ? 'mute' : 'sound'} label={audioSettings.muted ? t('nav.unmute') : t('nav.mute')} onClick={() => { audio.unlock(); setAudio({ muted: !audioSettings.muted }); }} />
        <IconButton icon="gear" label={t('nav.settings')} onClick={() => setOpen(true)} />
      </nav>
      <LangSwitch />
      {open && <SettingsModal onClose={() => setOpen(false)} />}
    </header>
  );
}
