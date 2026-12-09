import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useGame } from './context/GameContext.jsx';
import Toasts from './components/ui/Toasts.jsx';
import Home from './pages/Home.jsx';
import PlayerSetup from './pages/PlayerSetup.jsx';
import TimeMachineHub from './pages/TimeMachineHub.jsx';
import HistoricalMap from './pages/HistoricalMap.jsx';
import HistoricalWorld from './pages/HistoricalWorld.jsx';
import MissionInterface from './pages/MissionInterface.jsx';
import FinalChallenge from './pages/FinalChallenge.jsx';
import CollectionJournal from './pages/CollectionJournal.jsx';
import PlayerPassport from './pages/PlayerPassport.jsx';
import GameCompletion from './pages/GameCompletion.jsx';
import audio from './audio/AudioManager.js';

function Guard({ children }) {
  const { game } = useGame();
  return game.started && game.player.name && game.player.avatarId ? children : <Navigate to="/" replace />;
}
export default function App() {
  const loc = useLocation(); const { t } = useGame();
  useEffect(() => { // browser membatasi autoplay: musik baru mulai setelah interaksi pertama pemain
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock, { once: true }); window.addEventListener('keydown', unlock, { once: true });
    return () => { window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); };
  }, []);
  useEffect(() => { document.title = t('app.name'); }, [t]);
  return (
    <>
      <div className="page-turn" key={loc.pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/setup" element={<PlayerSetup />} />
          <Route path="/hub" element={<Guard><TimeMachineHub /></Guard>} />
          <Route path="/map" element={<Guard><HistoricalMap /></Guard>} />
          <Route path="/world/:worldId" element={<Guard><HistoricalWorld /></Guard>} />
          <Route path="/world/:worldId/final" element={<Guard><FinalChallenge /></Guard>} />
          <Route path="/mission/:missionId" element={<Guard><MissionInterface /></Guard>} />
          <Route path="/journal" element={<Guard><CollectionJournal /></Guard>} />
          <Route path="/passport" element={<Guard><PlayerPassport /></Guard>} />
          <Route path="/completion" element={<Guard><GameCompletion /></Guard>} />
          <Route path="*" element={<main className="center"><p className="paper pad">{t('misc.notFound')}</p></main>} />
        </Routes>
      </div>
      <Toasts />
    </>
  );
}
