import D from '../data/index.js';
import { shuffle } from './rng.js';

const word = (id) => D.vocabById[id].word;
function distractors(correctId, field, n, rng) {
  const correct = word(correctId)[field];
  const seen = new Set([correct]); const out = [];
  for (const v of shuffle(D.vocabulary, rng)) {
    const w = v.word[field];
    if (!seen.has(w)) { seen.add(w); out.push(v.id); if (out.length === n) break; }
  }
  return out;
}
/** type: ar2id (lihat Arab, pilih arti) | id2ar (lihat arti, pilih Arab) | listen (dengar, pilih Arab) */
export function makeVocabQuestion(vocabId, type, rng = Math.random) {
  const optField = type === 'ar2id' ? 'id' : 'ar';
  const ids = shuffle([vocabId, ...distractors(vocabId, optField, 3, rng)], rng);
  return { id: `q_${type}_${vocabId}`, kind: 'mcq', type, vocabId, correctId: vocabId, options: ids.map((v) => ({ id: v, text: word(v)[optField], arabic: optField === 'ar' })) };
}
export function buildMissionQuestions(missionId, rng = Math.random) {
  const ch = D.challengeById[D.missionById[missionId].challengeId];
  return ch.vocabIds.map((v, i) => makeVocabQuestion(v, i % 2 === 0 ? 'ar2id' : 'id2ar', rng));
}
export function buildTimelineQuestion(challenge, rng = Math.random) {
  const items = challenge.timeline.items; let order = items.map((i) => i.id);
  if (items.length > 1) { let tries = 0; do { order = shuffle(order, rng); tries++; } while (order.every((x, i) => x === items[i].id) && tries < 20); }
  return { id: `q_timeline_${challenge.id}`, kind: 'timeline', prompt: challenge.timeline.prompt, items, correctOrder: items.map((i) => i.id), startOrder: order };
}
export function buildFinalQuestions(worldId, { rng = Math.random, speech = false, max = 8 } = {}) {
  const ch = D.challengeById[`final_${worldId}`];
  let qs = [];
  ch.vocabIds.forEach((v, i) => { qs.push(makeVocabQuestion(v, speech && i % 3 === 0 ? 'listen' : 'ar2id', rng)); qs.push(makeVocabQuestion(v, 'id2ar', rng)); });
  qs = shuffle(qs, rng).slice(0, max);
  return [...qs, buildTimelineQuestion(ch, rng)];
}
export const isOrdered = (order, correct) => order.length === correct.length && order.every((x, i) => x === correct[i]);
