import { useApp } from '../../context/AppContext';
import './Courses.css';

export default function Courses() {
  const { t } = useApp();
  return <div>{t('Hello from Courses')}</div>;
}
