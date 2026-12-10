import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../context/GameContext.jsx';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import LangSwitch from '../navigation/LangSwitch.jsx';
import audio from '../../audio/AudioManager.js';
import D from '../../data/index.js';
import { missingAssets } from './GameImage.jsx';
import { exportSave, parseImport } from '../../utils/save.js';
import { useNavigate } from 'react-router-dom';

function Slider({ id, label, value, onChange }) {
  return (<label className="slider" htmlFor={id}><span>{label}</span><input id={id} type="range" min="0" max="100" value={Math.round(value * 100)} onChange={(e) => onChange(Number(e.target.value) / 100)} /><output>{Math.round(value * 100)}%</output></label>);
}
export default function SettingsModal({ onClose }) {
  const { t, audioSettings: a, setAudio, resetAudio, game, lang, hasSave, importGame, resetProgress } = useGame();
  const nav = useNavigate(); const [, force] = useState(0); const [msg, setMsg] = useState(''); const [confirmReset, setConfirmReset] = useState(false); const file = useRef(null);
  useEffect(() => audio.subscribe(() => force((n) => n + 1)), []);
  const doExport = () => { const blob = new Blob([exportSave(game, { lang, audio: a })], { type: 'application/json' }); const url = URL.createObjectURL(blob); const el = document.createElement('a'); el.href = url; el.download = 'the-arabic-time-machine-save.json'; el.click(); URL.revokeObjectURL(url); };
  const doImport = async (e) => { const f = e.target.files?.[0]; if (!f) return; const g = parseImport(await f.text()); if (!g) setMsg(t('set.importFail')); else { importGame(g); setMsg(t('set.importOk')); } e.target.value = ''; };
  const st = (id) => audio.availability[id] === 'available' ? t('set.available') : audio.availability[id] === 'missing' ? t('set.missing') : t('set.unchecked');
  if (confirmReset) return (
    <Modal title={t('set.resetTitle')} onClose={() => setConfirmReset(false)}>
      <p>{t('set.resetText')}</p>
      <div className="row end"><Button variant="secondary" onClick={() => setConfirmReset(false)}>{t('btn.cancel')}</Button><Button variant="danger" onClick={() => { resetProgress(); onClose(); nav('/'); }}>{t('btn.confirm')}</Button></div>
    </Modal>);
  return (
    <Modal title={t('set.title')} onClose={onClose} wide>
      <section><h3 className="heading sm">{t('set.language')}</h3><LangSwitch /></section>
      <section className="sound-grid">
        <Slider id="v-master" label={t('set.master')} value={a.master} onChange={(v) => setAudio({ master: v })} />
        <Slider id="v-music" label={t('set.music')} value={a.music} onChange={(v) => setAudio({ music: v })} />
        <Slider id="v-amb" label={t('set.ambience')} value={a.ambience} onChange={(v) => setAudio({ ambience: v })} />
        <Slider id="v-sfx" label={t('set.sfx')} value={a.sfx} onChange={(v) => setAudio({ sfx: v })} />
        <Slider id="v-voice" label={t('set.voice')} value={a.voice} onChange={(v) => setAudio({ voice: v })} />
        <label className="check"><input type="checkbox" checked={a.autoVoice} onChange={(e) => setAudio({ autoVoice: e.target.checked })} />{t('set.autoVoice')}</label>
        <label className="check"><input type="checkbox" checked={a.musicOn} onChange={(e) => setAudio({ musicOn: e.target.checked })} />{t('set.musicOn')}</label>
        <label className="check"><input type="checkbox" checked={a.sfxOn} onChange={(e) => setAudio({ sfxOn: e.target.checked })} />{t('set.sfxOn')}</label>
        <label className="check"><input type="checkbox" checked={a.muted} onChange={(e) => setAudio({ muted: e.target.checked })} />{t('set.muteAll')}</label>
        <Button variant="secondary" onClick={resetAudio}>{t('set.restore')}</Button>
      </section>
      <section>
        <h3 className="heading sm">{t('set.audioFiles')}</h3>
        <Button variant="secondary" onClick={() => audio.probeAll()}>{t('set.checkFiles')}</Button>
        <ul className="audio-status">{D.audioManifest.tracks.map((x) => (<li key={x.id}><code>{x.id}</code><span className={`pill ${audio.availability[x.id] || 'unchecked'}`}>{st(x.id)}</span></li>))}</ul>
        <p className="muted">{t('set.assets', { n: missingAssets.size })}</p>
      </section>
      <section>
        <p className="muted">{t('set.saveInfo')}</p>
        <div className="row wrap">
          <Button variant="secondary" disabled={!game.started} onClick={doExport}>{t('set.export')}</Button>
          <Button variant="secondary" onClick={() => file.current?.click()}>{t('set.import')}</Button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={doImport} />
          <Button variant="danger" disabled={!hasSave && !game.started} onClick={() => setConfirmReset(true)}>{t('set.reset')}</Button>
        </div>
        {msg && <p role="status" className="muted">{msg}</p>}
      </section>
    </Modal>
  );
}
