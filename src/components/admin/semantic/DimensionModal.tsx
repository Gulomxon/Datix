import React, { useState, useEffect, useRef } from 'react';
import { X, AlertCircle, Calculator, Link, Search, ChevronDown, Database, Table, Columns } from 'lucide-react';
import { useTranslation } from '../../../hooks/useTranslation';
import {
  addDimension,
  updateDimension,
  getAllFolders,
  getAllDimensions,
  getDimensionTranslations,
  getAllFolderTranslations,
} from '../../../services/semanticService';
import { getAllTables, getColumnsByTableId, getAllSchemas } from '../../../services/metadataService';
import { getAllDataSources } from '../../../services/dataSourceService';
import {
  AGGREGATION_OPTIONS,
  FORMAT_PATTERNS,
  type SemanticDimension,
  type SemanticDimensionFormData,
  type DimensionDataType,
  type AggregationType,
  type SemanticFolder,
} from '../../../types/semantic';
import type { MetadataTable, MetadataColumn, MetadataSchema } from '../../../types/metadata';
import type { DataSource } from '../../../types/dataSource';

interface DimensionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editData: SemanticDimension | null;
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

const dataTypes: DimensionDataType[] = ['string', 'number', 'date', 'datetime', 'boolean'];

const initialFormData: Omit<SemanticDimensionFormData, 'translations'> = {
  folder_id: 0,
  table_id: 0,
  column_id: null,
  code: '',
  name: '',
  description: '',
  data_type: 'string',
  format_pattern: null,
  allow_select: true,
  allow_filter: true,
  allow_group: true,
  allow_order: true,
  default_aggregation: 'none',
  allowed_aggregations: ['none', 'count', 'count_distinct'],
  is_reference: false,
  reference_dimension_id: null,
  reference_display_column: null,
  is_calculated: false,
  expression: null,
  source_dimension_ids: [],
  order_index: 0,
  is_active: true,
};

const initialTranslations: TranslationInput[] = [
  { lang: 'en', name: '', description: '' },
  { lang: 'ru', name: '', description: '' },
  { lang: 'uz', name: '', description: '' },
];

type TabType = 'general' | 'behavior' | 'reference';

