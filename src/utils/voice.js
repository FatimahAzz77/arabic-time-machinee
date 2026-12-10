// Lokasi file suara. Nama file = kunci pada docs/voice-script.csv
export const voiceFile = (lang, key) => `/assets/audio/voice/${lang}/${key}.mp3`;
export const vocabFile = (vocabId, slow = false) => `/assets/audio/arabic-voice/${vocabId}${slow ? '-slow' : ''}.mp3`;
