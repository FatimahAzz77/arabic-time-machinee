import GameImage from '../ui/GameImage.jsx';
import Icon from '../ui/Icon.jsx';
export default function ItemTile({ assetId, name, found, selected, onClick, lockedLabel }) {
  return (
    <button type="button" className={`slot ${found ? 'found' : 'locked'} ${selected ? 'selected' : ''}`} onClick={onClick} aria-pressed={selected} aria-label={found ? name : lockedLabel}>
      {found ? <GameImage assetId={assetId} alt="" label={false} /> : <Icon name="lock" size={22} />}
    </button>
  );
}
