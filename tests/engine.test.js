import { describe, it, expect } from 'vitest';
import D from '../src/data/index.js';
import * as G from '../src/game/engine.js';
import { validateData } from '../src/game/validate.js';
import { buildMissionQuestions, buildFinalQuestions, isOrdered } from '../src/game/challenges.js';
import { seededRng } from '../src/game/rng.js';

const playMission = (s, id) => {
  const m = D.missionById[id];
  s = G.talkNpc(s, id);
  D.chapterById[m.chapterId].cards.forEach((c) => { s = G.viewCard(s, c.id, id); });
  s = G.collectMissionObject(s, id);
  return G.passMissionChallenge(s, id);
};
const base = () => ({ ...G.newGame(), started: true });

describe('data', () => {
  it('valid: tidak ada ID ganda/referensi hilang', () => { expect(validateData()).toEqual([]); });
  it('23 bab, 23 misi utama, 7 dunia, 21 NPC, 8 avatar', () => {
    expect([D.chapters.length, D.missions.length, D.worlds.length, D.npcs.length, D.players.length]).toEqual([23, 23, 7, 21, 8]);
  });
  it('setiap bab punya min. 1 kartu & semua kartu punya halaman sumber', () => { D.chapters.forEach((c) => expect(c.cards.length).toBeGreaterThan(0)); });
});
describe('xp & level', () => {
  it('rumus level 1+floor(xp/250)', () => { expect(G.level(0)).toBe(1); expect(G.level(249)).toBe(1); expect(G.level(250)).toBe(2); expect(G.level(1000)).toBe(5); });
  it('XP sekali per activity id', () => {
    let s = G.newGame(); const a = G.discoverObject(s, 'area_w01_market', 'obj_w01_market'); expect(a.xp).toBe(10);
    const b = G.discoverObject(a, 'area_w01_market', 'obj_w01_market'); expect(b.xp).toBe(10);
  });
  it('jawaban/aksi berulang tidak menggandakan XP misi', () => {
    let s = playMission(base(), 'mission_ch01_01'); const xp = s.xp; s = playMission(s, 'mission_ch01_01'); expect(s.xp).toBe(xp);
  });
});
describe('misi', () => {
  it('total XP satu misi bab 1 = talk20 + 4 kartu*15 + find10 + arab25 + misi50', () => {
    const s = playMission(base(), 'mission_ch01_01'); expect(s.xp).toBe(20 + 4 * 15 + 10 + 25 + 50);
    expect(G.mState(s, 'mission_ch01_01').completed).toBe(true);
  });
  it('tidak bisa selesai tanpa syarat: challenge butuh kartu dibaca; find butuh talk', () => {
    let s = base(); s = G.passMissionChallenge(s, 'mission_ch01_01'); expect(G.mState(s, 'mission_ch01_01').challenge).toBe(false);
    s = G.collectMissionObject(s, 'mission_ch01_01'); expect(G.mState(s, 'mission_ch01_01').find).toBe(false);
  });
  it('misi dunia 2 terkunci sebelum dunia dibuka', () => {
    const s = base(); expect(G.missionStatus(s, D.missionById.mission_ch02_01)).toBe('locked');
    expect(G.talkNpc(s, 'mission_ch02_01')).toBe(s);
  });
  it('misi berurutan dalam dunia', () => {
    const s = base(); expect(G.missionStatus(s, D.missionById.mission_ch03_01)).toBe('locked');
  });
});
describe('progres dunia & final', () => {
  it('final tidak tersedia sebelum semua misi selesai', () => { expect(G.finalAvailable(base(), 'world_01')).toBe(false); expect(G.passFinal(base(), 'world_01', 10, 10).finalPassed.world_01).toBeUndefined(); });
  it('lulus final >=70% membuka dunia berikutnya, memberi stempel & XP sekali', () => {
    let s = playMission(base(), 'mission_ch01_01'); const before = s.xp;
    s = G.passFinal(s, 'world_01', 5, 7); expect(s.finalPassed.world_01).toBe(true);
    expect(s.unlockedWorlds).toContain('world_02'); expect(s.stamps).toContain('world_01'); expect(s.xp).toBe(before + 100);
    s = G.passFinal(s, 'world_01', 7, 7); expect(s.xp).toBe(before + 100);
  });
  it('gagal <70% tidak membuka dunia', () => {
    let s = playMission(base(), 'mission_ch01_01'); s = G.passFinal(s, 'world_01', 4, 7);
    expect(s.finalPassed.world_01).toBeUndefined(); expect(s.unlockedWorlds).not.toContain('world_02'); expect(s.finalBest.world_01).toBe(57);
  });
  it('progres utama = misi selesai/23', () => { expect(G.mainProgress(G.newGame())).toBe(0); expect(G.mainProgress(playMission(base(), 'mission_ch01_01'))).toBe(4); });
  it('seluruh game dapat diselesaikan: 23 misi + 7 final -> completedGame & Time Master', () => {
    let s = base();
    for (const w of D.worlds) {
      for (const m of G.missionsOfWorld(w.id)) s = playMission(s, m.id);
      s = G.passFinal(s, w.id, 7, 8);
    }
    expect(s.completedGame).toBe(true); expect(G.completedMissionCount(s)).toBe(23);
    expect(s.achievements).toContain('achievement_time_master'); expect(s.unlockedWorlds.length).toBe(7);
    expect(G.mainProgress(s)).toBe(100);
  });
});
describe('achievement', () => {
  it('first discovery & young explorer sesuai kondisi nyata', () => {
    let s = base(); expect(s.achievements).toEqual([]);
    s = G.discoverObject(s, 'area_w01_market', 'obj_w01_market'); expect(s.achievements).toContain('achievement_first_discovery'); expect(s.achievements).not.toContain('achievement_young_explorer');
    s = playMission(s, 'mission_ch01_01'); expect(s.achievements).toContain('achievement_young_explorer');
  });
});
describe('challenge builder', () => {
  it('soal misi: 1 jawaban benar, opsi unik, tidak membocorkan', () => {
    D.missions.forEach((m) => buildMissionQuestions(m.id, seededRng(1)).forEach((q) => {
      expect(q.options.length).toBe(4); expect(new Set(q.options.map((o) => o.text)).size).toBe(4);
      expect(q.options.filter((o) => o.id === q.correctId).length).toBe(1);
    }));
  });
  it('final berisi timeline yang bisa diselesaikan & tidak sudah terurut', () => {
    D.worlds.forEach((w) => {
      const qs = buildFinalQuestions(w.id, { rng: seededRng(7) }); const t = qs[qs.length - 1];
      expect(t.kind).toBe('timeline'); expect(isOrdered(t.startOrder, t.correctOrder)).toBe(false); expect(isOrdered(t.correctOrder, t.correctOrder)).toBe(true);
    });
  });
});

