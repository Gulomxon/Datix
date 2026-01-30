import React, { useState } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { Language } from '../../types/language.ts';

interface LanguageSwitcherProps {
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  currentLanguage,
  onLanguageChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const languages: { code: Language; label: string; fullName: string; flag: string }[] = [
    { code: 'en', label: 'EN', fullName: 'English', flag: '🇬🇧' },
    { code: 'ru', label: 'RU', fullName: 'Русский', flag: '🇷🇺' },
    { code: 'uz', label: 'UZ', fullName: 'O\'zbekcha', flag: '🇺🇿' },
  ];

  const currentLang = languages.find((l) => l.code === currentLanguage) || languages[0];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <Globe size={18} className="text-gray-500" />
        <span className="font-medium">{currentLang.flag} {currentLang.label}</span>
        <ChevronDown size={16} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          ></div>
          <div className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1 min-w-[180px]">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  onLanguageChange(lang.code);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-gray-50 ${
                  currentLanguage === lang.code ? 'bg-indigo-50' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{lang.flag}</span>
                  <div className="text-left">
                    <p className={`font-medium ${currentLanguage === lang.code ? 'text-indigo-600' : 'text-gray-900'}`}>
                      {lang.fullName}
                    </p>
                    <p className="text-xs text-gray-500">{lang.label}</p>
                  </div>
                </div>
                {currentLanguage === lang.code && (
                  <Check size={16} className="text-indigo-600" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default LanguageSwitcher;