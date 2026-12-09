import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useCallback, useState } from 'react';
import * as engine from '../game/engine.js';
import { loadSave, writeSave, loadPrefs, writePrefs, clearSave, sanitizeSave } from '../utils/save.js';
import { translate, pick } from '../utils/i18n.js';
import audio from '../audio/AudioManager.js';

const Ctx = createContext(null);
export const useGame = () => useContext(Ctx);

function init() {
  const prefs = loadPrefs(); const { save, corrupt } = loadSave();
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

export function GameProvider({ children }) {
  const [st, dispatch] = useReducer(reducer, null, init);
  const [toasts, setToasts] = useState([]);
  const tid = useRef(0);
  const { game, lang } = st;

  useEffect(() => { audio.setSettings(st.audio); }, [st.audio]);
  useEffect(() => { writePrefs({ lang: st.lang, audio: st.audio }); document.documentElement.lang = st.lang; document.documentElement.dir = st.lang === 'ar' ? 'rtl' : 'ltr'; }, [st.lang, st.audio]);
  useEffect(() => { if (game.started && game.player.name) writeSave({ ...game, lang: st.lang }); }, [game, st.lang]);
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
    newGame: () => { clearSave(); dispatch({ type: 'NEW' }); },
    setPlayer: (name, avatarId) => dispatch({ type: 'SET_PLAYER', name, avatarId }),
    resetProgress: () => { clearSave(); dispatch({ type: 'RESET' }); },
    importGame: (g) => dispatch({ type: 'LOAD', game: g }),
    sanitize: sanitizeSave,
  }), [game, lang, st.audio, st.hasSave, st.corrupt, toasts, t, L, act]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
