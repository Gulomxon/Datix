import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from '../../../hooks/useTranslation.ts';
import { addColumn, updateColumn, getAllTables } from '../../../services/metadataService.ts';
import type { MetadataColumn, MetadataTable, ColumnFormData } from '../../../types/metadata.ts';

interface ColumnModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editData: MetadataColumn | null;
  tableId: number | null;
  tables: MetadataTable[];
}

const dataTypes = [
  'VARCHAR', 'VARCHAR2', 'CHAR', 'TEXT',
  'NUMBER', 'INTEGER', 'BIGINT', 'SMALLINT', 'DECIMAL', 'NUMERIC', 'FLOAT', 'DOUBLE',
  'DATE', 'DATETIME', 'TIMESTAMP', 'TIME',
  'BOOLEAN', 'BLOB', 'CLOB', 'JSON', 'UUID'
];

const initialFormData: ColumnFormData = {
  column_name: '',
  display_name: '',
  data_type: 'VARCHAR2',
  length: null,
  precision: null,
  is_nullable: true,
  is_primary_key: false,
  is_foreign_key: false,
  foreign_table_id: null,
  foreign_column: null,
  default_value: null,
  description: '',
  is_filterable: false,
  is_sortable: true,
  is_searchable: false,
  is_visible: true,
  format_pattern: null,
};

