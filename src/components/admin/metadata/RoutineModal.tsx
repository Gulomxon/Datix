import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from '../../../hooks/useTranslation.ts';
import { addRoutine, updateRoutine, getSchemasByDataSource } from '../../../services/metadataService.ts';
import type { MetadataRoutine, MetadataSchema, RoutineFormData, RoutineParameter, RoutineType } from '../../../types/metadata.ts';
import type { DataSource } from '../../../types/dataSource.ts';

interface RoutineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editData: MetadataRoutine | null;
  schemaId: number | null;
  dataSourceId: number | null;
  schemas: MetadataSchema[];
  dataSources: DataSource[];
}

const routineTypes: RoutineType[] = ['function', 'procedure', 'trigger', 'package'];
const paramDirections = ['IN', 'OUT', 'INOUT'] as const;
const dataTypes = ['VARCHAR2', 'NUMBER', 'DATE', 'BOOLEAN', 'CLOB', 'BLOB', 'INTEGER', 'TIMESTAMP'];

const emptyParameter: RoutineParameter = {
  name: '',
  data_type: 'VARCHAR2',
  direction: 'IN',
  default_value: null,
  description: '',
};

const initialFormData: RoutineFormData = {
  data_source_id: 0,
  schema_id: 0,
  routine_name: '',
  display_name: '',
  description: '',
  type: 'function',
  return_type: 'NUMBER',
  parameters: [],
  source_code: '',
  is_deterministic: false,
  owner: '',
  is_active: true,
};

