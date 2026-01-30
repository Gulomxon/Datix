import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Database, RefreshCw } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation.ts';
import DataSourceModal from '../../components/admin/DataSourceModal.tsx';
import {
  getAllDataSources,
  getDataSourceById,
  addDataSource,
  updateDataSource,
  resetDataSources,
} from '../../services/dataSourceService.ts';
import type { DataSource, DataSourceFormData } from '../../types/dataSource.ts';

const Databases: React.FC = () => {
  const { t } = useTranslation();
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingData, setEditingData] = useState<DataSource | null>(null);

  useEffect(() => {
    loadDataSources();
  }, []);

  const loadDataSources = () => {
    setDataSources(getAllDataSources());
  };

  const filteredSources = dataSources.filter(
    source =>
      source.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      source.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = (data: DataSourceFormData) => {
    addDataSource(data);
    loadDataSources();
    setIsModalOpen(false);
  };

  const handleEdit = (data: DataSourceFormData) => {
    if (editingData) {
      updateDataSource(editingData.id, data);
      loadDataSources();
      setEditingData(null);
      setIsModalOpen(false);
    }
  };

  const openAddModal = () => {
    setEditingData(null);
    setIsModalOpen(true);
  };

  const openEditModal = (source: DataSource) => {
    setEditingData(source);
    setIsModalOpen(true);
  };

  const handleReset = () => {
    resetDataSources();
    loadDataSources();
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
            <Database size={20} className="text-indigo-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('databasesPage.title')}</h1>
            <p className="text-gray-500">{t('databasesPage.subtitle')}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            <RefreshCw size={18} />
            <span>{t('databasesPage.resetDefaults')}</span>
          </button>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            <Plus size={20} />
            <span>{t('databasesPage.addDataSource')}</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={t('databasesPage.searchPlaceholder')}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">{t('databasesPage.name')}</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">{t('databasesPage.code')}</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">{t('databasesPage.dbType')}</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">{t('databasesPage.connectionType')}</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">{t('databasesPage.status')}</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900">{t('databasesPage.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {filteredSources.map(source => (
              <tr key={source.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-100 rounded flex items-center justify-center">
                      <Database size={16} className="text-indigo-600" />
                    </div>
                    <span className="font-medium text-gray-900">{source.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">{source.code}</td>
                <td className="px-6 py-4 text-gray-600">{source.db_type}</td>
                <td className="px-6 py-4 text-gray-600">{source.connection_type}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                    source.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${source.is_active ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                    {source.is_active ? t('databasesPage.active') : t('databasesPage.inactive')}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => openEditModal(source)}
                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                  >
                    <Edit size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredSources.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">{t('common.noData')}</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <DataSourceModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingData(null); }}
        onSave={editingData ? handleEdit : handleAdd}
        editData={editingData}
      />
    </div>
  );
};

export default Databases;