const ColumnModal: React.FC<ColumnModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editData,
  tableId,
  tables,
}) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<ColumnFormData>(initialFormData);
  const [allTables, setAllTables] = useState<MetadataTable[]>([]);

  const isEditMode = !!editData;

  useEffect(() => {
    setAllTables(getAllTables());
  }, [isOpen]);

  useEffect(() => {
    if (editData) {
      setFormData({
        column_name: editData.column_name,
        display_name: editData.display_name,
        data_type: editData.data_type,
        length: editData.length,
        precision: editData.precision,
        is_nullable: editData.is_nullable,
        is_primary_key: editData.is_primary_key,
        is_foreign_key: editData.is_foreign_key,
        foreign_table_id: editData.foreign_table_id,
        foreign_column: editData.foreign_column,
        default_value: editData.default_value,
        description: editData.description,
        is_filterable: editData.is_filterable,
        is_sortable: editData.is_sortable,
        is_searchable: editData.is_searchable,
        is_visible: editData.is_visible,
        format_pattern: editData.format_pattern,
      });
    } else {
      setFormData(initialFormData);
    }
  }, [editData, isOpen]);

  const handleChange = (field: keyof ColumnFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    // FK o'chirilsa foreign_table va foreign_column ni tozalash
    if (field === 'is_foreign_key' && !value) {
      setFormData(prev => ({ ...prev, foreign_table_id: null, foreign_column: null }));
    }
  };

  const handleSubmit = () => {
    if (!formData.column_name || !tableId) return;

    if (isEditMode && editData) {
      updateColumn(editData.id, formData);
    } else {
      addColumn(tableId, formData);
    }
    onSave();
  };

  if (!isOpen) return null;

  const isValid = formData.column_name && formData.data_type;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditMode ? t('columnModal.editTitle') : t('columnModal.addTitle')}
          </h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Column Name & Display Name */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('columnModal.columnName')} *
              </label>
              <input
                type="text"
                value={formData.column_name}
                onChange={e => handleChange('column_name', e.target.value)}
                placeholder="employee_id"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('columnModal.displayName')}
              </label>
              <input
                type="text"
                value={formData.display_name}
                onChange={e => handleChange('display_name', e.target.value)}
                placeholder="Employee ID"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Data Type, Length, Precision */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('columnModal.dataType')} *
              </label>
              <select
                value={formData.data_type}
                onChange={e => handleChange('data_type', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {dataTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('columnModal.length')}
              </label>
              <input
                type="number"
                value={formData.length || ''}
                onChange={e => handleChange('length', e.target.value ? parseInt(e.target.value) : null)}
                placeholder="100"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('columnModal.precision')}
              </label>
              <input
                type="number"
                value={formData.precision || ''}
                onChange={e => handleChange('precision', e.target.value ? parseInt(e.target.value) : null)}
                placeholder="2"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Default Value & Format Pattern */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('columnModal.defaultValue')}
              </label>
              <input
                type="text"
                value={formData.default_value || ''}
                onChange={e => handleChange('default_value', e.target.value || null)}
                placeholder="NULL"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('columnModal.formatPattern')}
              </label>
              <input
                type="text"
                value={formData.format_pattern || ''}
                onChange={e => handleChange('format_pattern', e.target.value || null)}
                placeholder="YYYY-MM-DD"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('columnModal.description')}
            </label>
            <textarea
              value={formData.description}
              onChange={e => handleChange('description', e.target.value)}
              placeholder={t('columnModal.descriptionPlaceholder')}
              rows={2}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {/* Keys */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-700 mb-3">{t('columnModal.keys')}</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleChange('is_primary_key', !formData.is_primary_key)}
                    className={`relative w-10 h-5 rounded-full transition-colors ${formData.is_primary_key ? 'bg-yellow-500' : 'bg-gray-300'}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_primary_key ? 'left-5' : 'left-0.5'}`} />
                  </button>
                  <span className="text-sm text-gray-700">{t('columnModal.primaryKey')}</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleChange('is_nullable', !formData.is_nullable)}
                    className={`relative w-10 h-5 rounded-full transition-colors ${formData.is_nullable ? 'bg-gray-400' : 'bg-red-500'}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_nullable ? 'left-5' : 'left-0.5'}`} />
                  </button>
                  <span className="text-sm text-gray-700">{t('columnModal.nullable')}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleChange('is_foreign_key', !formData.is_foreign_key)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${formData.is_foreign_key ? 'bg-blue-500' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_foreign_key ? 'left-5' : 'left-0.5'}`} />
                </button>
                <span className="text-sm text-gray-700">{t('columnModal.foreignKey')}</span>
              </div>

              {formData.is_foreign_key && (
                <div className="grid grid-cols-2 gap-4 mt-2 pl-4 border-l-2 border-blue-200">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('columnModal.foreignTable')}
                    </label>
                    <select
                      value={formData.foreign_table_id || ''}
                      onChange={e => handleChange('foreign_table_id', e.target.value ? parseInt(e.target.value) : null)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">{t('columnModal.selectTable')}</option>
                      {allTables.map(t => (
                        <option key={t.id} value={t.id}>{t.table_name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('columnModal.foreignColumn')}
                    </label>
                    <input
                      type="text"
                      value={formData.foreign_column || ''}
                      onChange={e => handleChange('foreign_column', e.target.value || null)}
                      placeholder="id"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Display Options */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-700 mb-3">{t('columnModal.displayOptions')}</h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleChange('is_visible', !formData.is_visible)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${formData.is_visible ? 'bg-indigo-600' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_visible ? 'left-5' : 'left-0.5'}`} />
                </button>
                <span className="text-sm text-gray-700">{t('columnModal.visible')}</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleChange('is_sortable', !formData.is_sortable)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${formData.is_sortable ? 'bg-indigo-600' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_sortable ? 'left-5' : 'left-0.5'}`} />
                </button>
                <span className="text-sm text-gray-700">{t('columnModal.sortable')}</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleChange('is_filterable', !formData.is_filterable)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${formData.is_filterable ? 'bg-indigo-600' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_filterable ? 'left-5' : 'left-0.5'}`} />
                </button>
                <span className="text-sm text-gray-700">{t('columnModal.filterable')}</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleChange('is_searchable', !formData.is_searchable)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${formData.is_searchable ? 'bg-indigo-600' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_searchable ? 'left-5' : 'left-0.5'}`} />
                </button>
                <span className="text-sm text-gray-700">{t('columnModal.searchable')}</span>
              </div>
            </div>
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

export default ColumnModal;