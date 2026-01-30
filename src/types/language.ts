export type Language = 'en' | 'ru' | 'uz';

export interface Translation {
  [key: string]: string | Translation;
}

export interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}