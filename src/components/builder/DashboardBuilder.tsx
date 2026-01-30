import React, { useState, useEffect } from 'react';
import { Save, ArrowLeft, Eye, EyeOff, Settings, Loader2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';

import { useTranslation } from '../../hooks/useTranslation';
import { useLanguage } from '../../contexts/LanguageContext';
import WidgetPalette from './sidebar/WidgetPalette';
import DashboardCanvas from './workspace/DashboardCanvas';
import { DashboardWidget, Dashboard, LocalizedText } from '../../types/dashboard';
import { dashboardService } from '../../services/dashboardService';

// --- SUB-COMPONENT: Dashboard Metadata Modal (3 Tilli Sozlamalar) ---
const DashboardSettingsModal = ({ 
  isOpen, 
  onClose, 
  meta, 
  setMeta 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  meta: { title: LocalizedText, description: LocalizedText }; 
  setMeta: (m: { title: LocalizedText, description: LocalizedText }) => void;
}) => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'uz' | 'ru' | 'en'>(language);

  if (!isOpen) return null;

  const handleChange = (field: 'title' | 'description', val: string) => {
    setMeta({
      ...meta,
      [field]: { ...meta[field], [activeTab]: val }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="font-semibold text-gray-900">Dashboard Settings</h3>
          <button onClick={onClose}><span className="text-2xl">&times;</span></button>
        </div>
        
        <div className="p-6 space-y-4">
          {/* Language Tabs */}
          <div className="flex bg-gray-100 p-1 rounded-lg">
             {(['uz', 'ru', 'en'] as const).map(lang => (
               <button
                 key={lang}
                 onClick={() => setActiveTab(lang)}
                 className={`flex-1 py-1 text-xs font-bold rounded uppercase transition-all ${activeTab === lang ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}
               >
                 {lang}
               </button>
             ))}
          </div>

          <div>
             <label className="block text-xs font-medium text-gray-700 mb-1">Dashboard Title ({activeTab})</label>
             <input 
               type="text" 
               className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
               value={meta.title[activeTab]}
               onChange={(e) => handleChange('title', e.target.value)}
               placeholder="Enter dashboard name..."
             />
          </div>

          <div>
             <label className="block text-xs font-medium text-gray-700 mb-1">Description ({activeTab})</label>
             <textarea 
               className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 h-24 resize-none"
               value={meta.description[activeTab]}
               onChange={(e) => handleChange('description', e.target.value)}
               placeholder="Describe this dashboard..."
             />
          </div>
        </div>

        <div className="p-4 border-t bg-gray-50 flex justify-end">
           <button onClick={onClose} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm">Done</button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN COMPONENT ---
const DashboardBuilder: React.FC = () => {
  const { id } = useParams<{ id: string }>(); // URL dan ID ni olish
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();

  // State
  const [widgets, setWidgets] = useState<DashboardWidget[]>([]);
  const [isPreview, setIsPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(!!id);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Metadata State (Title & Desc)
  const [metadata, setMetadata] = useState<{ title: LocalizedText, description: LocalizedText }>({
    title: { uz: 'Yangi Dashboard', ru: 'Новый Дашборд', en: 'New Dashboard' },
    description: { uz: '', ru: '', en: '' }
  });

  // 1. DATA LOADING (Edit Mode)
  useEffect(() => {
    if (id) {
      const dashboard = dashboardService.getById(id);
      if (dashboard) {
        setWidgets(dashboard.widgets);
        setMetadata({
          title: dashboard.title,
          description: dashboard.description || { uz: '', ru: '', en: '' }
        });
      } else {
        // Agar ID noto'g'ri bo'lsa
        alert("Dashboard not found!");
        navigate('/dashboards');
      }
      setIsLoading(false);
    }
  }, [id, navigate]);

  // 2. SAVE LOGIC
  const handleSave = () => {
    const newDashboard: Dashboard = {
      id: id || `dash_${uuidv4()}`, // Eski ID yoki yangi
      title: metadata.title,
      description: metadata.description,
      widgets: widgets,
      createdAt: id ? (dashboardService.getById(id)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      icon: 'Layout'
    };

    dashboardService.save(newDashboard);
    alert('Dashboard saved successfully!');
    navigate('/dashboards');
  };

  // Headerdagi tezkor title o'zgartirish (faqat joriy til uchun)
  const handleQuickTitleChange = (val: string) => {
    setMetadata({
      ...metadata,
      title: { ...metadata.title, [language]: val }
    });
  };

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>;
  }

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      
      {/* METADATA MODAL */}
      <DashboardSettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        meta={metadata} 
        setMeta={setMetadata} 
      />

      {/* HEADER */}
      <header className="h-16 border-b border-gray-200 flex items-center justify-between px-6 bg-white z-20 flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-4 flex-1">
          <button 
            onClick={() => navigate('/dashboards')}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
            title={t('common.back')}
          >
            <ArrowLeft size={20} />
          </button>
          
          <div className="h-8 w-px bg-gray-200 mx-2"></div>

          {/* DASHBOARD TITLE INPUT (TOP) */}
          <div className="flex items-center gap-2 group">
            <input 
               type="text" 
               value={metadata.title[language] || ''}
               onChange={(e) => handleQuickTitleChange(e.target.value)}
               className="text-lg font-bold text-gray-900 border-none outline-none focus:ring-0 bg-transparent placeholder-gray-400 min-w-[200px]"
               placeholder="Dashboard Name"
            />
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
              title="Edit Title & Description (All Languages)"
            >
               <Settings size={16} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          
          {/* LANGUAGE SWITCHER */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1 mr-2 border border-gray-200">
            {(['uz', 'ru', 'en'] as const).map((langKey) => (
              <button
                key={langKey}
                onClick={() => setLanguage(langKey)}
                className={`px-3 py-1 text-xs font-bold rounded uppercase transition-all duration-200 ${
                  language === langKey 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {langKey}
              </button>
            ))}
          </div>

          <div className="h-6 w-px bg-gray-200 mx-1"></div>

          <button 
            onClick={() => setIsPreview(!isPreview)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
               isPreview ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            {isPreview ? <EyeOff size={18} /> : <Eye size={18} />}
            {isPreview ? 'Edit Mode' : t('builder.preview')}
          </button>
          
          {!isPreview && (
            <button 
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium shadow-sm transition-colors"
            >
              <Save size={18} />
              {t('builder.save')}
            </button>
          )}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {!isPreview && <WidgetPalette />}
        <DashboardCanvas widgets={widgets} setWidgets={setWidgets} isPreview={isPreview} />
      </div>
    </div>
  );
};

export default DashboardBuilder;