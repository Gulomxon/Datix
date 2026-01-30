import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Plug } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation.ts';
import type { DataSource, DataSourceFormData } from '../../types/dataSource.ts';

interface DataSourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: DataSourceFormData) => void;
  editData?: DataSource | null;
}

type TabType = 'general' | 'connection' | 'options';

const dbTypes = ['Oracle', 'PostgreSQL', 'MySQL', 'MSSQL'] as const;
const connectionTypes = ['Basic', 'TNS'] as const;

const initialFormData: DataSourceFormData = {
  name: '',
  code: '',
  db_type: 'PostgreSQL',
  connection_type: 'Basic',
  is_active: true,
  host: '',
  port: 5432,
  service_name: '',
  sid: '',
  tns_name: '',
  username: '',
  password: '',
  options: [{ key: '', value: '' }],
};

const DataSourceModal: React.FC<DataSourceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editData,
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('general');
  const [formData, setFormData] = useState<DataSourceFormData>(initialFormData);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);

  const isEditMode = !!editData;

  useEffect(() => {
        if (editData) {
            setFormData({
            name: editData.name || '',
            code: editData.code || '',
            db_type: editData.db_type || 'PostgreSQL',
            connection_type: editData.connection_type || 'Basic',
            is_active: editData.is_active ?? true,
            host: editData.connection?.host || '',
            port: editData.connection?.port || 5432,
            service_name: editData.connection?.service_name || '',
            sid: editData.connection?.sid || '',
            tns_name: editData.connection?.tns_name || '',
            username: editData.connection?.username || '',
            password: '',
            options: editData.options && editData.options.length > 0 
                ? editData.options 
                : [{ key: '', value: '' }],
            });
        } else {
            setFormData(initialFormData);
        }
        setActiveTab('general');
        setTestResult(null);
        }, [editData, isOpen]);

  const handleChange = (field: keyof DataSourceFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleOptionChange = (index: number, field: 'key' | 'value', value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setFormData(prev => ({ ...prev, options: newOptions }));
  };

  const addOption = () => {
    setFormData(prev => ({
      ...prev,
      options: [...prev.options, { key: '', value: '' }],
    }));
  };

  const removeOption = (index: number) => {
    setFormData(prev => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index),
    }));
  };

  const handleTestConnection = () => {
    setTestResult(Math.random() > 0.3 ? 'success' : 'error');
    setTimeout(() => setTestResult(null), 3000);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.code) return;
    onSave(formData);
  };

  const handleClose = () => {
    setFormData(initialFormData);
    setActiveTab('general');
    onClose();
  };

  if (!isOpen) return null;

  const tabs: { id: TabType; label: string }[] = [
    { id: 'general', label: t('databaseModal.general') },
    { id: 'connection', label: t('databaseModal.connection') },
    { id: 'options', label: t('databaseModal.options') },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={handleClose}></div>

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {isEditMode ? t('databaseModal.editTitle') : t('databaseModal.addTitle')}
            </h2>
            <p className="text-sm text-gray-500 mt-1">{t('databaseModal.subtitle')}</p>
          </div>
          <button onClick={handleClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 px-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 max-h-[50vh] overflow-y-auto">
          {/* General Tab */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.name')} *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => handleChange('name', e.target.value)}
                    placeholder="My Database"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.code')} *</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={e => handleChange('code', e.target.value)}
                    placeholder="DB_01"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.dbType')}</label>
                  <select
                    value={formData.db_type}
                    onChange={e => handleChange('db_type', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {dbTypes.map(type => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.connectionType')}</label>
                  <select
                    value={formData.connection_type}
                    onChange={e => handleChange('connection_type', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {connectionTypes.map(type => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleChange('is_active', !formData.is_active)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${formData.is_active ? 'bg-indigo-600' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_active ? 'left-7' : 'left-1'}`} />
                </button>
                <span className="text-sm text-gray-700">{t('databaseModal.status')}</span>
              </div>
            </div>
          )}

          {/* Connection Tab */}
          {activeTab === 'connection' && (
            <div className="space-y-4">
              {formData.connection_type === 'TNS' ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.tnsName')}</label>
                    <input
                      type="text"
                      value={formData.tns_name}
                      onChange={e => handleChange('tns_name', e.target.value)}
                      placeholder="FINDB_PROD_ALIAS"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.username')}</label>
                      <input
                        type="text"
                        value={formData.username}
                        onChange={e => handleChange('username', e.target.value)}
                        placeholder="fin_reporter"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.password')}</label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={e => handleChange('password', e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.host')}</label>
                      <input
                        type="text"
                        value={formData.host}
                        onChange={e => handleChange('host', e.target.value)}
                        placeholder="localhost"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.port')}</label>
                      <input
                        type="number"
                        value={formData.port}
                        onChange={e => handleChange('port', parseInt(e.target.value) || 0)}
                        placeholder="5432"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.databaseName')}</label>
                    <input
                      type="text"
                      value={formData.service_name}
                      onChange={e => handleChange('service_name', e.target.value)}
                      placeholder="my_database"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.username')}</label>
                      <input
                        type="text"
                        value={formData.username}
                        onChange={e => handleChange('username', e.target.value)}
                        placeholder="db_user"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.password')}</label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={e => handleChange('password', e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </>
              )}
              <button
                onClick={handleTestConnection}
                className={`w-full flex items-center justify-center gap-2 px-4 py-3 border rounded-lg transition-colors ${
                  testResult === 'success' ? 'border-green-500 bg-green-50 text-green-700'
                    : testResult === 'error' ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                }`}
              >
                <Plug size={18} />
                <span>
                  {testResult === 'success' ? t('databaseModal.connectionSuccess')
                    : testResult === 'error' ? t('databaseModal.connectionFailed')
                    : t('databaseModal.testConnection')}
                </span>
              </button>
            </div>
          )}

          {/* Options Tab */}
          {activeTab === 'options' && (
            <div className="space-y-4">
              {formData.options.map((option, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.key')}</label>
                    <input
                      type="text"
                      value={option.key}
                      onChange={e => handleOptionChange(index, 'key', e.target.value)}
                      placeholder="Key"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('databaseModal.value')}</label>
                    <input
                      type="text"
                      value={option.value}
                      onChange={e => handleOptionChange(index, 'value', e.target.value)}
                      placeholder="Value"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <button onClick={() => removeOption(index)} className="mt-6 p-2 text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              <button
                onClick={addOption}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                <Plus size={18} />
                <span>{t('databaseModal.addOption')}</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-100">
          <button onClick={handleClose} className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50">
            {t('common.cancel')}
          </button>
          <button
            onClick={handleSubmit}
            disabled={!formData.name || !formData.code}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataSourceModal;