import { useState } from 'react';
import { useGame } from '../../context/GameContext.jsx';
import audio from '../../audio/AudioManager.js';
import Icon from './Icon.jsx';
export default function SpeakButton({ text, vocabId, slowToo = true }) {
  const { t } = useGame(); const [msg, setMsg] = useState('');
  const go = async (slow) => { audio.unlock(); const r = await audio.speak(text, { vocabId, slow }); setMsg(r.ok ? '' : t('audio.noVoice')); };
  return (
    <span className="speak">
      <button type="button" className="icon-btn small" onClick={() => go(false)} aria-label={t('audio.play')} title={t('audio.play')}><Icon name="sound" size={18} /></button>
      {slowToo && <button type="button" className="icon-btn small" onClick={() => go(true)} aria-label={t('audio.slow')} title={t('audio.slow')}><Icon name="slow" size={18} /></button>}
      {msg && <span className="speak-msg" role="status">{msg}</span>}
    </span>
  );
}
