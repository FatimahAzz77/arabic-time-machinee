import worlds from './worlds.json';
import areas from './areas.json';
import missions from './missions.json';
import npcs from './npc.json';
import players from './players.json';
import items from './items.json';
import vocabulary from './vocabulary.json';
import challenges from './challenges.json';
import dialogues from './dialogues.json';
import achievements from './achievements.json';
import xpConfig from './xp-config.json';
import historical from './historical-content.json';
import manifest from './asset-manifest.json';
import audioManifest from './audio-manifest.json';

const by = (arr, k = 'id') => Object.fromEntries(arr.map((x) => [x[k], x]));
export const chapters = historical.chapters;
export const cards = chapters.flatMap((c) => c.cards);
export const D = {
  worlds, areas, missions, npcs, players, items, vocabulary, challenges, dialogues, achievements, xpConfig, historical, manifest, audioManifest, chapters, cards,
  worldById: by(worlds), areaById: by(areas), missionById: by(missions), npcById: by(npcs), playerById: by(players),
  itemById: by(items), vocabById: by(vocabulary), challengeById: by(challenges), chapterById: by(chapters), cardById: by(cards),
  assetById: by(manifest.assets), achievementById: by(achievements), dialogueByNpc: by(dialogues, 'npcId'),
};
export const TOTAL_MISSIONS = missions.length;
export const TOTAL_WORLDS = worlds.length;
export default D;
