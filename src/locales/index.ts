import { en } from './en.ts';
import { ru } from './ru.ts';
import { uz } from './uz.ts';
import type { Language } from '../types/language.ts';

export const translations = {
  en,
  ru,
  uz
};

export const getTranslation = (lang: Language, key: string): string => {
  const keys = key.split('.');
  let value: any = translations[lang];
  
  for (const k of keys) {
    if (value && typeof value === 'object') {
      value = value[k];
    } else {
      return key;
    }
  }
  
  return typeof value === 'string' ? value : key;
};