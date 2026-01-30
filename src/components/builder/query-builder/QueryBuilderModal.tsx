import React from 'react';
import { X, Save, Play } from 'lucide-react';
import { ReactFlowProvider } from 'reactflow';
import QueryCanvas from './QueryCanvas';
import Sidebar from './Sidebar';
import Toolbar from './Toolbar';
import { DashboardWidget } from '../../../types/dashboard';
import { useTranslation } from '../../../hooks/useTranslation';
import { useLanguage } from '../../../contexts/LanguageContext';

interface QueryBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  widget: DashboardWidget;
  onSave: (config: any) => void;
}

const QueryBuilderModal: React.FC<QueryBuilderModalProps> = ({ isOpen, onClose, widget, onSave }) => {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();

  if (!isOpen) return null;

  // Widget sarlavhasini joriy tilda olish
  const getWidgetTitle = () => {
    if (typeof widget.title === 'string') return widget.title;
    return widget.title?.[language] || widget.title?.['en'] || t('builder.queryBuilder.untitled');
  };

  const availableLangs = ['uz', 'ru', 'en'] as const;

  // Toolbar ko'rinishi: data-filter uchun kerak emas
  const showToolbar = widget.type !== 'date-filter';

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col animate-in fade-in duration-200">
      {/* 1. TOP HEADER */}
      <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4 bg-gray-50">
        
        {/* Left: Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white p-1.5 rounded">
             <div className="text-xs font-bold px-1">WB</div>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 leading-tight">
              {t('builder.queryBuilder.title')}: <span className="text-indigo-700">{getWidgetTitle()}</span>
            </h3>
            <p className="text-[10px] text-gray-500 uppercase tracking-wide font-medium">
              {t('builder.queryBuilder.subtitle')}
            </p>
          </div>
        </div>
        
        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          
          {/* Language Switcher */}
          <div className="flex items-center bg-gray-200/50 p-1 rounded-lg border border-gray-200 mr-2">
            {availableLangs.map((langKey) => (
              <button
                key={langKey}
                onClick={() => setLanguage(langKey)}
                className={`px-3 py-1 text-[10px] font-bold rounded-md uppercase transition-all duration-200 ${
                  language === langKey 
                    ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-black/5' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
                }`}
              >
                {t(`common.languages.${langKey}`)}
              </button>
            ))}
          </div>

          <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors border border-transparent hover:border-gray-300">
            <Play size={16} className="text-green-600" /> 
            {t('builder.queryBuilder.testRun')}
          </button>
          
          <button 
            onClick={() => onSave({})} 
            className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm transition-colors active:scale-95"
          >
            <Save size={16} /> 
            {t('builder.queryBuilder.saveLogic')}
          </button>
          
          <div className="h-6 w-px bg-gray-300 mx-1"></div>

          <button onClick={onClose} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* CENTER CANVAS */}
        <div className="flex-1 relative bg-gray-50">
          <ReactFlowProvider>
             {showToolbar && <Toolbar />}
             
             {/* MUHIM: Bu yerda endi to'liq widget obyekti uzatilyapti */}
             <QueryCanvas widget={widget} />
             
          </ReactFlowProvider>
        </div>

        {/* RIGHT SIDEBAR */}
        <div className="w-80 border-l border-gray-200 bg-white shadow-xl z-10 flex flex-col">
          <Sidebar />
        </div>

      </div>
    </div>
  );
};

export default QueryBuilderModal;