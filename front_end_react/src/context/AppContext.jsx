import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const AppContext = createContext(null);

const THEME_STORAGE_KEY = 'lingualearn_theme';
const LANG_STORAGE_KEY = 'lingualearn_lang';
const CACHE_STORAGE_PREFIX = 'lingualearn_translations_';

function loadCachedTranslations(lang) {
  if (lang === 'en') return {};
  try {
    const raw = localStorage.getItem(`${CACHE_STORAGE_PREFIX}${lang}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCachedTranslations(lang, data) {
  if (lang === 'en') return;
  try {
    localStorage.setItem(`${CACHE_STORAGE_PREFIX}${lang}`, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchExternalTranslation(text, targetLang) {
  // Primary: MyMemory Translation API (CORS-enabled, no key required)
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`;
    const res = await fetch(url);
    if (res.ok) {
      const json = await res.json();
      const translated = json?.responseData?.translatedText;
      if (translated && typeof translated === 'string' && !translated.startsWith('MYMEMORY WARNING')) {
        return translated;
      }
    }
  } catch {
    // Fall through to secondary API
  }

  // Fallback: Lingva Translate API
  try {
    const url = `https://lingva.ml/api/v1/en/${targetLang}/${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (res.ok) {
      const json = await res.json();
      if (json?.translation) {
        return json.translation;
      }
    }
  } catch {
    // Return original text if all APIs fail
  }

  return text;
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });

  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'en' || saved === 'fr' || saved === 'ar' ? saved : 'en';
  });

  const [translations, setTranslations] = useState(() => loadCachedTranslations(language));
  const [pendingCount, setPendingCount] = useState(0);
  const inFlightRef = useRef(new Set());
  const queuedTextsRef = useRef(new Set());
  const flushTimerRef = useRef(null);
  const activeLangRef = useRef(language);

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  // Sync language and RTL direction on <html>
  useEffect(() => {
    activeLangRef.current = language;
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem(LANG_STORAGE_KEY, language);
  }, [language]);

  const setLanguage = useCallback((nextLang) => {
    if (nextLang !== 'en' && nextLang !== 'fr' && nextLang !== 'ar') return;
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    inFlightRef.current.clear();
    queuedTextsRef.current.clear();
    setPendingCount(0);
    setTranslations(loadCachedTranslations(nextLang));
    setLanguageState(nextLang);
  }, []);

  const flushQueue = useCallback(() => {
    flushTimerRef.current = null;
    const currentLang = activeLangRef.current;
    if (currentLang === 'en' || queuedTextsRef.current.size === 0) return;

    const textsToFetch = Array.from(queuedTextsRef.current);
    queuedTextsRef.current.clear();

    const uncached = textsToFetch.filter((txt) => {
      const key = `${currentLang}::${txt}`;
      if (inFlightRef.current.has(key)) return false;
      inFlightRef.current.add(key);
      return true;
    });

    if (uncached.length === 0) return;

    setPendingCount((c) => c + uncached.length);

    uncached.forEach((txt) => {
      const key = `${currentLang}::${txt}`;
      fetchExternalTranslation(txt, currentLang)
        .then((translated) => {
          if (activeLangRef.current !== currentLang) return;
          setTranslations((prev) => {
            const next = { ...prev, [txt]: translated };
            saveCachedTranslations(currentLang, next);
            return next;
          });
        })
        .finally(() => {
          inFlightRef.current.delete(key);
          setPendingCount((c) => Math.max(0, c - 1));
        });
    });
  }, []);

  useEffect(() => {
    return () => {
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
      }
    };
  }, []);

  const t = useCallback(
    (text) => {
      if (!text || language === 'en') return text;

      if (Object.prototype.hasOwnProperty.call(translations, text)) {
        return translations[text];
      }

      const key = `${language}::${text}`;
      if (!inFlightRef.current.has(key) && !queuedTextsRef.current.has(text)) {
        queuedTextsRef.current.add(text);
        if (!flushTimerRef.current) {
          flushTimerRef.current = setTimeout(flushQueue, 0);
        }
      }

      return text;
    },
    [language, translations, flushQueue]
  );

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        language,
        setLanguage,
        t,
        isTranslating: pendingCount > 0,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
