import { useApp } from '../../context/AppContext';
import './Contact.css';

export default function Contact() {
  const { t } = useApp();
  return <div>{t('Hello from Contact')}</div>;
}
