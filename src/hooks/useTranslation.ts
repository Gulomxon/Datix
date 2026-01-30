import { useLanguage } from './useLanguage.ts';

export const useTranslation = () => {
  const { t, language, setLanguage } = useLanguage();
  
  return {
    t,
    language,
    setLanguage
  };
};