import { useState } from 'react';
import { useGame } from '../../context/GameContext.jsx';
import D from '../../data/index.js';
import GameImage from '../ui/GameImage.jsx';
import Button from '../ui/Button.jsx';
import { Txt } from '../ui/Ar.jsx';
import SpeakButton from '../ui/SpeakButton.jsx';

export default function Dialogue({ npcId, lines, onDone, onLine, doneLabel }) {
  const { t, L, lang } = useGame(); const npc = D.npcById[npcId]; const [i, setI] = useState(0);
  const last = i >= lines.length - 1;
  const advance = () => { onLine?.(i); if (last) onDone?.(); else setI(i + 1); };
  const line = lines[i];
  return (
    <div className="dialogue">
      <div className="npc-portrait"><GameImage assetId={npc.portraitAsset} alt={L(npc.name)} /></div>
      <div className="bubble paper">
        <div className="bubble-name"><b>{L(npc.name)}</b><small className="tag">{t('mission.fictionalNpc')}</small></div>
        <p className="bubble-text"><Txt lang={lang}>{L(line)}</Txt></p>
        <div className="row between">
          <SpeakButton text={line.ar} />
          <Button variant="primary" onClick={advance}>{last ? (doneLabel || t('btn.ok')) : t('btn.next')}</Button>
        </div>
      </div>
    </div>
  );
}
