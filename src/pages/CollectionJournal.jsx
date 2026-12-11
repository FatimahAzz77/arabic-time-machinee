import { voiceFile } from '../utils/voice.js';
import { useState } from 'react';
import { useGame } from '../context/GameContext.jsx';
import D, { chapters } from '../data/index.js';
import TopBar from '../components/navigation/TopBar.jsx';
import ItemTile from '../components/inventory/ItemTile.jsx';
import GameImage from '../components/ui/GameImage.jsx';
import Ar, { Txt } from '../components/ui/Ar.jsx';
import SpeakButton from '../components/ui/SpeakButton.jsx';
import useScene from '../hooks/useScene.js';

const TABS = ['artifacts', 'history', 'vocab', 'stamps', 'achievements'];
export default function CollectionJournal() {
  const { t, L, game, lang } = useGame(); const [tab, setTab] = useState('artifacts'); const [sel, setSel] = useState(null);
  useScene('journal');
  const artifacts = [
    ...D.items.map((i) => ({ key: i.id, found: game.items.includes(i.id), name: i.name, assetId: i.assetId, desc: i.desc, worldId: i.worldId })),
    ...D.areas.flatMap((a) => a.objects.map((o) => { const w = D.vocabById[o.vocabId].word; return { key: o.id, found: game.discoveredObjects.includes(o.id), name: o.name, assetId: o.assetId, desc: { id: `Kosakata: ${w.id} = ${w.ar}`, ar: `المفردة: ${w.ar} = ${w.id}` }, worldId: a.worldId }; })),
  ];
  const cardsAll = chapters.flatMap((c) => c.cards);
  const vocabFound = game.vocab.map((id) => D.vocabById[id]).filter(Boolean);
  const pickTab = (k) => { setTab(k); setSel(null); };
  const count = { artifacts: [artifacts.filter((a) => a.found).length, artifacts.length], history: [game.cardsViewed.length, cardsAll.length], vocab: [vocabFound.length, D.vocabulary.length], stamps: [game.stamps.length, 7], achievements: [game.achievements.length, D.achievements.length] }[tab];
  const detail = (() => {
    if (sel == null) return <p className="muted">{t('journal.select')}</p>;
    if (tab === 'artifacts') { const a = artifacts.find((x) => x.key === sel); return (<><div className="detail-img"><GameImage assetId={a.assetId} alt={L(a.name)} /></div><h3 className="heading">{L(a.name)}</h3><p>{L(a.desc)}</p><p className="muted">{t('journal.world', { n: Number(a.worldId.slice(-2)) })} · {t('journal.fiction')}</p></>); }
    if (tab === 'history') { const c = D.cardById[sel]; return (<><h3 className="heading sm">{L(c.title)}</h3><p><Txt lang={lang}>{L(c.text)}</Txt></p><p className="source">{t('mission.source', { p: `${c.printedPages[0]}–${c.printedPages[1]}`, pdf: `${c.pdfPages[0]}–${c.pdfPages[1]}` })}</p><p className="tag warn">{t('mission.unverified')}</p><SpeakButton text={L(c.text)} lang={lang} file={voiceFile(lang, `history_${c.id}`)} /></>); }
    return null;
  })();
  return (
    <div className="page"><TopBar />
      <main className="journal">
        <div className="book">
          <div className="book-tabs" role="tablist">{TABS.map((k) => <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => pickTab(k)}>{t('tab.' + k)}</button>)}</div>
          <section className="page-left paper">
            <h1 className="heading sm">{t('journal.title')} — {t('tab.' + tab)}</h1><p className="muted">{t('journal.count', { n: count[0], total: count[1] })}</p>
            {tab === 'artifacts' && <div className="slots">{artifacts.map((a) => <ItemTile key={a.key} assetId={a.assetId} name={L(a.name)} found={a.found} selected={sel === a.key} lockedLabel={t('journal.locked')} onClick={() => a.found && setSel(a.key)} />)}</div>}
            {tab === 'history' && chapters.map((c) => (<div key={c.id} className="chap-row"><b>{L(c.title)}</b><div className="slots small">{c.cards.map((cd, i) => { const f = game.cardsViewed.includes(cd.id); return <button key={cd.id} type="button" className={`slot ${f ? 'found' : 'locked'} ${sel === cd.id ? 'selected' : ''}`} onClick={() => f && setSel(cd.id)} aria-label={f ? L(cd.title) : t('journal.locked')}>{f ? i + 1 : '?'}</button>; })}</div></div>))}
            {tab === 'vocab' && (vocabFound.length ? <ul className="vocab-list">{vocabFound.map((v) => <li key={v.id}><Ar className="ar-lg">{v.word.ar}</Ar><span>{v.word.id}</span><SpeakButton text={v.word.ar} vocabId={v.id} slowToo={false} /></li>)}</ul> : <p className="muted">{t('journal.locked')}</p>)}
            {tab === 'stamps' && <div className="slots big">{D.worlds.map((w) => <div key={w.id} className={`stamp-tile ${game.stamps.includes(w.id) ? 'found' : 'locked'}`}>{game.stamps.includes(w.id) ? <GameImage assetId={w.stampAsset} alt={L(w.name)} /> : <span className="stamp-empty">{w.order}</span>}<small>{L(w.name)}</small></div>)}</div>}
            {tab === 'achievements' && <ul className="ach-list">{D.achievements.map((a) => { const f = game.achievements.includes(a.id); return <li key={a.id} className={f ? 'found' : 'locked'}><div className="ach-img"><GameImage assetId={a.assetId} alt="" label={false} /></div><div><b>{L(a.name)}</b><p>{L(a.desc)}</p><small>{f ? t('status.completed') : t('status.locked')}</small></div></li>; })}</ul>}
          </section>
          <section className="page-right paper">{detail}</section>
        </div>
      </main>
    </div>
  );
}
