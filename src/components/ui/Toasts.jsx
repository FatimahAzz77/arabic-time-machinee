import { useGame } from '../../context/GameContext.jsx';
import D from '../../data/index.js';
import Icon from './Icon.jsx';
export default function Toasts() {
  const { toasts, t, L } = useGame();
  const text = (e) => {
    switch (e.type) {
      case 'xp': return e.amount > 0 ? t('toast.xp', { n: e.amount }) : null;
      case 'levelup': return t('toast.levelup', { n: e.level });
      case 'mission_complete': return t('toast.mission');
      case 'achievement': return t('toast.achievement', { name: L(D.achievementById[e.id].name) });
      case 'world_unlocked': return t('toast.world', { name: L(D.worldById[e.worldId].name) });
      case 'stamp': return t('toast.stamp');
      case 'item': return t('toast.item', { name: L(D.itemById[e.itemId]?.name) });
      default: return null;
    }
  };
  const shown = toasts.map((e) => ({ e, s: text(e) })).filter((x) => x.s);
  return (<div className="toasts" role="status" aria-live="polite">{shown.map(({ e, s }) => (<div key={e.key} className={`toast paper toast-${e.type}`}><Icon name={e.type === 'xp' ? 'star' : e.type === 'achievement' ? 'award' : e.type === 'world_unlocked' ? 'key' : 'sparkle'} size={18} />{s}</div>))}</div>);
}
