import id from '../locales/id.json';
import ar from '../locales/ar.json';
export const LOCALES = { id, ar };
export const isAr = (lang) => lang === 'ar';
export function translate(lang, key, vars) {
  let s = LOCALES[lang]?.[key] ?? LOCALES.id[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}
/** Ambil teks dari objek {id, ar}; jika bahasa terpilih kosong, kembali ke Indonesia. */
export const pick = (obj, lang) => (obj ? obj[lang] || obj.id || '' : '');
