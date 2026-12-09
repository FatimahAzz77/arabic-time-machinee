import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import GameImage from '../../components/ui/GameImage.jsx';
import D from '../../data/index.js';

/** Kotak adegan: rasio mengikuti gambar asli (letterbox-aman). Semua posisi anak memakai persen terhadap kotak ini. */
export default function Scene({ assetId, children, className = '' }) {
  const a = D.assetById[assetId];
  const def = a?.aspectRatio === '16:9' ? 16 / 9 : 16 / 9;
  const [ratio, setRatio] = useState(def);
  const calibrate = new URLSearchParams(useLocation().search).has('calibrate'); // ?calibrate=1 -> tampilkan kotak hotspot & koordinat klik (%)
  const [pt, setPt] = useState(null);
  return (
    <div className="scene-wrap">
      <div className={`scene ${calibrate ? 'calibrate' : ''} ${className}`} style={{ '--ratio': ratio }} onPointerMove={calibrate ? (e) => { const b = e.currentTarget.getBoundingClientRect(); setPt({ x: (((e.clientX - b.left) / b.width) * 100).toFixed(1), y: (((e.clientY - b.top) / b.height) * 100).toFixed(1) }); } : undefined}>
        <GameImage assetId={assetId} className="scene-bg" fit="fill" eager onSize={(r) => setRatio(r)} />
        {children}
        {calibrate && <div className="calib-read">{pt ? `x: ${pt.x}%  y: ${pt.y}%` : 'gerakkan kursor'} · rasio {ratio.toFixed(3)} · {assetId}</div>}
      </div>
    </div>
  );
}
export const rectStyle = (r) => ({ left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%` });
export function Hotspot({ rect, label, onClick, pulse = true, className = '', children }) {
  return (
    <button type="button" className={`hotspot ${pulse ? 'pulse' : ''} ${className}`} style={rectStyle(rect)} onClick={(e) => { e.stopPropagation(); onClick(); }} aria-label={label} title={label}>
      {children}
    </button>
  );
}
