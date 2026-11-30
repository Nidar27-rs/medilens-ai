import { createContext, useContext, useEffect, useState } from "react";
import { SUPPORTED_LANGUAGES, translations } from "../i18n/translations";

const STORAGE_KEY = "medilens_language";
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const valid = SUPPORTED_LANGUAGES.some((item) => item.code === saved);
    return valid ? saved : "English";
  });

  function setLanguage(nextLang) {
    const exists = SUPPORTED_LANGUAGES.some((item) => item.code === nextLang);
    const resolved = exists ? nextLang : "English";
    setLanguageState(resolved);
    localStorage.setItem(STORAGE_KEY, resolved);
  }

  const languageMeta =
    SUPPORTED_LANGUAGES.find((item) => item.code === language) ||
    SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    document.documentElement.lang = languageMeta.htmlLang;
  }, [languageMeta]);

  function t(key) {
    const dict = translations[language] || translations.English;
    return dict[key] ?? translations.English[key] ?? key;
  }

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        languageMeta,
        supportedLanguages: SUPPORTED_LANGUAGES,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
