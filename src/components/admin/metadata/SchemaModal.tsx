import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from '../../../hooks/useTranslation.ts';
import { addSchema, updateSchema } from '../../../services/metadataService.ts';
import type { MetadataSchema, SchemaFormData } from '../../../types/metadata.ts';
import type { DataSource } from '../../../types/dataSource.ts';

interface SchemaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editData: MetadataSchema | null;
  dataSourceId: number | null;
  dataSources: DataSource[];
}

const initialFormData: SchemaFormData = {
  data_source_id: 0,
  schema_name: '',
  display_name: '',
  description: '',
  owner: '',
  is_active: true,
};

const SchemaModal: React.FC<SchemaModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editData,
  dataSourceId,
  dataSources,
}) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<SchemaFormData>(initialFormData);

  const isEditMode = !!editData;

  useEffect(() => {
    if (editData) {
      setFormData({
        data_source_id: editData.data_source_id,
        schema_name: editData.schema_name,
        display_name: editData.display_name,
        description: editData.description,
        owner: editData.owner,
        is_active: editData.is_active,
      });
    } else {
      setFormData({
        ...initialFormData,
        data_source_id: dataSourceId || 0,
      });
    }
  }, [editData, dataSourceId, isOpen]);

  const handleChange = (field: keyof SchemaFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (!formData.schema_name || !formData.data_source_id) return;

    if (isEditMode && editData) {
      updateSchema(editData.id, formData);
    } else {
      addSchema(formData);
    }
    onSave();
  };

  if (!isOpen) return null;

  const isValid = formData.schema_name && formData.data_source_id;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditMode ? t('schemaModal.editTitle') : t('schemaModal.addTitle')}
          </h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Data Source */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('schemaModal.dataSource')} *
            </label>
            <select
              value={formData.data_source_id}
              onChange={e => handleChange('data_source_id', parseInt(e.target.value))}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value={0}>{t('schemaModal.selectDataSource')}</option>
              {dataSources.map(ds => (
                <option key={ds.id} value={ds.id}>{ds.name} ({ds.db_type})</option>
              ))}
            </select>
          </div>

          {/* Schema Name & Display Name */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('schemaModal.schemaName')} *
              </label>
              <input
                type="text"
                value={formData.schema_name}
                onChange={e => handleChange('schema_name', e.target.value)}
                placeholder="HR"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('schemaModal.displayName')}
              </label>
              <input
                type="text"
                value={formData.display_name}
                onChange={e => handleChange('display_name', e.target.value)}
                placeholder="Human Resources"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('schemaModal.description')}
            </label>
            <textarea
              value={formData.description}
              onChange={e => handleChange('description', e.target.value)}
              placeholder={t('schemaModal.descriptionPlaceholder')}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {/* Owner */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('schemaModal.owner')}
            </label>
            <input
              type="text"
              value={formData.owner}
              onChange={e => handleChange('owner', e.target.value)}
              placeholder="admin"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Status */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleChange('is_active', !formData.is_active)}
              className={`relative w-12 h-6 rounded-full transition-colors ${formData.is_active ? 'bg-indigo-600' : 'bg-gray-300'}`}
            >
              <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_active ? 'left-7' : 'left-1'}`} />
            </button>
            <span className="text-sm text-gray-700">{t('schemaModal.active')}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-100">
          <button onClick={onClose} className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50">
            {t('common.cancel')}
          </button>
          <button
            onClick={handleSubmit}
            disabled={!isValid}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SchemaModal;