const RoutineModal: React.FC<RoutineModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editData,
  schemaId,
  dataSourceId,
  schemas,
  dataSources,
}) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<RoutineFormData>(initialFormData);
  const [availableSchemas, setAvailableSchemas] = useState<MetadataSchema[]>([]);

  const isEditMode = !!editData;

  useEffect(() => {
    if (editData) {
      setFormData({
        data_source_id: editData.data_source_id,
        schema_id: editData.schema_id,
        routine_name: editData.routine_name,
        display_name: editData.display_name,
        description: editData.description,
        type: editData.type,
        return_type: editData.return_type || 'NUMBER',
        parameters: editData.parameters || [],
        source_code: editData.source_code,
        is_deterministic: editData.is_deterministic,
        owner: editData.owner,
        is_active: editData.is_active,
      });
      setAvailableSchemas(getSchemasByDataSource(editData.data_source_id));
    } else {
      setFormData({
        ...initialFormData,
        data_source_id: dataSourceId || 0,
        schema_id: schemaId || 0,
      });
      if (dataSourceId) {
        setAvailableSchemas(getSchemasByDataSource(dataSourceId));
      }
    }
  }, [editData, schemaId, dataSourceId, isOpen]);

  const handleChange = (field: keyof RoutineFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    if (field === 'data_source_id') {
      setAvailableSchemas(getSchemasByDataSource(value));
      setFormData(prev => ({ ...prev, schema_id: 0 }));
    }
  };

  const handleParameterChange = (index: number, field: keyof RoutineParameter, value: any) => {
    const newParams = [...formData.parameters];
    newParams[index] = { ...newParams[index], [field]: value };
    setFormData(prev => ({ ...prev, parameters: newParams }));
  };

  const addParameter = () => {
    setFormData(prev => ({
      ...prev,
      parameters: [...prev.parameters, { ...emptyParameter }],
    }));
  };

  const removeParameter = (index: number) => {
    setFormData(prev => ({
      ...prev,
      parameters: prev.parameters.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = () => {
    if (!formData.routine_name || !formData.schema_id) return;

    if (isEditMode && editData) {
      updateRoutine(editData.id, formData);
    } else {
      addRoutine(formData);
    }
    onSave();
  };

  if (!isOpen) return null;

  const isValid = formData.routine_name && formData.schema_id && formData.data_source_id;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-3xl mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditMode ? t('routineModal.editTitle') : t('routineModal.addTitle')}
          </h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Data Source & Schema */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('routineModal.dataSource')} *
              </label>
              <select
                value={formData.data_source_id}
                onChange={e => handleChange('data_source_id', parseInt(e.target.value))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value={0}>{t('routineModal.selectDataSource')}</option>
                {dataSources.map(ds => (
                  <option key={ds.id} value={ds.id}>{ds.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('routineModal.schema')} *
              </label>
              <select
                value={formData.schema_id}
                onChange={e => handleChange('schema_id', parseInt(e.target.value))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                disabled={!formData.data_source_id}
              >
                <option value={0}>{t('routineModal.selectSchema')}</option>
                {availableSchemas.map(s => (
                  <option key={s.id} value={s.id}>{s.schema_name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Name & Type */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('routineModal.routineName')} *
              </label>
              <input
                type="text"
                value={formData.routine_name}
                onChange={e => handleChange('routine_name', e.target.value)}
                placeholder="GET_EMPLOYEE_SALARY"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('routineModal.type')}
              </label>
              <select
                value={formData.type}
                onChange={e => handleChange('type', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {routineTypes.map(type => (
                  <option key={type} value={type}>{t(`routineModal.types.${type}`)}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Display Name & Return Type (for functions) */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('routineModal.displayName')}
              </label>
              <input
                type="text"
                value={formData.display_name}
                onChange={e => handleChange('display_name', e.target.value)}
                placeholder="Get Employee Salary"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            {formData.type === 'function' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('routineModal.returnType')}
                </label>
                <select
                  value={formData.return_type}
                  onChange={e => handleChange('return_type', e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {dataTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('routineModal.description')}
            </label>
            <textarea
              value={formData.description}
              onChange={e => handleChange('description', e.target.value)}
              placeholder={t('routineModal.descriptionPlaceholder')}
              rows={2}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {/* Parameters */}
          {formData.type !== 'trigger' && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-gray-700">{t('routineModal.parameters')}</h4>
                <button
                  onClick={addParameter}
                  className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700"
                >
                  <Plus size={16} />
                  <span>{t('routineModal.addParameter')}</span>
                </button>
              </div>

              {formData.parameters.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">{t('routineModal.noParameters')}</p>
              ) : (
                <div className="space-y-3">
                  {formData.parameters.map((param, index) => (
                    <div key={index} className="flex items-start gap-3 bg-white p-3 rounded-lg border border-gray-200">
                      <div className="flex-1 grid grid-cols-4 gap-2">
                        <input
                          type="text"
                          value={param.name}
                          onChange={e => handleParameterChange(index, 'name', e.target.value)}
                          placeholder={t('routineModal.paramName')}
                          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <select
                          value={param.data_type}
                          onChange={e => handleParameterChange(index, 'data_type', e.target.value)}
                          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {dataTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                        <select
                          value={param.direction}
                          onChange={e => handleParameterChange(index, 'direction', e.target.value)}
                          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {paramDirections.map(dir => (
                            <option key={dir} value={dir}>{dir}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={param.default_value || ''}
                          onChange={e => handleParameterChange(index, 'default_value', e.target.value || null)}
                          placeholder={t('routineModal.defaultValue')}
                          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <button
                        onClick={() => removeParameter(index)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Source Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('routineModal.sourceCode')}
            </label>
            <textarea
              value={formData.source_code}
              onChange={e => handleChange('source_code', e.target.value)}
              placeholder={t('routineModal.sourceCodePlaceholder')}
              rows={8}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm resize-none"
            />
          </div>

          {/* Owner & Toggles */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('routineModal.owner')}
              </label>
              <input
                type="text"
                value={formData.owner}
                onChange={e => handleChange('owner', e.target.value)}
                placeholder="admin"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex items-center gap-3 pt-6">
              <button
                type="button"
                onClick={() => handleChange('is_deterministic', !formData.is_deterministic)}
                className={`relative w-10 h-5 rounded-full transition-colors ${formData.is_deterministic ? 'bg-indigo-600' : 'bg-gray-300'}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_deterministic ? 'left-5' : 'left-0.5'}`} />
              </button>
              <span className="text-sm text-gray-700">{t('routineModal.deterministic')}</span>
            </div>
            <div className="flex items-center gap-3 pt-6">
              <button
                type="button"
                onClick={() => handleChange('is_active', !formData.is_active)}
                className={`relative w-10 h-5 rounded-full transition-colors ${formData.is_active ? 'bg-green-600' : 'bg-gray-300'}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_active ? 'left-5' : 'left-0.5'}`} />
              </button>
              <span className="text-sm text-gray-700">{t('routineModal.active')}</span>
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

export default RoutineModal;