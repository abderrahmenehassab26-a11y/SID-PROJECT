import { useApp } from '../../context/AppContext';
import './Home.css';

export default function Home() {
  const { t } = useApp();
  return <div>{t('Hello from Home')}</div>;
}
