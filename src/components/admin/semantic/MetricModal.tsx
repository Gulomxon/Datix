import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Hash, Calculator } from 'lucide-react';
import { useTranslation } from '../../../hooks/useTranslation';
import {
  addMetric,
  updateMetric,
  getAllFolders,
  getAllDimensions,
  getAllMetricTranslations,
} from '../../../services/semanticService';
import {
  FORMAT_PATTERNS,
  type SemanticMetric,
  type SemanticMetricFormData,
  type MetricAggregationType,
  type SemanticFolder,
  type SemanticDimension,
} from '../../../types/semantic';

interface MetricModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editData: SemanticMetric | null;
  folderId: number | null;
}

interface TranslationInput {
  lang: 'en' | 'ru' | 'uz';
  name: string;
  description: string;
}

const languages: { code: 'en' | 'ru' | 'uz'; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'uz', label: "O'zbek", flag: '🇺🇿' },
];

const aggregationTypes: { value: MetricAggregationType; label: string; description: string }[] = [
  { value: 'sum', label: 'SUM', description: 'Sum of values' },
  { value: 'avg', label: 'AVG', description: 'Average of values' },
  { value: 'count', label: 'COUNT', description: 'Count of rows' },
  { value: 'count_distinct', label: 'COUNT DISTINCT', description: 'Count of unique values' },
  { value: 'min', label: 'MIN', description: 'Minimum value' },
  { value: 'max', label: 'MAX', description: 'Maximum value' },
  { value: 'custom', label: 'Custom', description: 'Custom SQL expression' },
];

const initialFormData: Omit<SemanticMetricFormData, 'translations'> = {
  folder_id: 0,
  code: '',
  name: '',
  description: '',
  base_dimension_id: null,
  aggregation_type: 'sum',
  expression: null,
  format_pattern: '#,##0.00',
  allow_filter: true,
  allow_order: true,
  source_dimension_ids: [],
  order_index: 0,
  is_active: true,
};

const initialTranslations: TranslationInput[] = [
  { lang: 'en', name: '', description: '' },
  { lang: 'ru', name: '', description: '' },
  { lang: 'uz', name: '', description: '' },
];

