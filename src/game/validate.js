import D from '../data/index.js';
const dup = (arr) => arr.filter((x, i) => arr.indexOf(x) !== i);
export function validateData() {
  const e = [];
  for (const [name, list] of Object.entries({ worlds: D.worlds, areas: D.areas, missions: D.missions, npcs: D.npcs, players: D.players, items: D.items, vocabulary: D.vocabulary, challenges: D.challenges, achievements: D.achievements, assets: D.manifest.assets, cards: D.cards }))
    dup(list.map((x) => x.id)).forEach((id) => e.push(`ID ganda di ${name}: ${id}`));
  D.areas.forEach((a) => {
    if (!D.worldById[a.worldId]) e.push(`area ${a.id}: world hilang`);
    if (!D.npcById[a.npc.id]) e.push(`area ${a.id}: NPC hilang ${a.npc.id}`);
    if (!D.assetById[a.envAsset]) e.push(`area ${a.id}: aset env hilang`);
    a.exits.forEach((x) => { if (!D.areaById[x.to]) e.push(`area ${a.id}: exit ${x.to} hilang`); });
    a.objects.forEach((o) => { if (!D.vocabById[o.vocabId]) e.push(`obj ${o.id}: vocab hilang`); if (!D.assetById[o.assetId]) e.push(`obj ${o.id}: aset ${o.assetId} hilang`); });
  });
  D.missions.forEach((m) => {
    if (!D.areaById[m.areaId]) e.push(`misi ${m.id}: area hilang`);
    if (!D.chapterById[m.chapterId]) e.push(`misi ${m.id}: bab hilang`);
    if (!m.completion || !m.objectives?.length) e.push(`misi ${m.id}: tanpa kriteria penyelesaian`);
    if (!D.challengeById[m.challengeId]) e.push(`misi ${m.id}: challenge hilang`);
    m.prerequisites.forEach((p) => { if (!D.missionById[p]) e.push(`misi ${m.id}: prasyarat ${p} hilang`); });
    if (!D.itemById[m.reward.itemId]) e.push(`misi ${m.id}: item reward hilang`);
    if (!m.title?.id || !m.title?.ar || !m.instructions?.id || !m.instructions?.ar) e.push(`misi ${m.id}: terjemahan hilang`);
  });
  D.items.forEach((i) => { if (!i.category) e.push(`item ${i.id}: tanpa kategori`); if (!D.assetById[i.assetId]) e.push(`item ${i.id}: aset ${i.assetId} hilang`); });
  D.challenges.forEach((c) => { if (!c.vocabIds?.length) e.push(`challenge ${c.id}: tanpa soal`); c.vocabIds.forEach((v) => { const w = D.vocabById[v]; if (!w || !w.word.id || !w.word.ar) e.push(`challenge ${c.id}: vocab ${v} tidak lengkap`); }); });
  D.cards.forEach((c) => { if (!c.text.id || !c.text.ar) e.push(`kartu ${c.id}: bilingual hilang`); if (!c.printedPages || !c.pdfPages) e.push(`kartu ${c.id}: referensi halaman hilang`); });
  D.worlds.forEach((w) => w.chapters.forEach((c) => { if (!D.chapterById[c]) e.push(`world ${w.id}: bab ${c} hilang`); }));
  if (D.chapters.length !== 23) e.push('jumlah bab != 23');
  if (D.npcs.length !== 21) e.push('jumlah NPC != 21');
  if (D.players.length !== 8) e.push('jumlah avatar != 8');
  const usedNpc = new Set(D.areas.map((a) => a.npc.id)); D.npcs.forEach((n) => { if (!usedNpc.has(n.id)) e.push(`NPC ${n.id} tidak dipakai`); });
  return e;
}
