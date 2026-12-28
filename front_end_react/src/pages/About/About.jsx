import { useApp } from '../../context/AppContext';
import './About.css';

export default function About() {
  const { t } = useApp();
  return <div>{t('Hello from About')}</div>;
}
