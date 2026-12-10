import { useState } from 'react';
import { useGame } from '../../context/GameContext.jsx';
import audio from '../../audio/AudioManager.js';
import Icon from './Icon.jsx';
/** text: teks yang dibaca; lang: 'ar' | 'id'; file: rekaman (opsional); vocabId: memakai arabic-voice/<id>[-slow].mp3 */
export default function SpeakButton({ text, vocabId, file, lang = 'ar', slowToo = true }) {
  const { t } = useGame(); const [msg, setMsg] = useState('');
  const go = async (slow) => { audio.unlock(); const r = await audio.speak(text, { vocabId, file, lang, slow }); setMsg(r.ok ? '' : t(lang === 'ar' ? 'audio.noVoice' : 'audio.noVoiceId')); };
  return (
    <span className="speak">
      <button type="button" className="icon-btn small" onClick={() => go(false)} aria-label={t('audio.play')} title={t('audio.play')}><Icon name="sound" size={18} /></button>
      {slowToo && <button type="button" className="icon-btn small" onClick={() => go(true)} aria-label={t('audio.slow')} title={t('audio.slow')}><Icon name="slow" size={18} /></button>}
      {msg && <span className="speak-msg" role="status">{msg}</span>}
    </span>
  );
}
