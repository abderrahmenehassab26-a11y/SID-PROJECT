import { useApp } from '../../context/AppContext';
import './Tests.css';

export default function Tests() {
  const { t } = useApp();
  return <div>{t('Hello from Tests')}</div>;
}
