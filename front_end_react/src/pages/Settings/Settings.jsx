import { useApp } from '../../context/AppContext';
import './Settings.css';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'fr', label: 'French', native: 'Français' },
  { code: 'ar', label: 'Arabic', native: 'العربية' },
];

export default function Settings() {
  const { theme, setTheme, language, setLanguage, t, isTranslating } = useApp();

  return (
    <div className="settings-page">
      <h1 className="settings-title">{t('Settings')}</h1>
      <p className="settings-subtitle">
        {t('Customize your appearance and language preferences.')}
      </p>

      <section className="settings-card">
        <div className="settings-card-header">
          <h2>{t('Appearance')}</h2>
          <p>{t('Choose between dark mode and light mode.')}</p>
        </div>

        <div className="settings-options">
          <button
            type="button"
            className={`settings-option-btn ${theme === 'dark' ? 'active' : ''}`}
            onClick={() => setTheme('dark')}
          >
            <span className="option-icon" aria-hidden="true">🌙</span>
            <span>{t('Dark mode')}</span>
          </button>

          <button
            type="button"
            className={`settings-option-btn ${theme === 'light' ? 'active' : ''}`}
            onClick={() => setTheme('light')}
          >
            <span className="option-icon" aria-hidden="true">☀️</span>
            <span>{t('Light mode')}</span>
          </button>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-header">
          <h2>{t('Language')}</h2>
          <p>{t('Select your preferred language .')}</p>
        </div>

        <div className="settings-options">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              className={`settings-option-btn ${language === lang.code ? 'active' : ''}`}
              onClick={() => setLanguage(lang.code)}
            >
              <span className="lang-native">{lang.native}</span>
              <span className="lang-name">{t(lang.label)}</span>
            </button>
          ))}
        </div>

        {isTranslating && (
          <p className="settings-translating-status">
            {t('Translating pages...')}
          </p>
        )}
      </section>
    </div>
  );
}
