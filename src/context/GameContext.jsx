import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useCallback, useState } from 'react';
import * as engine from '../game/engine.js';
import { loadSave, writeSave, loadPrefs, writePrefs, clearSave, sanitizeSave } from '../utils/save.js';
import { translate, pick } from '../utils/i18n.js';
import audio from '../audio/AudioManager.js';
import { loadCloudSave, writeCloudSave } from '../utils/cloudSave.js';
import { supabase } from '../utils/supabase.js';

const snapshot = (game) => {
  const { _events, ...data } = game;
  return JSON.stringify(data);
};

const Ctx = createContext(null);
export const useGame = () => useContext(Ctx);

function init({ userId, initialGame }) {
  const prefs = loadPrefs(); const { save, corrupt } = initialGame ? { save: initialGame, corrupt: false } : loadSave(userId);
  return { game: save || engine.newGame(), hasSave: !!(save && save.started && save.player.name), corrupt, lang: prefs.lang, audio: prefs.audio };
}
function reducer(st, a) {
  switch (a.type) {
    case 'NEW': return { ...st, game: { ...engine.newGame(), started: true }, hasSave: false };
    case 'SET_PLAYER': return { ...st, game: { ...st.game, player: { name: a.name, avatarId: a.avatarId }, _events: [] } };
    case 'SET_LANG': return { ...st, lang: a.lang };
    case 'SET_AUDIO': return { ...st, audio: { ...st.audio, ...a.patch } };
    case 'RESET_AUDIO': return { ...st, audio: { ...engine.DEFAULT_AUDIO } };
    case 'LOAD': return { ...st, game: a.game, hasSave: true };
    case 'RESET': return { ...st, game: engine.newGame(), hasSave: false };
    case 'ENGINE': return { ...st, game: engine[a.fn](st.game, ...a.args) };
    default: return st;
  }
}
const SFX = { xp: 'item-discovery', discover: 'item-discovery', item: 'item-discovery', mission_complete: 'mission-complete', achievement: 'mission-complete', levelup: 'mission-complete', world_unlocked: 'world-unlocked', stamp: 'passport-stamp' };

