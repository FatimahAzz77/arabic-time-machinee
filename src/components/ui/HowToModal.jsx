import { useGame } from '../../context/GameContext.jsx';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
export default function HowToModal({ onClose }) {
  const { t } = useGame();
  return (<Modal title={t('howto.title')} onClose={onClose}><ol className="howto">{[1, 2, 3, 4, 5, 6].map((n) => <li key={n}>{t(`howto.${n}`)}</li>)}</ol><div className="row end"><Button onClick={onClose}>{t('btn.ok')}</Button></div></Modal>);
}
