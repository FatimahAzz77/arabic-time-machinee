import { describe, it, expect } from 'vitest';
import fs from 'node:fs'; import path from 'node:path';
import id from '../src/locales/id.json'; import ar from '../src/locales/ar.json';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
describe('i18n', () => {
  it('kunci id & ar identik, tidak ada teks kosong', () => {
    expect(Object.keys(ar).sort()).toEqual(Object.keys(id).sort());
    Object.entries({ ...id }).forEach(([k, v]) => { expect(v, k).toBeTruthy(); expect(ar[k], k).toBeTruthy(); });
  });
  it('semua kunci t() yang dipakai di kode ada di locale', () => {
    const files = walk('src').filter((f) => /\.(jsx|js)$/.test(f)); const used = new Set();
    for (const f of files) { const s = fs.readFileSync(f, 'utf8'); for (const m of s.matchAll(/\bt\(\s*'([a-zA-Z0-9_.]+)'/g)) used.add(m[1]); for (const m of s.matchAll(/t\(\s*`([a-zA-Z0-9_.]+)\$\{/g)) used.add('PREFIX:' + m[1]); }
    for (const k of [...used]) if (!k.startsWith('PREFIX:') && k.endsWith('.')) { used.delete(k); used.add('PREFIX:' + k); }
    const missing = [...used].filter((k) => !k.startsWith('PREFIX:') && !(k in id));
    expect(missing).toEqual([]);
    for (const p of [...used].filter((k) => k.startsWith('PREFIX:'))) expect(Object.keys(id).some((k) => k.startsWith(p.slice(7))), p).toBe(true);
  });
  it('placeholder {var} konsisten antar bahasa', () => {
    const vars = (s) => (s.match(/\{\w+\}/g) || []).sort().join(',');
    Object.keys(id).forEach((k) => expect(vars(ar[k]), k).toBe(vars(id[k])));
  });
});