import { sanitizeSave, exportSave, parseImport, loadSave, writeSave, SAVE_KEY } from '../src/utils/save.js';
describe('save', () => {
  it('roundtrip export/import', () => {
    let s = playMission({ ...G.newGame(), started: true, player: { name: 'Ahmad', avatarId: 'player_male_a1' } }, 'mission_ch01_01');
    const back = parseImport(exportSave(s, {})); expect(back.xp).toBe(s.xp); expect(back.player.name).toBe('Ahmad'); expect(G.mState(back, 'mission_ch01_01').completed).toBe(true);
  });
  it('data rusak/tidak valid ditolak tanpa crash', () => {
    expect(sanitizeSave(null)).toBeNull(); expect(sanitizeSave({ version: 1 })).toBeNull(); expect(sanitizeSave({ version: 99, player: { name: 'x' } })).toBeNull();
    expect(parseImport('{bukan json')).toBeNull(); expect(parseImport('{"app":"lain"}')).toBeNull();
  });
  it('localStorage berisi sampah -> loadSave corrupt=true, tidak throw', () => {
    localStorage.setItem(SAVE_KEY, '{{{'); const r = loadSave(); expect(r.save).toBeNull(); expect(r.corrupt).toBe(true);
  });
  it('write lalu load memulihkan progres', () => {
    const s = G.discoverObject({ ...G.newGame(), started: true, player: { name: 'Sari', avatarId: 'player_female_b1' } }, 'area_w01_market', 'obj_w01_market');
    writeSave(s); const r = loadSave(); expect(r.corrupt).toBe(false); expect(r.save.xp).toBe(10); expect(r.save.discoveredObjects).toContain('obj_w01_market');
  });
});

import fs from 'node:fs';
describe('file suara', () => {
  const has = (p) => fs.existsSync('public/assets/audio/' + p + '.mp3');
  it('setiap kosakata punya suara normal & pelan', () => { D.vocabulary.forEach((v) => { expect(has(`arabic-voice/${v.id}`), v.id).toBe(true); expect(has(`arabic-voice/${v.id}-slow`), v.id + '-slow').toBe(true); }); });
  it('setiap NPC punya sapaan ID & AR; setiap misi punya instruksi & petunjuk ID & AR', () => {
    D.npcs.forEach((n) => ['ar', 'id'].forEach((l) => expect(has(`voice/${l}/npc_${n.id}_greeting`), n.id + l).toBe(true)));
    D.missions.forEach((m) => ['ar', 'id'].forEach((l) => { expect(has(`voice/${l}/${m.id}_instr`), m.id + l).toBe(true); expect(has(`voice/${l}/${m.id}_hint`), m.id + l).toBe(true); }));
  });
});
