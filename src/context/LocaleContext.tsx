import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Locale = "en" | "ko";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (en: string, ko: string) => string;
}

const STORAGE_KEY = "axpace-locale";

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

function detectInitialLocale(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "ko") return saved;
  } catch {
    // Ignore storage read errors in restricted contexts
  }
  const navLang = typeof navigator !== "undefined" ? navigator.language.toLowerCase() : "";
  return navLang.startsWith("ko") ? "ko" : "en";
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage write errors in restricted contexts
    }
  }, [locale]);

  const setLocale = (next: Locale) => setLocaleState(next);
  const toggleLocale = () => setLocaleState((prev) => (prev === "en" ? "ko" : "en"));
  const t = (en: string, ko: string) => (locale === "ko" ? ko : en);

  return (
    <LocaleContext.Provider value={{ locale, setLocale, toggleLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within LocaleProvider");
  }
  return ctx;
}