const DimensionModal: React.FC<DimensionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editData,
  folderId,
}) => {
  const { t, language } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('general');
  const [formData, setFormData] = useState(initialFormData);
  const [translations, setTranslations] = useState<TranslationInput[]>(initialTranslations);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Data
  const [folders, setFolders] = useState<SemanticFolder[]>([]);
  const [folderTranslations, setFolderTranslations] = useState<any[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [schemas, setSchemas] = useState<MetadataSchema[]>([]);
  const [tables, setTables] = useState<MetadataTable[]>([]);
  const [columns, setColumns] = useState<MetadataColumn[]>([]);
  const [dimensions, setDimensions] = useState<SemanticDimension[]>([]);

  // Search & Filter states
  const [folderSearch, setFolderSearch] = useState('');
  const [showFolderDropdown, setShowFolderDropdown] = useState(false);
  
  const [selectedDataSourceId, setSelectedDataSourceId] = useState<number | null>(null);
  const [selectedSchemaId, setSelectedSchemaId] = useState<number | null>(null);
  const [tableSearch, setTableSearch] = useState('');
  const [showTableDropdown, setShowTableDropdown] = useState(false);

  // Reference states
  const [refDataSourceId, setRefDataSourceId] = useState<number | null>(null);
  const [refSchemaId, setRefSchemaId] = useState<number | null>(null);
  const [refTableId, setRefTableId] = useState<number | null>(null);
  const [refColumns, setRefColumns] = useState<MetadataColumn[]>([]);

  const isEditMode = !!editData;

  // Load initial data
  useEffect(() => {
    if (isOpen) {
      const loadedFolders = getAllFolders();
      const loadedDataSources = getAllDataSources();
      const loadedSchemas = getAllSchemas();
      const loadedTables = getAllTables();
      const loadedDimensions = getAllDimensions();
      const loadedFolderTrans = getAllFolderTranslations();

      setFolders(loadedFolders);
      setFolderTranslations(loadedFolderTrans);
      setDataSources(loadedDataSources);
      setSchemas(loadedSchemas);
      setTables(loadedTables);
      setDimensions(loadedDimensions);

      if (editData) {
        const existingTranslations = getDimensionTranslations(editData.id);
        
        setFormData({
          folder_id: editData.folder_id,
          table_id: editData.table_id,
          column_id: editData.column_id,
          code: editData.code,
          name: editData.name,
          description: editData.description,
          data_type: editData.data_type,
          format_pattern: editData.format_pattern,
          allow_select: editData.allow_select,
          allow_filter: editData.allow_filter,
          allow_group: editData.allow_group,
          allow_order: editData.allow_order,
          default_aggregation: editData.default_aggregation,
          allowed_aggregations: editData.allowed_aggregations,
          is_reference: editData.is_reference,
          reference_dimension_id: editData.reference_dimension_id,
          reference_display_column: editData.reference_display_column,
          is_calculated: editData.is_calculated,
          expression: editData.expression,
          source_dimension_ids: editData.source_dimension_ids,
          order_index: editData.order_index,
          is_active: editData.is_active,
        });

        // Set filters based on existing table
        if (editData.table_id) {
          const table = loadedTables.find(t => t.id === editData.table_id);
          if (table) {
            setSelectedDataSourceId(table.data_source_id);
            setSelectedSchemaId(table.schema_id);
            setColumns(getColumnsByTableId(editData.table_id));
          }
        }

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
        setColumns([]);
        setSelectedDataSourceId(null);
        setSelectedSchemaId(null);
      }

      setActiveTab('general');
      setValidationErrors([]);
      setFolderSearch('');
      setTableSearch('');
    }
  }, [isOpen, editData, folderId]);

  // Load columns when table changes
  useEffect(() => {
    if (formData.table_id) {
      const cols = getColumnsByTableId(formData.table_id);
      setColumns(cols);
    } else {
      setColumns([]);
    }
  }, [formData.table_id]);

  // Load reference columns when ref table changes
  useEffect(() => {
    if (refTableId) {
      const cols = getColumnsByTableId(refTableId);
      setRefColumns(cols);
    } else {
      setRefColumns([]);
    }
  }, [refTableId]);

  // Filtered data
  const filteredFolders = folders.filter(f => 
    f.is_active && 
    (f.name.toLowerCase().includes(folderSearch.toLowerCase()) ||
     f.code.toLowerCase().includes(folderSearch.toLowerCase()))
  );

  const filteredSchemas = schemas.filter(s => 
    !selectedDataSourceId || s.data_source_id === selectedDataSourceId
  );

  const filteredTables = tables.filter(t => {
    if (!t.is_active) return false;
    if (selectedDataSourceId && t.data_source_id !== selectedDataSourceId) return false;
    if (selectedSchemaId && t.schema_id !== selectedSchemaId) return false;
    if (tableSearch) {
      const search = tableSearch.toLowerCase();
      return t.table_name.toLowerCase().includes(search) || 
             t.display_name?.toLowerCase().includes(search);
    }
    return true;
  });

  // Reference filtered data
  const refFilteredSchemas = schemas.filter(s => 
    !refDataSourceId || s.data_source_id === refDataSourceId
  );

  const refFilteredTables = tables.filter(t => {
    if (!t.is_active) return false;
    if (refDataSourceId && t.data_source_id !== refDataSourceId) return false;
    if (refSchemaId && t.schema_id !== refSchemaId) return false;
    return true;
  });

  const handleChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleColumnSelect = (columnId: number) => {
    const column = columns.find(c => c.id === columnId);
    if (column) {
      const table = tables.find(t => t.id === formData.table_id);
      const autoCode = `${table?.table_name?.toLowerCase() || 'col'}_${column.column_name.toLowerCase()}`;
      const detectedType = detectDataType(column.data_type);
      
      setFormData(prev => ({ 
        ...prev, 
        column_id: columnId,
        code: prev.code || autoCode, // Faqat bo'sh bo'lsa avtomatik
        data_type: detectedType,
        allowed_aggregations: getDefaultAggregations(detectedType),
      }));

      // Auto-fill English name from column display_name
      if (!translations.find(t => t.lang === 'en')?.name) {
        setTranslations(prev => prev.map(t => 
          t.lang === 'en' 
            ? { ...t, name: column.display_name || column.column_name }
            : t
        ));
      }
    }
  };

  const handleTableSelect = (tableId: number) => {
    setFormData(prev => ({ ...prev, table_id: tableId, column_id: null }));
    setShowTableDropdown(false);
    setTableSearch('');
  };

  const handleFolderSelect = (folderId: number) => {
    setFormData(prev => ({ ...prev, folder_id: folderId }));
    setShowFolderDropdown(false);
    setFolderSearch('');
  };

  const detectDataType = (sqlType: string): DimensionDataType => {
    const type = sqlType.toUpperCase();
    if (type.includes('INT') || type.includes('NUMBER') || type.includes('DECIMAL') || type.includes('FLOAT')) {
      return 'number';
    }
    if (type.includes('DATE') && !type.includes('TIME')) {
      return 'date';
    }
    if (type.includes('TIMESTAMP') || type.includes('DATETIME')) {
      return 'datetime';
    }
    if (type.includes('BOOL')) {
      return 'boolean';
    }
    return 'string';
  };

  const getDefaultAggregations = (dataType: DimensionDataType): AggregationType[] => {
    if (dataType === 'number') {
      return ['none', 'sum', 'avg', 'min', 'max', 'count'];
    }
    if (dataType === 'date' || dataType === 'datetime') {
      return ['none', 'min', 'max', 'count'];
    }
    return ['none', 'count', 'count_distinct'];
  };

  const handleTranslationChange = (lang: 'en' | 'ru' | 'uz', field: 'name' | 'description', value: string) => {
    setTranslations(prev =>
      prev.map(t => (t.lang === lang ? { ...t, [field]: value } : t))
    );
  };

  const handleAggregationToggle = (agg: AggregationType) => {
    setFormData(prev => {
      const current = prev.allowed_aggregations;
      if (current.includes(agg)) {
        return { ...prev, allowed_aggregations: current.filter(a => a !== agg) };
      } else {
        return { ...prev, allowed_aggregations: [...current, agg] };
      }
    });
  };

  const getFolderDisplayName = (folder: SemanticFolder): string => {
    const trans = folderTranslations.find(t => t.folder_id === folder.id && t.lang === language);
    return trans?.name || folder.name;
  };

  const getFolderPath = (folderId: number): string => {
    const path: string[] = [];
    let current = folders.find(f => f.id === folderId);
    while (current) {
      path.unshift(getFolderDisplayName(current));
      current = current.parent_id ? folders.find(f => f.id === current!.parent_id) : undefined;
    }
    return path.join(' → ');
  };

  const validateForm = (): boolean => {
    const errors: string[] = [];

    if (!formData.folder_id) {
      errors.push(t('semantic.validation.folderRequired'));
    }
    if (!formData.code.trim()) {
      errors.push(t('semantic.validation.codeRequired'));
    }
    if (!formData.is_calculated && !formData.table_id) {
      errors.push(t('semantic.validation.tableRequired'));
    }
    if (formData.is_calculated && !formData.expression?.trim()) {
      errors.push(t('semantic.validation.expressionRequired'));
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

    const dataToSave: SemanticDimensionFormData = {
      ...formData,
      name: enTranslation?.name || '',
      description: enTranslation?.description || '',
      translations: translations,
    };

    if (isEditMode && editData) {
      updateDimension(editData.id, dataToSave);
    } else {
      addDimension(dataToSave);
    }
    onSave();
  };

  if (!isOpen) return null;

  const selectedFolder = folders.find(f => f.id === formData.folder_id);
  const selectedTable = tables.find(t => t.id === formData.table_id);

  const tabs: { id: TabType; label: string }[] = [
    { id: 'general', label: t('semantic.general') },
    { id: 'behavior', label: t('semantic.behavior') },
    { id: 'reference', label: t('semantic.reference') },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100">
              {formData.is_calculated ? (
                <Calculator size={20} className="text-blue-600" />
              ) : (
                <Columns size={20} className="text-blue-600" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {isEditMode ? t('semantic.editDimension') : t('semantic.addDimension')}
              </h2>
              {formData.is_calculated && (
                <p className="text-sm text-orange-600">{t('semantic.calculatedDimension')}</p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 px-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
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
        <div className="flex-1 overflow-y-auto p-6">
          {/* General Tab */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              {/* Calculated Toggle */}
              <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-200">
                <div>
                  <p className="font-medium text-gray-900">{t('semantic.calculatedDimension')}</p>
                  <p className="text-sm text-gray-500">{t('semantic.calculatedDimensionHint')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange('is_calculated', !formData.is_calculated)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    formData.is_calculated ? 'bg-orange-500' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                      formData.is_calculated ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Folder Selection with Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('semantic.folder')} *
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowFolderDropdown(!showFolderDropdown)}
                    className="w-full flex items-center justify-between px-4 py-2.5 border border-gray-200 rounded-lg hover:border-gray-300 text-left"
                  >
                    <span className={selectedFolder ? 'text-gray-900' : 'text-gray-400'}>
                      {selectedFolder ? getFolderPath(selectedFolder.id) : t('semantic.selectFolder')}
                    </span>
                    <ChevronDown size={16} className="text-gray-400" />
                  </button>

                  {showFolderDropdown && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowFolderDropdown(false)} />
                      <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
                        <div className="p-2 border-b border-gray-100">
                          <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type="text"
                              value={folderSearch}
                              onChange={e => setFolderSearch(e.target.value)}
                              placeholder={t('common.search')}
                              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              autoFocus
                            />
                          </div>
                        </div>
                        <div className="max-h-60 overflow-y-auto">
                          {filteredFolders.length === 0 ? (
                            <p className="p-3 text-sm text-gray-500 text-center">{t('common.noResults')}</p>
                          ) : (
                            filteredFolders.map(folder => (
                              <button
                                key={folder.id}
                                type="button"
                                onClick={() => handleFolderSelect(folder.id)}
                                className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 ${
                                  formData.folder_id === folder.id ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700'
                                }`}
                              >
                                {getFolderPath(folder.id)}
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Table Selection with Filters */}
                <div className="space-y-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="font-medium text-gray-900 flex items-center gap-2">
                    <Database size={16} />
                    {t('semantic.sourceSelection')}
                  </h4>

                  {/* Database & Schema Filters */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {t('semantic.database')}
                      </label>
                      <select
                        value={selectedDataSourceId || ''}
                        onChange={e => {
                          setSelectedDataSourceId(e.target.value ? parseInt(e.target.value) : null);
                          setSelectedSchemaId(null);
                          setFormData(prev => ({ ...prev, table_id: 0, column_id: null }));
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">{t('semantic.allDatabases')}</option>
                        {dataSources.filter(ds => ds.is_active).map(ds => (
                          <option key={ds.id} value={ds.id}>{ds.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {t('semantic.schema')}
                      </label>
                      <select
                        value={selectedSchemaId || ''}
                        onChange={e => {
                          setSelectedSchemaId(e.target.value ? parseInt(e.target.value) : null);
                          setFormData(prev => ({ ...prev, table_id: 0, column_id: null }));
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">{t('semantic.allSchemas')}</option>
                        {filteredSchemas.filter(s => s.is_active).map(s => (
                          <option key={s.id} value={s.id}>{s.schema_name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Table Selection with Search */}
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      {t('semantic.table')} *
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowTableDropdown(!showTableDropdown)}
                        className="w-full flex items-center justify-between px-3 py-2 border border-gray-200 rounded-lg hover:border-gray-300 text-left bg-white"
                      >
                        <span className={selectedTable ? 'text-gray-900' : 'text-gray-400'}>
                          {selectedTable ? (selectedTable.display_name || selectedTable.table_name) : t('semantic.selectTable')}
                        </span>
                        <ChevronDown size={16} className="text-gray-400" />
                      </button>

                      {showTableDropdown && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setShowTableDropdown(false)} />
                          <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
                            <div className="p-2 border-b border-gray-100">
                              <div className="relative">
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                  type="text"
                                  value={tableSearch}
                                  onChange={e => setTableSearch(e.target.value)}
                                  placeholder={t('common.search')}
                                  className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                  autoFocus
                                />
                              </div>
                            </div>
                            <div className="max-h-60 overflow-y-auto">
                              {filteredTables.length === 0 ? (
                                <p className="p-3 text-sm text-gray-500 text-center">{t('common.noResults')}</p>
                              ) : (
                                filteredTables.map(table => {
                                  const schema = schemas.find(s => s.id === table.schema_id);
                                  return (
                                    <button
                                      key={table.id}
                                      type="button"
                                      onClick={() => handleTableSelect(table.id)}
                                      className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 ${
                                        formData.table_id === table.id ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between">
                                        <span>{table.display_name || table.table_name}</span>
                                        <span className="text-xs text-gray-400">{schema?.schema_name}</span>
                                      </div>
                                    </button>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Column Selection - faqat calculated bo'lmaganda */}
                  {formData.table_id > 0 && !formData.is_calculated && (
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {t('semantic.column')} *
                      </label>
                      <select
                        value={formData.column_id || ''}
                        onChange={e => handleColumnSelect(parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                      >
                        <option value="">{t('semantic.selectColumn')}</option>
                        {columns.map(col => (
                          <option key={col.id} value={col.id}>
                            {col.display_name || col.column_name} ({col.data_type})
                          </option>
                        ))}
                      </select>
                    </div>
              )}
            </div>

              {/* Expression (for calculated) */}
              {formData.is_calculated && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('semantic.expression')} *
                  </label>
                  <textarea
                    value={formData.expression || ''}
                    onChange={e => handleChange('expression', e.target.value)}
                    placeholder="first_name || ' ' || last_name"
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">{t('semantic.expressionHint')}</p>
                </div>
              )}

              {/* Translations */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  {t('semantic.translations')}
                  <span className="text-xs font-normal text-red-500">*</span>
                </h3>

                <div className="grid grid-cols-1 gap-3">
                  {languages.map(lang => {
                    const trans = translations.find(t => t.lang === lang.code);
                    return (
                      <div
                        key={lang.code}
                        className="flex items-center gap-4 p-3 border border-gray-200 rounded-lg bg-gray-50/50"
                      >
                        <div className="flex items-center gap-2 w-24">
                          <span className="text-lg">{lang.flag}</span>
                          <span className="text-xs font-medium text-gray-600">{lang.label}</span>
                        </div>
                        <input
                          type="text"
                          value={trans?.name || ''}
                          onChange={e => handleTranslationChange(lang.code, 'name', e.target.value)}
                          placeholder={t('semantic.name')}
                          className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <input
                          type="text"
                          value={trans?.description || ''}
                          onChange={e => handleTranslationChange(lang.code, 'description', e.target.value)}
                          placeholder={t('semantic.description')}
                          className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Code & Data Type */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('semantic.code')} *
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={e => handleChange('code', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))}
                    placeholder="emp_first_name"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('semantic.dataType')}
                  </label>
                  <select
                    value={formData.data_type}
                    onChange={e => handleChange('data_type', e.target.value as DimensionDataType)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {dataTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('semantic.formatPattern')}
                  </label>
                  <select
                    value={formData.format_pattern || ''}
                    onChange={e => handleChange('format_pattern', e.target.value || null)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {FORMAT_PATTERNS.map(fp => (
                      <option key={fp.value || 'default'} value={fp.value || ''}>
                        {fp.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Behavior Tab */}
          {activeTab === 'behavior' && (
            <div className="space-y-6">
              {/* Permissions */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-4">{t('semantic.permissions')}</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { key: 'allow_select', label: t('semantic.allowSelect'), hint: t('semantic.allowSelectHint') },
                    { key: 'allow_filter', label: t('semantic.allowFilter'), hint: t('semantic.allowFilterHint') },
                    { key: 'allow_group', label: t('semantic.allowGroup'), hint: t('semantic.allowGroupHint') },
                    { key: 'allow_order', label: t('semantic.allowOrder'), hint: t('semantic.allowOrderHint') },
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{item.label}</p>
                        <p className="text-xs text-gray-500">{item.hint}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleChange(item.key as keyof typeof formData, !formData[item.key as keyof typeof formData])}
                        className={`relative w-10 h-5 rounded-full transition-colors ${
                          formData[item.key as keyof typeof formData] ? 'bg-indigo-600' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                            formData[item.key as keyof typeof formData] ? 'left-5' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Aggregations */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">{t('semantic.defaultAggregation')}</h3>
                <select
                  value={formData.default_aggregation}
                  onChange={e => handleChange('default_aggregation', e.target.value as AggregationType)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
                >
                  {AGGREGATION_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>

                <h3 className="text-sm font-semibold text-gray-900 mb-2">{t('semantic.allowedAggregations')}</h3>
                <div className="flex flex-wrap gap-2">
                  {AGGREGATION_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleAggregationToggle(opt.value)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        formData.allowed_aggregations.includes(opt.value)
                          ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                          : 'bg-gray-100 text-gray-600 border border-gray-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Order & Active */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('semantic.orderIndex')}
                  </label>
                  <input
                    type="number"
                    value={formData.order_index}
                    onChange={e => handleChange('order_index', parseInt(e.target.value) || 0)}
                    min={0}
                    className="w-24 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-3">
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
            </div>
          )}

          {/* Reference Tab */}
          {activeTab === 'reference' && (
            <div className="space-y-6">
              {/* Reference Toggle */}
              <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div>
                  <p className="font-medium text-gray-900">{t('semantic.isReference')}</p>
                  <p className="text-sm text-gray-500">{t('semantic.isReferenceHint')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange('is_reference', !formData.is_reference)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    formData.is_reference ? 'bg-purple-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                      formData.is_reference ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Reference Configuration */}
              {formData.is_reference && (
                <div className="space-y-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="font-medium text-gray-900 flex items-center gap-2">
                    <Link size={16} />
                    {t('semantic.referenceTarget')}
                  </h4>

                  {/* Reference Database & Schema */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {t('semantic.database')}
                      </label>
                      <select
                        value={refDataSourceId || ''}
                        onChange={e => {
                          setRefDataSourceId(e.target.value ? parseInt(e.target.value) : null);
                          setRefSchemaId(null);
                          setRefTableId(null);
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">{t('semantic.allDatabases')}</option>
                        {dataSources.filter(ds => ds.is_active).map(ds => (
                          <option key={ds.id} value={ds.id}>{ds.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {t('semantic.schema')}
                      </label>
                      <select
                        value={refSchemaId || ''}
                        onChange={e => {
                          setRefSchemaId(e.target.value ? parseInt(e.target.value) : null);
                          setRefTableId(null);
                        }}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">{t('semantic.allSchemas')}</option>
                        {refFilteredSchemas.filter(s => s.is_active).map(s => (
                          <option key={s.id} value={s.id}>{s.schema_name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Reference Table & Column */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {t('semantic.table')}
                      </label>
                      <select
                        value={refTableId || ''}
                        onChange={e => setRefTableId(e.target.value ? parseInt(e.target.value) : null)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">{t('semantic.selectTable')}</option>
                        {refFilteredTables.map(table => (
                          <option key={table.id} value={table.id}>
                            {table.display_name || table.table_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {t('semantic.displayColumn')}
                      </label>
                      <select
                        value={formData.reference_display_column || ''}
                        onChange={e => handleChange('reference_display_column', e.target.value || null)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        disabled={!refTableId}
                      >
                        <option value="">{t('semantic.selectColumn')}</option>
                        {refColumns.map(col => (
                          <option key={col.id} value={col.column_name}>
                            {col.display_name || col.column_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700">
                      {t('semantic.referenceInfo')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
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

export default DimensionModal;