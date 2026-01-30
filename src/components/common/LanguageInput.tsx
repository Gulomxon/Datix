import React, { useState } from 'react';
import { LocalizedText } from '../../types/dashboard';

interface LanguageInputProps {
  label: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  placeholder?: string;
}

const LanguageInput: React.FC<LanguageInputProps> = ({ label, value, onChange, placeholder }) => {
  const [activeLang, setActiveLang] = useState<'uz' | 'ru' | 'en'>('uz');

  const handleChange = (text: string) => {
    onChange({
      ...value,
      [activeLang]: text
    });
  };

  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-1">
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <div className="flex bg-gray-100 rounded-lg p-0.5">
          {(['uz', 'ru', 'en'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setActiveLang(lang)}
              className={`px-2 py-0.5 text-xs font-medium rounded-md uppercase transition-all ${
                activeLang === lang 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>
      <input
        type="text"
        value={value[activeLang] || ''}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={`${placeholder || ''} (${activeLang.toUpperCase()})`}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
      />
    </div>
  );
};

export default LanguageInput;