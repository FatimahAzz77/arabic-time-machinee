import { voiceFile } from '../../utils/voice.js';
import { useEffect, useState } from 'react';
import { useGame } from '../../context/GameContext.jsx';
import Button from '../ui/Button.jsx';
import { Txt } from '../ui/Ar.jsx';
import SpeakButton from '../ui/SpeakButton.jsx';

export default function CardViewer({ cards, viewed, onView, onDone }) {
  const { t, L, lang } = useGame();
  const firstUnread = Math.max(0, cards.findIndex((c) => !viewed.includes(c.id)));
  const [i, setI] = useState(firstUnread); const c = cards[i];
  useEffect(() => { onView(c.id); }, [c.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="cardviewer">
      <article className="hist-card paper">
        <h4 className="heading sm">{L(c.title)}</h4>
        <p className="hist-text"><Txt lang={lang}>{L(c.text)}</Txt></p>
        <p className="source">{t('mission.source', { p: `${c.printedPages[0]}–${c.printedPages[1]}`, pdf: `${c.pdfPages[0]}–${c.pdfPages[1]}` })}</p>
        <p className="tag warn">{t('mission.unverified')}</p>
        <SpeakButton text={L(c.text)} lang={lang} file={voiceFile(lang, `history_${c.id}`)} />
      </article>
      <div className="row between">
        <Button variant="secondary" disabled={i === 0} onClick={() => setI(i - 1)}>{t('btn.prev')}</Button>
        <span className="muted">{t('mission.cardOf', { i: i + 1, n: cards.length })}</span>
        {i < cards.length - 1 ? <Button onClick={() => setI(i + 1)}>{t('btn.next')}</Button> : <Button onClick={onDone}>{t('btn.finish')}</Button>}
      </div>
    </div>
  );
}