function GameSession({ children, userId, initialGame, cloudExists }) {
  const [st, dispatch] = useReducer(reducer, { userId, initialGame }, init);
  const [toasts, setToasts] = useState([]);
  const tid = useRef(0);
  const { game, lang } = st;

  const lastQueued = useRef(cloudExists ? snapshot(game) : null);
  const queue = useRef(Promise.resolve());
  const mounted = useRef(false);
  const [syncError, setSyncError] = useState('');

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const pushCloud = useCallback((currentGame) => {
    if (!userId) return;

    setSyncError('');

    const task = queue.current
      .catch(() => {})
      .then(() => writeCloudSave(userId, currentGame));

    queue.current = task;

    task.then(
      () => {
        if (mounted.current && queue.current === task) {
          setSyncError('');
        }
      },
      (error) => {
        console.error('Cloud save gagal:', error);
        if (mounted.current && queue.current === task) {
          setSyncError(error.message || 'Gagal menyimpan progres.');
        }
      }
    );
  }, [userId]);

  const flushCloudSave = useCallback(() => queue.current, []);

  useEffect(() => {
    if (!userId) return;

    if (lastQueued.current === null &&
        !(game.started && game.player.name)) return;

    const current = snapshot(game);

    if (current === lastQueued.current) return;

    lastQueued.current = current;
    pushCloud(game);
  }, [game, userId, pushCloud]);


  useEffect(() => { audio.setSettings(st.audio); }, [st.audio]);
  useEffect(() => { writePrefs({ lang: st.lang, audio: st.audio }); document.documentElement.lang = st.lang; document.documentElement.dir = st.lang === 'ar' ? 'rtl' : 'ltr'; }, [st.lang, st.audio]);
  useEffect(() => { if (game.started && game.player.name) writeSave({ ...game, lang: st.lang }, userId); }, [game, st.lang, userId]);
  useEffect(() => {
    const evs = game._events || []; if (!evs.length) return;
    const newT = evs.map((e) => ({ ...e, key: ++tid.current }));
    setToasts((t) => [...t, ...newT].slice(-5));
    const first = evs.find((e) => SFX[e.type]); if (first) audio.sfx(SFX[first.type]);
    const timer = setTimeout(() => setToasts((t) => t.filter((x) => !newT.includes(x))), 3800);
    return () => clearTimeout(timer);
  }, [game._events]);

  const t = useCallback((k, v) => translate(lang, k, v), [lang]);
  const L = useCallback((o) => pick(o, lang), [lang]);
  const act = useCallback((fn, ...args) => dispatch({ type: 'ENGINE', fn, args }), []);
  const value = useMemo(() => ({
    game, lang, audioSettings: st.audio, hasSave: st.hasSave, corrupt: st.corrupt, toasts, t, L, act, dispatch,
    setLang: (l) => dispatch({ type: 'SET_LANG', lang: l }),
    setAudio: (patch) => dispatch({ type: 'SET_AUDIO', patch }),
    resetAudio: () => dispatch({ type: 'RESET_AUDIO' }),
    newGame: () => { clearSave(userId); dispatch({ type: 'NEW' }); },
    setPlayer: (name, avatarId) => dispatch({ type: 'SET_PLAYER', name, avatarId }),
    resetProgress: () => { clearSave(userId); dispatch({ type: 'RESET' }); },
    importGame: (g) => dispatch({ type: 'LOAD', game: g }),
    sanitize: sanitizeSave,
    flushCloudSave,
  }), [game, lang, st.audio, st.hasSave, st.corrupt, toasts, t, L, act, userId, flushCloudSave]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {syncError && (
        <div role="alert" style={{
          position: 'fixed', bottom: 16, right: 16,
          zIndex: 9999, background: '#fff3dc',
          color: '#633b20', padding: 16,
          borderRadius: 12, maxWidth: 340
        }}>
          Progres belum tersimpan online.
          <p>{syncError}</p>
          <button onClick={() => pushCloud(game)}>
            Coba simpan lagi
          </button>
        </div>
      )}
    </Ctx.Provider>
  );
}


export function GameProvider({ children, userId }) {
  const [boot, setBoot] = useState(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;
    setBoot(null);
    setError('');

    async function prepare() {
      try {
        const row = await loadCloudSave(userId);
        if (cancelled) return;

        let initialGame = null;

        if (row) {
          initialGame = sanitizeSave(row.save_data);

          if (!initialGame) {
            throw new Error('Data cloud tidak valid.');
          }

          const local = loadSave(userId).save;

          if (local && snapshot(local) !== snapshot(initialGame)) {
            localStorage.setItem(
              `atm.save.backup.${userId}.${Date.now()}`,
              JSON.stringify(local)
            );
          }

          if (!initialGame.started || !initialGame.player.name) {
            clearSave(userId);
          }
        }

        setBoot({
          initialGame,
          cloudExists: !!row
        });

      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }

    prepare();

    return () => { cancelled = true; };
  }, [userId, retry]);

  if (!userId) {
    return <GameSession>{children}</GameSession>;
  }

  if (error) {
    return (
      <main style={{ padding: 32, textAlign: 'center' }}>
        <h2>Progres belum dapat dimuat</h2>
        <p>{error}</p>
        <button onClick={() => setRetry(x => x + 1)}>
          Coba lagi
        </button>
        <button onClick={async () => {
          const { error } = await supabase.auth.signOut({ scope: 'local' });
          if (error) alert(error.message);
        }}>
          Keluar Akun
        </button>
      </main>
    );
  }

  if (!boot) {
    return (
      <main style={{ padding: 32, textAlign: 'center' }}>
        <h2>Memuat perjalananmu...</h2>
        <p>Mengambil progres dari Supabase.</p>
      </main>
    );
  }

  return (
    <GameSession key={userId} userId={userId} {...boot}>
      {children}
    </GameSession>
  );
}
