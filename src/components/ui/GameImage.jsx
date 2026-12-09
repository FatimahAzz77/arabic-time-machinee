import { useEffect, useState } from 'react';
import D from '../../data/index.js';

export const missingAssets = new Set();
/** Tampilkan gambar berdasarkan Asset ID dari asset-manifest.json.
 *  Jika file belum ada: tampilkan placeholder berlabel "menunggu aset" (tidak crash, tidak diam-diam). */
export default function GameImage({ assetId, alt = '', className = '', fit, style, onSize, fallback = null, label = true, eager = false }) {
  const a = D.assetById[assetId];
  const [state, setState] = useState('loading');
  useEffect(() => { setState('loading'); }, [assetId]);
  if (!a) { if (!missingAssets.has(assetId)) { missingAssets.add(assetId); console.warn('[GameImage] Asset ID tidak ada di manifest:', assetId); } return <span className={`gimg ph ${className}`} style={style} role="img" aria-label={alt}>{label && <span className="ph-label">? {assetId}</span>}</span>; }
  const big = ['environment', 'background', 'map'].includes(a.category);
  const objFit = fit || (big ? 'cover' : 'contain');
  const failed = state === 'error';
  if (failed && fallback) return fallback;
  return (
    <span className={`gimg ${failed ? 'ph' : ''} ph-${a.category} ${className}`} style={style} data-asset={assetId} data-state={state} {...(failed ? { role: 'img', 'aria-label': alt || a.name } : {})}>
      {failed && <img className="ph-img" src={a.fallbackPath} alt="" aria-hidden="true" style={{ objectFit: 'fill' }} />}
      {failed && label && <span className="ph-label"><b>{D.assetById[assetId].name}</b><br /><small>[menunggu aset] {assetId}</small></span>}
      {!failed && (
        <img src={a.filePath} alt={alt || a.name} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable="false" style={{ objectFit: objFit, opacity: state === 'ok' ? 1 : 0 }}
          onLoad={(e) => { setState('ok'); onSize?.(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight); }}
          onError={() => { missingAssets.add(assetId); setState('error'); }} />
      )}
    </span>
  );
}
