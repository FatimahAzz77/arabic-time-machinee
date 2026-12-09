import { useGame } from '../../context/GameContext.jsx';
import Ar from '../ui/Ar.jsx';
export default function LangSwitch() {
  const { lang, setLang, t } = useGame();
  return (
    <div className="lang-switch" role="group" aria-label={t('nav.language')}>
      <button type="button" className={lang === 'id' ? 'on' : ''} aria-pressed={lang === 'id'} onClick={() => setLang('id')}>Indonesia</button>
      <button type="button" className={lang === 'ar' ? 'on' : ''} aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}><Ar>العربية</Ar></button>
    </div>
  );
}