const MetricModal: React.FC<MetricModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editData,
  folderId,
}) => {
  const { t, language } = useTranslation();
  const [formData, setFormData] = useState(initialFormData);
  const [translations, setTranslations] = useState<TranslationInput[]>(initialTranslations);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Data
  const [folders, setFolders] = useState<SemanticFolder[]>([]);
  const [dimensions, setDimensions] = useState<SemanticDimension[]>([]);

  const isEditMode = !!editData;

  useEffect(() => {
    if (isOpen) {
      setFolders(getAllFolders());
      setDimensions(getAllDimensions());

      if (editData) {
        const existingTranslations = getAllMetricTranslations().filter(
          t => t.metric_id === editData.id
        );

        setFormData({
          folder_id: editData.folder_id,
          code: editData.code,
          name: editData.name,
          description: editData.description,
          base_dimension_id: editData.base_dimension_id,
          aggregation_type: editData.aggregation_type,
          expression: editData.expression,
          format_pattern: editData.format_pattern,
          allow_filter: editData.allow_filter,
          allow_order: editData.allow_order,
          source_dimension_ids: editData.source_dimension_ids,
          order_index: editData.order_index,
          is_active: editData.is_active,
        });

        setTranslations(
          languages.map(lang => {
            const existing = existingTranslations.find(t => t.lang === lang.code);
            return {
              lang: lang.code,
              name: existing?.name || '',
              description: existing?.description || '',
            };
          })
        );
      } else {
        setFormData({
          ...initialFormData,
          folder_id: folderId || 0,
        });
        setTranslations(initialTranslations.map(t => ({ ...t, name: '', description: '' })));
      }

      setValidationErrors([]);
    }
  }, [isOpen, editData, folderId]);

  const handleChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTranslationChange = (lang: 'en' | 'ru' | 'uz', field: 'name' | 'description', value: string) => {
    setTranslations(prev =>
      prev.map(t => (t.lang === lang ? { ...t, [field]: value } : t))
    );

    // Auto-fill code from English name
    if (lang === 'en' && field === 'name' && !formData.code) {
      const code = value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      setFormData(prev => ({ ...prev, code }));
    }
  };

  const validateForm = (): boolean => {
    const errors: string[] = [];

    if (!formData.folder_id) {
      errors.push(t('semantic.validation.folderRequired'));
    }
    if (!formData.code.trim()) {
      errors.push(t('semantic.validation.codeRequired'));
    }
    if (formData.aggregation_type === 'custom' && !formData.expression?.trim()) {
      errors.push(t('semantic.validation.expressionRequired'));
    }
    if (formData.aggregation_type !== 'custom' && !formData.base_dimension_id) {
      errors.push(t('semantic.validation.baseDimensionRequired'));
    }

    languages.forEach(lang => {
      const trans = translations.find(t => t.lang === lang.code);
      if (!trans?.name.trim()) {
        errors.push(`${lang.flag} ${lang.label}: ${t('semantic.validation.nameRequired')}`);
      }
    });

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const enTranslation = translations.find(t => t.lang === 'en');

    const dataToSave: SemanticMetricFormData = {
      ...formData,
      name: enTranslation?.name || '',
      description: enTranslation?.description || '',
      translations: translations,
    };

    if (isEditMode && editData) {
      updateMetric(editData.id, dataToSave);
    } else {
      addMetric(dataToSave);
    }
    onSave();
  };

  if (!isOpen) return null;

  const isCustom = formData.aggregation_type === 'custom';
  const numericDimensions = dimensions.filter(d => d.data_type === 'number' && d.is_active);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100">
              {isCustom ? (
                <Calculator size={20} className="text-green-600" />
              ) : (
                <Hash size={20} className="text-green-600" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {isEditMode ? t('semantic.editMetric') : t('semantic.addMetric')}
              </h2>
              <p className="text-sm text-gray-500">{t('semantic.metricSubtitle')}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <X size={20} />
          </button>
        </div>

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle size={18} className="text-red-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-800">{t('semantic.validation.fixErrors')}</p>
                <ul className="mt-1 text-sm text-red-600 list-disc list-inside">
                  {validationErrors.map((error, idx) => (
                    <li key={idx}>{error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Translations */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              {t('semantic.translations')}
              <span className="text-xs font-normal text-red-500">*</span>
            </h3>

            <div className="grid grid-cols-1 gap-4">
              {languages.map(lang => {
                const trans = translations.find(t => t.lang === lang.code);
                return (
                  <div
                    key={lang.code}
                    className="p-4 border border-gray-200 rounded-lg bg-gray-50/50"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">{lang.flag}</span>
                      <span className="text-sm font-medium text-gray-700">{lang.label}</span>
                      <span className="text-xs text-red-500">*</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          {t('semantic.name')}
                        </label>
                        <input
                          type="text"
                          value={trans?.name || ''}
                          onChange={e => handleTranslationChange(lang.code, 'name', e.target.value)}
                          placeholder={lang.code === 'en' ? 'Total Salary' : lang.code === 'ru' ? 'Общая зарплата' : 'Jami maosh'}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          {t('semantic.description')}
                        </label>
                        <input
                          type="text"
                          value={trans?.description || ''}
                          onChange={e => handleTranslationChange(lang.code, 'description', e.target.value)}
                          placeholder={t('semantic.descriptionPlaceholder')}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Code & Folder */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('semantic.code')} *
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={e => handleChange('code', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))}
                placeholder="total_salary"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('semantic.folder')} *
              </label>
              <select
                value={formData.folder_id || ''}
                onChange={e => handleChange('folder_id', parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">{t('semantic.selectFolder')}</option>
                {folders.filter(f => f.is_active).map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Aggregation Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('semantic.aggregationType')} *
            </label>
            <div className="grid grid-cols-4 gap-2">
              {aggregationTypes.map(agg => (
                <button
                  key={agg.value}
                  type="button"
                  onClick={() => handleChange('aggregation_type', agg.value)}
                  className={`p-3 rounded-lg border text-center transition-colors ${
                    formData.aggregation_type === agg.value
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <p className="font-mono font-medium text-sm">{agg.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Base Dimension (for non-custom) */}
          {!isCustom && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('semantic.baseDimension')} *
              </label>
              <select
                value={formData.base_dimension_id || ''}
                onChange={e => handleChange('base_dimension_id', parseInt(e.target.value) || null)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">{t('semantic.selectDimension')}</option>
                {numericDimensions.map(dim => (
                  <option key={dim.id} value={dim.id}>{dim.name} ({dim.code})</option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">{t('semantic.baseDimensionHint')}</p>
            </div>
          )}

          {/* Expression (for custom) */}
          {isCustom && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('semantic.expression')} *
              </label>
              <textarea
                value={formData.expression || ''}
                onChange={e => handleChange('expression', e.target.value)}
                placeholder="SUM(salary) / COUNT(DISTINCT employee_id)"
                rows={3}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">{t('semantic.metricExpressionHint')}</p>
            </div>
          )}

          {/* Format & Behavior */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('semantic.formatPattern')}
              </label>
              <select
                value={formData.format_pattern || ''}
                onChange={e => handleChange('format_pattern', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {FORMAT_PATTERNS.map(fp => (
                  <option key={fp.value || 'default'} value={fp.value || ''}>
                    {fp.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">{t('semantic.allowFilter')}</span>
                <button
                  type="button"
                  onClick={() => handleChange('allow_filter', !formData.allow_filter)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${
                    formData.allow_filter ? 'bg-indigo-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                      formData.allow_filter ? 'left-5' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">{t('semantic.allowOrder')}</span>
                <button
                  type="button"
                  onClick={() => handleChange('allow_order', !formData.allow_order)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${
                    formData.allow_order ? 'bg-indigo-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                      formData.allow_order ? 'left-5' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Active */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleChange('is_active', !formData.is_active)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                formData.is_active ? 'bg-green-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                  formData.is_active ? 'left-7' : 'left-1'
                }`}
              />
            </button>
            <span className="text-sm text-gray-700">{t('semantic.active')}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
          >
            {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MetricModal;