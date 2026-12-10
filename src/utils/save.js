import { newGame, SAVE_VERSION, DEFAULT_AUDIO } from '../game/engine.js';
export const SAVE_KEY = 'atm.save.v1';
export const PREFS_KEY = 'atm.prefs.v1';
const CORRUPT_KEY = 'atm.save.corrupt';

const arr = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : null);
/** Validasi + isi default. Mengembalikan null jika data tidak dapat dipakai. */
export function sanitizeSave(raw) {
  try {
    if (!raw || typeof raw !== 'object' || typeof raw.version !== 'number' || raw.version > SAVE_VERSION) return null;
    const base = newGame(); const s = { ...base };
    if (typeof raw.player?.name !== 'string') return null;
    s.player = { name: raw.player.name.slice(0, 20), avatarId: typeof raw.player.avatarId === 'string' ? raw.player.avatarId : null };
    for (const k of ['cardsViewed', 'discoveredObjects', 'items', 'vocab', 'arabicDone', 'stamps', 'timeKeys', 'achievements', 'claimed', 'unlockedWorlds']) {
      const a = arr(raw[k]); if (!a) return null; s[k] = a;
    }
    if (!s.unlockedWorlds.includes('world_01')) s.unlockedWorlds.unshift('world_01');
    if (typeof raw.xp !== 'number' || !Number.isFinite(raw.xp) || raw.xp < 0) return null;
    s.xp = Math.floor(raw.xp);
    if (!raw.missions || typeof raw.missions !== 'object') return null;
    s.missions = {}; for (const [k, v] of Object.entries(raw.missions)) if (v && typeof v === 'object') s.missions[k] = { talk: !!v.talk, cards: !!v.cards, find: !!v.find, challenge: !!v.challenge, completed: !!v.completed };
    s.finalPassed = { ...(raw.finalPassed || {}) }; s.finalBest = { ...(raw.finalBest || {}) };
    s.location = { ...base.location, ...(raw.location || {}) };
    s.completedGame = !!raw.completedGame; s.started = !!raw.started;
    s.createdAt = raw.createdAt || base.createdAt; s.updatedAt = raw.updatedAt || base.updatedAt; s.version = SAVE_VERSION; s._events = [];
    return s;
  } catch { return null; }
}
const strip = (g) => { const { _events, ...rest } = g; return rest; };
export function loadSave(userId) {
  const key = userId ? `${SAVE_KEY}.${userId}` : SAVE_KEY;
  try {
    const txt = localStorage.getItem(key);
    if (!txt) return { save: null, corrupt: false };
    const s = sanitizeSave(JSON.parse(txt));
    if (!s) { localStorage.setItem(`${CORRUPT_KEY}.${userId || 'legacy'}`, txt); localStorage.removeItem(key); return { save: null, corrupt: true }; }
    return { save: s, corrupt: false };
  } catch { return { save: null, corrupt: true }; }
}
export function writeSave(game, userId) { try { localStorage.setItem(userId ? `${SAVE_KEY}.${userId}` : SAVE_KEY, JSON.stringify(strip(game))); return true; } catch { return false; } }
export function clearSave(userId) { try { localStorage.removeItem(userId ? `${SAVE_KEY}.${userId}` : SAVE_KEY); } catch { /* abaikan */ } }
export function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null');
    return { lang: p?.lang === 'ar' ? 'ar' : 'id', audio: { ...DEFAULT_AUDIO, ...(p?.audio || {}) } };
  } catch { return { lang: 'id', audio: { ...DEFAULT_AUDIO } }; }
}
export function writePrefs(p) { try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch { /* abaikan */ } }
export function exportSave(game, prefs) { return JSON.stringify({ app: 'the-arabic-time-machine', version: SAVE_VERSION, exportedAt: new Date().toISOString(), prefs, save: strip(game) }, null, 1); }
export function parseImport(text) {
  try { const o = JSON.parse(text); if (o?.app !== 'the-arabic-time-machine') return null; return sanitizeSave(o.save); } catch { return null; }
}
