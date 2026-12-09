import { useState } from 'react';
import { useGame } from '../../context/GameContext.jsx';
import Button, { IconButton } from '../ui/Button.jsx';
import { Txt } from '../ui/Ar.jsx';
import { isOrdered } from '../../game/challenges.js';

export default function Timeline({ q, onResult }) {
  const { t, L, lang } = useGame();
  const [order, setOrder] = useState(q.startOrder); const [checked, setChecked] = useState(null); const [drag, setDrag] = useState(null);
  const byId = Object.fromEntries(q.items.map((i) => [i.id, i]));
  const move = (from, to) => { if (checked || to < 0 || to >= order.length) return; const o = [...order]; const [x] = o.splice(from, 1); o.splice(to, 0, x); setOrder(o); };
  const check = () => { const ok = isOrdered(order, q.correctOrder); setChecked(ok ? 'right' : 'wrong'); if (!ok) setOrder(q.correctOrder); onResult(ok); };
  return (
    <div className="timeline">
      <h3 className="heading sm">{L(q.prompt)}</h3>
      <p className="muted">{t('ch.timelineHint')}</p>
      <ol className="tl-list">
        {order.map((id, i) => (
          <li key={id} className={`tl-card paper ${checked ? 'is-' + checked : ''}`} draggable={!checked} onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag !== null) move(drag, i); setDrag(null); }}>
            <span className="tl-num">{i + 1}</span>
            <Txt lang={lang} className="tl-text">{L(byId[id].label)}</Txt>
            {!checked && (<span className="tl-btns"><IconButton icon="up" label={`${t('ch.up')} (${i + 1})`} disabled={i === 0} onClick={() => move(i, i - 1)} /><IconButton icon="down" label={`${t('ch.down')} (${i + 1})`} disabled={i === order.length - 1} onClick={() => move(i, i + 1)} /></span>)}
          </li>
        ))}
      </ol>
      {!checked && <Button onClick={check}>{t('btn.check')}</Button>}
      {checked && <p className={`feedback paper ${checked}`} role="status"><b>{checked === 'right' ? t('ch.timelineRight') : t('ch.timelineWrong')}</b></p>}
    </div>
  );
}
