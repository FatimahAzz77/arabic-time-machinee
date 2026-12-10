// Mesin game murni (tanpa React): semua aturan XP, misi, reward, progres dunia.
import D, { TOTAL_MISSIONS } from '../data/index.js';

export const SAVE_VERSION = 1;
export const XP = D.xpConfig.xp;
export const XP_PER_LEVEL = D.xpConfig.xpPerLevel;
export const FINAL_PASS = D.xpConfig.finalPassRatio;
export const DEFAULT_AUDIO = { master: 1, music: 0.35, ambience: 0.5, sfx: 0.65, voice: 0.85, autoVoice: true, musicOn: true, sfxOn: true, muted: false };
export const OBJECTIVES = ['talk', 'cards', 'find', 'challenge'];

export function newGame() {
  const now = new Date().toISOString();
  return {
    version: SAVE_VERSION, started: false, player: { name: '', avatarId: null },
    location: { worldId: 'world_01', areaId: D.worldById.world_01.startArea, missionId: null },
    missions: {}, cardsViewed: [], discoveredObjects: [], items: [], vocab: [], arabicDone: [],
    finalPassed: {}, finalBest: {}, unlockedWorlds: ['world_01'], stamps: [], timeKeys: [],
    achievements: [], claimed: [], xp: 0, completedGame: false, createdAt: now, updatedAt: now, _events: [],
  };
}

export const level = (xp) => 1 + Math.floor(xp / XP_PER_LEVEL);
export const levelProgress = (xp) => ({ level: level(xp), into: xp % XP_PER_LEVEL, need: XP_PER_LEVEL, ratio: (xp % XP_PER_LEVEL) / XP_PER_LEVEL });
export const explorerTitle = (xp) => {
  const lv = level(xp); let t = D.xpConfig.explorerTitles[0];
  for (const x of D.xpConfig.explorerTitles) if (lv >= x.minLevel) t = x; return t;
};

const clone = (s) => ({ ...s, missions: { ...s.missions }, cardsViewed: [...s.cardsViewed], discoveredObjects: [...s.discoveredObjects], items: [...s.items], vocab: [...s.vocab], arabicDone: [...s.arabicDone], finalPassed: { ...s.finalPassed }, finalBest: { ...s.finalBest }, unlockedWorlds: [...s.unlockedWorlds], stamps: [...s.stamps], timeKeys: [...s.timeKeys], achievements: [...s.achievements], claimed: [...s.claimed], _events: [] });
const ev = (s, e) => s._events.push(e);
const touch = (s) => { s.updatedAt = new Date().toISOString(); return s; };

// XP hanya sekali per Activity ID
export function award(s, activityId, xp, label) {
  if (s.claimed.includes(activityId)) return false;
  s.claimed.push(activityId); s.xp += xp;
  const before = level(s.xp - xp), after = level(s.xp);
  ev(s, { type: 'xp', amount: xp, label, activityId });
  if (after > before) ev(s, { type: 'levelup', level: after });
  return true;
}
const addUnique = (arr, v) => { if (!arr.includes(v)) { arr.push(v); return true; } return false; };

export const missionsOfWorld = (wid) => D.missions.filter((m) => m.worldId === wid);
export const mState = (s, id) => s.missions[id] || { talk: false, cards: false, find: false, challenge: false, completed: false };

export function missionStatus(s, mission) {
  const st = mState(s, mission.id);
  if (st.completed) return 'completed';
  if (!s.unlockedWorlds.includes(mission.worldId)) return 'locked';
  if (!mission.prerequisites.every((p) => mState(s, p).completed)) return 'locked';
  return OBJECTIVES.some((o) => st[o]) ? 'in_progress' : 'available';
}
export const completedMissionCount = (s) => D.missions.filter((m) => mState(s, m.id).completed).length;
export const mainProgress = (s) => Math.round((completedMissionCount(s) / TOTAL_MISSIONS) * 100);
export const worldMissionsDone = (s, wid) => missionsOfWorld(wid).every((m) => mState(s, m.id).completed);
export const finalAvailable = (s, wid) => s.unlockedWorlds.includes(wid) && worldMissionsDone(s, wid);
export function worldStatus(s, wid) {
  if (!s.unlockedWorlds.includes(wid)) return 'locked';
  if (s.finalPassed[wid] && worldMissionsDone(s, wid)) return 'completed';
  const any = missionsOfWorld(wid).some((m) => OBJECTIVES.some((o) => mState(s, m.id)[o]) || mState(s, m.id).completed);
  return any ? 'in_progress' : 'available';
}
export const worldProgress = (s, wid) => {
  const ms = missionsOfWorld(wid); return { done: ms.filter((m) => mState(s, m.id).completed).length, total: ms.length, final: !!s.finalPassed[wid] };
};
export const artifactCount = (s) => s.items.length + s.discoveredObjects.length;

function setObjective(s, missionId, key) {
  const cur = mState(s, missionId);
  s.missions[missionId] = { ...cur, [key]: true };
}
function tryComplete(s, missionId) {
  const m = D.missionById[missionId]; const st = mState(s, missionId);
  if (st.completed || !OBJECTIVES.every((o) => st[o])) return;
  s.missions[missionId] = { ...st, completed: true };
  if (award(s, `mission:${missionId}`, XP.mission, 'mission')) { addUnique(s.items, m.reward.itemId); ev(s, { type: 'mission_complete', missionId }); }
}

