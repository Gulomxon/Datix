import React, { useEffect, useState } from 'react';
import { Plus, LayoutGrid, Search, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../hooks/useTranslation';
import { useLanguage } from '../contexts/LanguageContext';
import { dashboardService } from '../services/dashboardService';
import { Dashboard } from '../types/dashboard';

const Dashboards: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const navigate = useNavigate();

  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadDashboards();
  }, []);

  const loadDashboards = () => {
    const data = dashboardService.getAll();
    setDashboards(data);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Are you sure?')) {
      dashboardService.delete(id);
      loadDashboards();
    }
  };

  const filteredDashboards = dashboards.filter((dash) => {
    const title = (dash.title[language] || dash.title['en'] || '').toLowerCase();
    return title.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="p-6 min-h-screen bg-gray-50/50">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('dashboards.title') || 'Dashboards'}</h1>
          <p className="text-gray-500">{t('dashboards.subtitle') || 'Manage your analytics overview'}</p>
        </div>
        <button
          // O'ZGARISH 1: /builder ga yo'naltiramiz
          onClick={() => navigate('/builder')} 
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus size={20} />
          <span>{t('dashboards.create') || 'Create New'}</span>
        </button>
      </div>

      {/* Filter bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 flex gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder={t('dashboards.searchPlaceholder') || 'Search dashboards...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        
        {/* Create New Card */}
        <button
          // O'ZGARISH 2: Card bosilganda ham /builder ga o'tadi
          onClick={() => navigate('/builder')}
          className="group flex flex-col items-center justify-center h-48 bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all cursor-pointer"
        >
          <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform text-indigo-600">
            <Plus size={24} />
          </div>
          <span className="font-medium text-gray-900">{t('dashboards.newDashboard') || 'New Dashboard'}</span>
        </button>

        {/* Existing Dashboards */}
        {filteredDashboards.map((dashboard) => (
          <div 
            key={dashboard.id} 
            // O'ZGARISH 3: Mavjud bo'lsa ID bilan o'tadi
            onClick={() => navigate(`/builder/${dashboard.id}`)} 
            className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all flex flex-col h-48 cursor-pointer group relative"
          >
            <div className="p-4 flex-1">
              <div className="flex justify-between items-start mb-3">
                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                  <LayoutGrid size={20} />
                </div>
                <button 
                  onClick={(e) => handleDelete(e, dashboard.id)}
                  className="text-gray-400 hover:text-red-500 p-1 hover:bg-red-50 rounded transition-colors"
                >
                  <Trash2 size={18} /> 
                </button>
              </div>
              
              <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                {dashboard.title[language] || dashboard.title['en'] || 'Untitled'}
              </h3>
              
              <p className="text-sm text-gray-500 line-clamp-2">
                 {dashboard.description?.[language] || dashboard.description?.['en'] || 'No description'}
              </p>
            </div>

            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 rounded-b-xl flex justify-between items-center text-xs text-gray-500">
              <span>{new Date(dashboard.updatedAt).toLocaleDateString()}</span>
              <span className="bg-gray-200 px-2 py-0.5 rounded-full text-gray-600 font-medium">
                {dashboard.widgets?.length || 0} widgets
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboards;