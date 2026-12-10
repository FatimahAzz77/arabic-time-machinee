import { supabase } from '../utils/supabase.js';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext.jsx';
import GameImage from '../components/ui/GameImage.jsx';
import Button from '../components/ui/Button.jsx';
import Ar from '../components/ui/Ar.jsx';
import Icon from '../components/ui/Icon.jsx';
import Modal from '../components/ui/Modal.jsx';
import LangSwitch from '../components/navigation/LangSwitch.jsx';
import SettingsModal from '../components/ui/SettingsModal.jsx';
import HowToModal from '../components/ui/HowToModal.jsx';
import { IconButton } from '../components/ui/Button.jsx';
import useScene from '../hooks/useScene.js';
import audio from '../audio/AudioManager.js';

export function TitleBoard() {
  const { t } = useGame();
  return (
    <div className="title-board paper">
      <h1 className="title"><span className="the">THE</span><span className="main">Arabic</span><span className="main">Time Machine</span></h1>
      <Ar className="subtitle-ar" as="p">رِحْلَةٌ عَبْرَ الزَّمَنِ</Ar>
      <p className="tagline">{t('app.tagline')}</p>
    </div>
  );
}
export default function Home() {
  const { t, hasSave, corrupt, newGame, flushCloudSave } = useGame(); const nav = useNavigate();
  const [confirm, setConfirm] = useState(false); const [help, setHelp] = useState(false); const [set, setSet] = useState(false);
  useScene('home');
  const [soundOn, setSoundOn] = useState(audio.unlocked);
  useEffect(() => audio.subscribe(() => setSoundOn(audio.unlocked)), []);
  const begin = () => { audio.unlock(); audio.sfx('button-click'); if (hasSave) setConfirm(true); else { newGame(); nav('/setup'); } };
  const cont = () => { audio.unlock(); audio.sfx('page-turn'); nav('/hub'); };
  return (
    <main className="home">
      <GameImage assetId="bg_home" className="page-bg" fit="cover" eager />
      <div className="home-tools"><LangSwitch /><IconButton icon="sound" label={t('btn.enableSound')} onClick={() => audio.unlock()} /><IconButton icon="help" label={t('btn.howto')} onClick={() => setHelp(true)} /><IconButton icon="gear" label={t('nav.settings')} onClick={() => setSet(true)} /></div>
      <section className="home-left">
        <GameImage assetId="logo_game" alt={t('app.name')} className="logo-img" fallback={<TitleBoard />} label={false} />
        <div className="home-buttons">
          <Button variant="secondary" onClick={async () => {
            if (!window.confirm('Yakin ingin keluar dari akun?')) return;
            try {
              await flushCloudSave();
            } catch {
              alert('Progres belum tersimpan. Coba simpan lagi sebelum keluar.');
              return;
            }
            const { error } = await supabase.auth.signOut({ scope: 'local' });
            if (error) alert(error.message);
          }}>
            Keluar Akun
          </Button>

          <Button icon="play" onClick={begin}>{t('btn.start')}</Button>
          <Button variant="gold" icon="book" disabled={!hasSave} onClick={cont} aria-describedby="nosave">{t('btn.continue')}</Button>
          <button type="button" className={`sound-hint ${soundOn ? 'is-off' : ''}`} tabIndex={soundOn ? -1 : 0} aria-hidden={soundOn} onClick={() => audio.unlock()}><Icon name="sound" size={18} /> {t('home.soundHint')}</button>
          {!hasSave && <p id="nosave" className="note-paper">{corrupt ? t('home.corrupt') : t('home.noSave')}</p>}
        </div>
      </section>
      {confirm && (
        <Modal title={t('home.confirmTitle')} onClose={() => setConfirm(false)}>
          <p>{t('home.confirmText')}</p>
          <div className="row end"><Button variant="secondary" onClick={() => setConfirm(false)}>{t('btn.cancel')}</Button><Button variant="danger" onClick={() => { newGame(); nav('/setup'); }}>{t('btn.confirm')}</Button></div>
        </Modal>)}
      {help && <HowToModal onClose={() => setHelp(false)} />}
      {set && <SettingsModal onClose={() => setSet(false)} />}
    </main>
  );
}
