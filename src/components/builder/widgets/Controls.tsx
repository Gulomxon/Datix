import React from 'react';
import { Calendar, ChevronDown, Search, ToggleLeft, Hash } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { DashboardWidget } from '../../../types/dashboard';

interface WidgetProps {
  widget?: DashboardWidget;
}

// 1. Text Filter (Yangilandi)
export const MockTextFilter: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  
  const label = config?.title?.[language] || 'Search';
  const placeholder = config?.placeholder?.[language] || 'Enter keywords...';
  
  return (
    <div>
      {/* Agar hideTitle=true bo'lsa, Label chiqmaydi */}
      {!config?.hideTitle && (
        <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      )}
      <div className="relative">
        <input 
          type="text" 
          placeholder={placeholder}
          maxLength={config?.maxLength}
          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" 
        />
        <Search size={14} className="absolute left-2.5 top-2.5 text-gray-400" />
      </div>
    </div>
  );
};

// 2. Date Filter (Yangilandi)
export const MockDateFilter: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  const label = config?.title?.[language] || 'Date Range';
  const isSingle = config?.dateMode === 'single';

  return (
    <div>
      {!config?.hideTitle && (
        <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      )}
      <div className="w-full flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 shadow-sm cursor-pointer hover:border-indigo-500 transition-colors">
        <Calendar size={16} className="text-gray-400" />
        <span>{isSingle ? '2026-01-23' : '2026-01-01 — 2026-01-31'}</span>
      </div>
    </div>
  );
};

// 3. Number Filter (Yangilandi)
export const MockNumberFilter: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  const label = config?.title?.[language] || 'Amount';

  return (
    <div>
      {!config?.hideTitle && (
        <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      )}
      <div className="relative">
        <input 
          type="number" 
          placeholder="0.00" 
          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" 
        />
        <Hash size={14} className="absolute left-2.5 top-2.5 text-gray-400" />
      </div>
    </div>
  );
};

// 4. Switcher (Yangilandi)
export const MockSwitcher: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  const label = config?.title?.[language] || 'Toggle';

  return (
    <div className="flex items-center justify-between h-full">
      {!config?.hideTitle && (
        <span className="text-sm font-medium text-gray-700">{label}</span>
      )}
      <div className="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out bg-indigo-600">
        <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"></span>
      </div>
    </div>
  );
};

// Qolganlari o'zgarishsiz, faqat typesini to'g'irlash uchun:
export const MockDropdown: React.FC<WidgetProps> = () => (
    <div className="relative">
    <label className="block text-xs font-medium text-gray-500 mb-1">Select Region</label>
    <div className="w-full flex items-center justify-between px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 shadow-sm">
      <span>Tashkent City</span>
      <ChevronDown size={16} className="text-gray-400" />
    </div>
  </div>
);

export const MockCheckbox: React.FC<WidgetProps> = () => (
    <div className="space-y-2">
    <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
    {['Active', 'Pending', 'Archived'].map((item) => (
      <label key={item} className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500" defaultChecked={item === 'Active'} />
        <span className="text-sm text-gray-700">{item}</span>
      </label>
    ))}
  </div>
);