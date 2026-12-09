import { useGame } from '../../context/GameContext.jsx';
import D from '../../data/index.js';
import Icon from '../ui/Icon.jsx';
import { mState } from '../../game/engine.js';

export default function Objectives({ mission }) {
  const { t, L, game } = useGame(); const st = mState(game, mission.id);
  const npc = D.npcById[mission.npcId]; const area = D.areaById[mission.areaId]; const item = mission.objects[0];
  const rows = [
    ['talk', t('obj.talk', { npc: L(npc.name) })], ['cards', t('obj.cards')],
    ['find', t('obj.find', { item: L(item.name), area: L(area.name) })], ['challenge', t('obj.challenge')],
  ];
  return (
    <ul className="objectives">
      {rows.map(([k, label]) => (
        <li key={k} className={st[k] ? 'done' : ''}><span className="box" aria-hidden="true">{st[k] && <Icon name="check" size={16} />}</span><span>{label}</span><span className="sr">{st[k] ? ` (${t('status.completed')})` : ''}</span></li>
      ))}
    </ul>
  );
}