export function startMission(s0, missionId) {
  const s = clone(s0); const m = D.missionById[missionId];
  if (missionStatus(s, m) === 'locked') return s0;
  s.location = { ...s.location, missionId, worldId: m.worldId, areaId: m.areaId };
  return touch(s);
}
export function talkNpc(s0, missionId) {
  const m = D.missionById[missionId];
  if (missionStatus(s0, m) === 'locked') return s0;
  const s = clone(s0); setObjective(s, missionId, 'talk');
  award(s, `talk:${missionId}`, XP.npcTalk, 'npc'); tryComplete(s, missionId);
  return evalAchievements(touch(s));
}
export function viewCard(s0, cardId, missionId) {
  const m = D.missionById[missionId];
  if (missionStatus(s0, m) === 'locked') return s0;
  const s = clone(s0);
  if (addUnique(s.cardsViewed, cardId)) award(s, `card:${cardId}`, XP.card, 'card');
  const ch = D.chapterById[m.chapterId];
  if (ch.cards.every((c) => s.cardsViewed.includes(c.id))) setObjective(s, missionId, 'cards');
  tryComplete(s, missionId);
  return evalAchievements(touch(s));
}
export function collectMissionObject(s0, missionId) {
  const m = D.missionById[missionId]; const st = mState(s0, missionId);
  if (missionStatus(s0, m) === 'locked' || !st.talk) return s0; // wajib bicara dengan NPC dulu
  const s = clone(s0); const o = m.objects[0];
  setObjective(s, missionId, 'find'); addUnique(s.items, o.itemId);
  if (award(s, `find:${missionId}`, XP.object, 'object')) ev(s, { type: 'item', itemId: o.itemId });
  tryComplete(s, missionId);
  return evalAchievements(touch(s));
}
export function discoverObject(s0, areaId, objectId) {
  const a = D.areaById[areaId]; const o = a.objects.find((x) => x.id === objectId);
  if (!o) return s0;
  const s = clone(s0);
  addUnique(s.discoveredObjects, objectId); addUnique(s.vocab, o.vocabId);
  if (award(s, `obj:${objectId}`, XP.object, 'object')) ev(s, { type: 'discover', objectId });
  return evalAchievements(touch(s));
}
export function passMissionChallenge(s0, missionId) {
  const m = D.missionById[missionId]; const st = mState(s0, missionId);
  if (missionStatus(s0, m) === 'locked' || !st.cards) return s0; // wajib membaca catatan dulu
  const s = clone(s0);
  setObjective(s, missionId, 'challenge');
  D.challengeById[m.challengeId].vocabIds.forEach((v) => addUnique(s.vocab, v));
  addUnique(s.arabicDone, m.challengeId);
  award(s, `arabic:${missionId}`, XP.arabicChallenge, 'arabic');
  tryComplete(s, missionId);
  return evalAchievements(touch(s));
}
export function passFinal(s0, worldId, correct, total) {
  if (!finalAvailable(s0, worldId)) return s0;
  const s = clone(s0); const ratio = total ? correct / total : 0;
  s.finalBest[worldId] = Math.max(s.finalBest[worldId] || 0, Math.round(ratio * 100));
  if (ratio < FINAL_PASS) return touch(s);
  if (!s.finalPassed[worldId]) {
    s.finalPassed[worldId] = true;
    award(s, `final:${worldId}`, XP.finalChallenge, 'final');
    addUnique(s.stamps, worldId);
    const w = D.worldById[worldId];
    if (w.portal.nextWorld) { addUnique(s.timeKeys, `key_${w.portal.nextWorld}`); if (addUnique(s.unlockedWorlds, w.portal.nextWorld)) ev(s, { type: 'world_unlocked', worldId: w.portal.nextWorld }); }
    ev(s, { type: 'stamp', worldId });
    if (D.worlds.every((x) => s.finalPassed[x.id]) && completedMissionCount(s) === TOTAL_MISSIONS) s.completedGame = true;
  }
  return evalAchievements(touch(s));
}
export function setLocation(s0, loc) { const s = clone(s0); s.location = { ...s.location, ...loc }; return touch(s); }

const ACH = {
  achievement_first_discovery: (s) => s.discoveredObjects.length + s.items.length >= 1,
  achievement_young_explorer: (s) => completedMissionCount(s) >= 1,
  achievement_knowledge_seeker: (s) => s.cardsViewed.length >= 10,
  achievement_arabic_learner: (s) => s.arabicDone.length >= 10,
  achievement_artifact_collector: (s) => artifactCount(s) >= 10,
  achievement_desert_explorer: (s) => !!s.finalPassed.world_01,
  achievement_historical_explorer: (s) => Object.values(s.finalPassed).filter(Boolean).length >= 3,
  achievement_time_master: (s) => D.worlds.every((w) => s.finalPassed[w.id]),
};
export function evalAchievements(s) {
  for (const [id, fn] of Object.entries(ACH)) if (!s.achievements.includes(id) && fn(s)) { s.achievements.push(id); ev(s, { type: 'achievement', id }); }
  return s;
}

export function markSeen(s0, key) { if (s0.claimed.includes(`seen:${key}`)) return s0; const s = clone(s0); s.claimed.push(`seen:${key}`); return s; }
export const hasSeen = (s, key) => s.claimed.includes(`seen:${key}`);
/** Misi yang sedang dikerjakan, atau misi tersedia berikutnya. */
export function currentMission(s) {
  return D.missions.find((m) => missionStatus(s, m) === 'in_progress') || D.missions.find((m) => missionStatus(s, m) === 'available') || null;
}
export function pendingFinalWorld(s) { return D.worlds.find((w) => finalAvailable(s, w.id) && !s.finalPassed[w.id]) || null; }
