import { useEffect } from 'react';
import D from '../data/index.js';
import audio from '../audio/AudioManager.js';
/** Atur musik/ambience sesuai halaman atau dunia (satu soundtrack aktif, fade otomatis). */
export default function useScene(key, { sacred = false } = {}) {
  useEffect(() => {
    const m = D.audioManifest;
    audio.setScene({ music: m.routes[key] ?? null, ambience: m.ambienceRoutes[key] ?? null, sacred });
  }, [key, sacred]);
}
