import D from '../data/index.js';
import { DEFAULT_AUDIO } from '../game/engine.js';

const FADE_MS = 900;
class AudioManager {
  constructor() {
    this.settings = { ...DEFAULT_AUDIO }; this.unlocked = false; this.availability = {}; this.cache = {};
    this.music = null; this.amb = null; this.duckFactor = 1; this.voiceEl = null; this.listeners = new Set(); this.sacred = false;
    this.wantMusic = null; this.wantAmb = null;
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => this.onVisibility());
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.onvoiceschanged = () => this.emit();
  }
  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit() { this.listeners.forEach((f) => f()); }
  track(id) { return D.audioManifest.tracks.find((t) => t.id === id); }
  vol(kind) {
    const s = this.settings; if (s.muted) return 0;
    const base = { music: s.music * (s.musicOn ? 1 : 0) * this.duckFactor, ambience: s.ambience * this.duckFactor, sfx: s.sfx * (s.sfxOn ? 1 : 0), voice: s.voice }[kind];
    return Math.max(0, Math.min(1, s.master * base));
  }
  setSettings(s) { this.settings = { ...s }; this.applyVolumes(); }
  applyVolumes() { if (this.music) this.music.el.volume = this.vol('music'); if (this.amb) this.amb.el.volume = this.vol('ambience'); }
  unlock() { if (!this.unlocked) { this.unlocked = true; this.syncLoops(); this.emit(); } }
  fade(el, to, ms, done) {
    cancelAnimationFrame(el._raf); const from = el.volume, t0 = performance.now();
    const step = (now) => { const k = Math.min(1, (now - t0) / ms); el.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k < 1) el._raf = requestAnimationFrame(step); else done?.(); };
    el._raf = requestAnimationFrame(step);
  }
  makeEl(id, loop) {
    const t = this.track(id); if (!t) return null;
    const el = new Audio(); el.loop = loop; el.preload = 'auto';
    el.addEventListener('error', () => { this.availability[id] = 'missing'; this.emit(); });
    el.addEventListener('canplaythrough', () => { this.availability[id] = 'available'; this.emit(); }, { once: true });
    el.src = t.file; return el;
  }
  loop(slot, id, kind) {
    const cur = this[slot];
    if ((cur?.id ?? null) === (id ?? null)) return;
    if (cur) { const old = cur.el; this.fade(old, 0, FADE_MS, () => { old.pause(); old.removeAttribute('src'); old.load(); }); this[slot] = null; }
    if (!id || !this.unlocked) return;
    const el = this.makeEl(id, true); if (!el) return;
    el.volume = 0; this[slot] = { id, el };
    el.play().then(() => this.fade(el, this.vol(kind), FADE_MS)).catch(() => { /* file belum ada / autoplay ditolak: aplikasi tetap jalan */ });
  }
  syncLoops() { this.loop('music', this.sacred ? null : this.wantMusic, 'music'); this.loop('amb', this.wantAmb, 'ambience'); }
  setScene({ music = null, ambience = null, sacred = false }) { this.wantMusic = music; this.wantAmb = ambience; this.sacred = sacred; this.syncLoops(); }
  sfx(id) {
    if (!this.unlocked || this.vol('sfx') === 0) return;
    let el = this.cache[id]; const t = this.track(id); if (!t || this.availability[id] === 'missing') return;
    if (!el) { el = new Audio(t.file); el.addEventListener('error', () => { this.availability[id] = 'missing'; this.emit(); }); this.cache[id] = el; }
    el.volume = this.vol('sfx'); el.currentTime = 0; el.play().catch(() => {});
  }
  duck(on) { this.duckFactor = on ? 0.2 : 1; if (on) this.applyVolumes(); else { [this.music, this.amb].forEach((x, i) => x && this.fade(x.el, this.vol(i ? 'ambience' : 'music'), 700)); } if (on) this.applyVolumes(); }
  onVisibility() { const hidden = document.hidden; [this.music, this.amb].forEach((x) => { if (!x) return; if (hidden) x.el.pause(); else x.el.play().catch(() => {}); }); }
  hasVoice(lang) { try { return !!window.speechSynthesis?.getVoices().some((v) => v.lang?.toLowerCase().startsWith(lang)); } catch { return false; } }
  hasArabicVoice() { return this.hasVoice('ar'); }
  playFile(src, rate = 1) {
    return new Promise((res) => {
      const el = new Audio(src); el.volume = this.vol('voice'); el.playbackRate = rate;
      el.addEventListener('error', () => res(false), { once: true });
      el.addEventListener('ended', () => { this.duck(false); res(true); }, { once: true });
      el.addEventListener('pause', () => res(true), { once: true });
      el.play().then(() => { this.voiceEl = el; this.duck(true); }).catch(() => res(false));
    });
  }
  /** Bacakan teks. Urutan: (1) file rekaman/TTS di public/assets/audio, (2) Speech Synthesis browser untuk bahasa yang SAMA ('ar' atau 'id').
   *  Tidak pernah memakai suara bahasa lain. opts: { vocabId, file, lang = 'ar', slow } */
  async speak(text, { vocabId = null, file = null, lang = 'ar', slow = false } = {}) {
    this.stopSpeak();
    const src = file || (vocabId ? `/assets/audio/arabic-voice/${vocabId}${slow ? '-slow' : ''}.mp3` : null);
    if (src && (await this.playFile(src, slow && !src.endsWith('-slow.mp3') ? 0.8 : 1))) return { ok: true, via: 'recording' };
    try {
      const synth = window.speechSynthesis; if (!synth) return { ok: false, reason: 'unsupported' };
      const voice = synth.getVoices().find((v) => v.lang?.toLowerCase().startsWith(lang));
      if (!voice) return { ok: false, reason: 'no_voice' };
      const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = slow ? 0.6 : 0.9; u.volume = this.vol('voice');
      this.duck(true); u.onend = () => this.duck(false); u.onerror = () => this.duck(false); synth.speak(u);
      return { ok: true, via: 'speech' };
    } catch { this.duck(false); return { ok: false, reason: 'error' }; }
  }
  stopSpeak() { try { window.speechSynthesis?.cancel(); this.voiceEl?.pause(); } catch { /* abaikan */ } this.voiceEl = null; this.duck(false); }
  /** Periksa apakah tiap file audio benar-benar dapat dimuat (bukan sekadar ada URL). */
  probeAll() {
    return Promise.all(D.audioManifest.tracks.map((t) => new Promise((res) => {
      const el = new Audio(); el.preload = 'metadata'; const done = (v) => { this.availability[t.id] = v; el.removeAttribute('src'); res(); };
      el.addEventListener('loadedmetadata', () => done('available'), { once: true }); el.addEventListener('error', () => done('missing'), { once: true });
      setTimeout(() => done(this.availability[t.id] === 'available' ? 'available' : 'missing'), 4000); el.src = t.file;
    }))).then(() => this.emit());
  }
}
export const audio = new AudioManager();
export default audio;
