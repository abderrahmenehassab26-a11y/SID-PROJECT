import { useApp } from '../../context/AppContext';
import './Profile.css';

export default function Profile() {
  const { t } = useApp();
  return <div>{t('Hello from Profile')}</div>;
}
