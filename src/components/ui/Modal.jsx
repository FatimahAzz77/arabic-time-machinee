import { useEffect, useRef } from 'react';
import { useGame } from '../../context/GameContext.jsx';
import Icon from './Icon.jsx';
import audio from '../../audio/AudioManager.js';
export default function Modal({ title, onClose, children, wide = false, className = '' }) {
  const { t } = useGame(); const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement; ref.current?.focus(); audio.sfx('page-turn');
    const k = (e) => { if (e.key === 'Escape' && onClose) onClose(); };
    document.addEventListener('keydown', k); return () => { document.removeEventListener('keydown', k); prev?.focus?.(); };
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div className={`modal paper dashed ${wide ? 'wide' : ''} ${className}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <header className="modal-head"><h2 className="heading">{title}</h2>{onClose && <button type="button" className="icon-btn small" onClick={onClose} aria-label={t('btn.close')}><Icon name="x" size={18} /></button>}</header>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
