import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, AlertTriangle, Filter, Info } from 'lucide-react';
import { useTranslation } from '../../../hooks/useTranslation.ts';
import { 
  addTable, 
  updateTable, 
  getSchemasByDataSource,
  getAllTables,
  getColumnsByTableId 
} from '../../../services/metadataService.ts';
import type { 
  MetadataTable, 
  MetadataSchema, 
  MetadataColumn,
  TableFormData, 
  TableType, 
  SizeCategory, 
  AccessLevel, 
  RefreshFrequency,
  FilterableConfig,
  RequiredFilter
} from '../../../types/metadata.ts';
import type { DataSource } from '../../../types/dataSource.ts';

interface TableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editData: MetadataTable | null;
  schemaId: number | null;
  dataSourceId: number | null;
  schemas: MetadataSchema[];
  dataSources: DataSource[];
}

type TabType = 'general' | 'filters' | 'settings' | 'advanced';

const tableTypes: TableType[] = ['table', 'view', 'materialized_view', 'temp_table', 'spravochnik'];
const sizeCategories: SizeCategory[] = ['small', 'medium', 'high', 'super_high'];
const accessLevels: AccessLevel[] = ['public', 'restricted', 'confidential'];
const refreshFrequencies: (RefreshFrequency)[] = [null, 'realtime', 'hourly', 'daily', 'weekly', 'monthly'];
const filterTypes = ['dropdown', 'date', 'date_range', 'text', 'number'] as const;
const filterOperators = ['=', '>', '<', '>=', '<=', 'BETWEEN', 'LIKE', 'IN'] as const;

const emptyFilterableConfig: FilterableConfig = {
  is_filter_source: true,
  value_column: '',
  display_column: '',
  parent_filter_table_id: null,
  parent_filter_column: null,
  order_by: '',
  where_clause: '',
};

const createEmptyRequiredFilter = (): RequiredFilter => ({
  column_name: '',
  filter_table_id: null,
  filter_type: 'text',
  is_required: true,
  default_value: null,
  default_operator: '=',
});

const initialFormData: TableFormData = {
  data_source_id: 0,
  schema_id: 0,
  table_name: '',
  display_name: '',
  description: '',
  type: 'table',
  row_count: 0,
  size_category: 'small',
  size_mb: 0,
  is_full_scan_allowed: true,
  max_rows_recommendation: 10000,
  is_filter_source: false,
  filterable_config: null,
  required_filters: [],
  is_filterable: true,
  filter_columns: [],
  primary_key: '',
  is_partitioned: false,
  partition_key: '',
  refresh_frequency: null,
  owner: '',
  is_sensitive: false,
  access_level: 'public',
  has_audit_columns: false,
  default_order_by: '',
  cache_ttl: 300,
  is_active: true,
};

const TableModal: React.FC<TableModalProps> = ({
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
  const [activeTab, setActiveTab] = useState<TabType>('general');
  const [formData, setFormData] = useState<TableFormData>(initialFormData);
  const [filterColumnsText, setFilterColumnsText] = useState('');
  const [availableSchemas, setAvailableSchemas] = useState<MetadataSchema[]>([]);
  const [tableColumns, setTableColumns] = useState<MetadataColumn[]>([]);
  const [allFilterableTables, setAllFilterableTables] = useState<MetadataTable[]>([]);

  const isEditMode = !!editData;

  // Load filterable tables
  useEffect(() => {
    if (isOpen) {
      const tables = getAllTables().filter(t => t.is_filter_source && t.id !== editData?.id);
      setAllFilterableTables(tables);
    }
  }, [isOpen, editData]);

  // Load columns when table is being edited
  useEffect(() => {
    if (isOpen && editData) {
      setTableColumns(getColumnsByTableId(editData.id));
    }
  }, [isOpen, editData]);

  useEffect(() => {
    if (editData) {
      setFormData({
        data_source_id: editData.data_source_id,
        schema_id: editData.schema_id,
        table_name: editData.table_name,
        display_name: editData.display_name,
        description: editData.description,
        type: editData.type,
        row_count: editData.row_count,
        size_category: editData.size_category,
        size_mb: editData.size_mb,
        is_full_scan_allowed: editData.is_full_scan_allowed,
        max_rows_recommendation: editData.max_rows_recommendation,
        is_filter_source: editData.is_filter_source || false,
        filterable_config: editData.filterable_config || null,
        required_filters: editData.required_filters || [],
        is_filterable: editData.is_filterable,
        filter_columns: editData.filter_columns || [],
        primary_key: editData.primary_key || '',
        is_partitioned: editData.is_partitioned,
        partition_key: editData.partition_key || '',
        refresh_frequency: editData.refresh_frequency,
        owner: editData.owner,
        is_sensitive: editData.is_sensitive,
        access_level: editData.access_level,
        has_audit_columns: editData.has_audit_columns,
        default_order_by: editData.default_order_by,
        cache_ttl: editData.cache_ttl,
        is_active: editData.is_active,
      });
      setFilterColumnsText((editData.filter_columns || []).join(', '));
      setAvailableSchemas(getSchemasByDataSource(editData.data_source_id));
    } else {
      setFormData({
        ...initialFormData,
        data_source_id: dataSourceId || 0,
        schema_id: schemaId || 0,
      });
      setFilterColumnsText('');
      if (dataSourceId) {
        setAvailableSchemas(getSchemasByDataSource(dataSourceId));
      }
    }
    setActiveTab('general');
  }, [editData, schemaId, dataSourceId, isOpen]);

  const handleChange = (field: keyof TableFormData, value: any) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      
      // is_full_scan_allowed false bo'lganda required_filters ni qo'shish
      if (field === 'is_full_scan_allowed' && !value && updated.required_filters.length === 0) {
        updated.required_filters = [createEmptyRequiredFilter()];
      }
      
      // is_filter_source true bo'lganda filterable_config ni qo'shish
      if (field === 'is_filter_source' && value && !updated.filterable_config) {
        updated.filterable_config = { ...emptyFilterableConfig };
      } else if (field === 'is_filter_source' && !value) {
        updated.filterable_config = null;
      }
      
      return updated;
    });

    if (field === 'data_source_id') {
      setAvailableSchemas(getSchemasByDataSource(value));
      setFormData(prev => ({ ...prev, schema_id: 0 }));
    }
  };

  const handleFilterableConfigChange = (field: keyof FilterableConfig, value: any) => {
    setFormData(prev => ({
      ...prev,
      filterable_config: prev.filterable_config 
        ? { ...prev.filterable_config, [field]: value }
        : { ...emptyFilterableConfig, [field]: value },
    }));
  };

  const handleRequiredFilterChange = (index: number, field: keyof RequiredFilter, value: any) => {
    setFormData(prev => ({
      ...prev,
      required_filters: prev.required_filters.map((rf, i) => 
        i === index ? { ...rf, [field]: value } : rf
      ),
    }));
  };

  const addRequiredFilter = () => {
    setFormData(prev => ({
      ...prev,
      required_filters: [...prev.required_filters, createEmptyRequiredFilter()],
    }));
  };

  const removeRequiredFilter = (index: number) => {
    setFormData(prev => ({
      ...prev,
      required_filters: prev.required_filters.filter((_, i) => i !== index),
    }));
  };

  const handleFilterColumnsChange = (text: string) => {
    setFilterColumnsText(text);
    const columns = text.split(',').map(c => c.trim()).filter(c => c);
    setFormData(prev => ({ ...prev, filter_columns: columns }));
  };

  const handleSubmit = () => {
    if (!formData.table_name || !formData.schema_id) return;

    if (isEditMode && editData) {
      updateTable(editData.id, formData);
    } else {
      addTable(formData);
    }
    onSave();
  };

  if (!isOpen) return null;

  const isValid = formData.table_name && formData.schema_id && formData.data_source_id;

  const tabs: { id: TabType; label: string; icon?: React.ReactNode }[] = [
    { id: 'general', label: t('tableModal.general') },
    { id: 'filters', label: t('tableModal.filters'), icon: <Filter size={14} /> },
    { id: 'settings', label: t('tableModal.settings') },
    { id: 'advanced', label: t('tableModal.advanced') },
  ];

  const getFilterableTableName = (id: number | null) => {
    if (!id) return '';
    const table = allFilterableTables.find(t => t.id === id);
    return table ? table.table_name : '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditMode ? t('tableModal.editTitle') : t('tableModal.addTitle')}
          </h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 px-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.icon}
              {tab.label}
              {tab.id === 'filters' && !formData.is_full_scan_allowed && (
                <span className="w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* General Tab */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              {/* Data Source & Schema */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.dataSource')} *
                  </label>
                  <select
                    value={formData.data_source_id}
                    onChange={e => handleChange('data_source_id', parseInt(e.target.value))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={0}>{t('tableModal.selectDataSource')}</option>
                    {dataSources.map(ds => (
                      <option key={ds.id} value={ds.id}>{ds.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.schema')} *
                  </label>
                  <select
                    value={formData.schema_id}
                    onChange={e => handleChange('schema_id', parseInt(e.target.value))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    disabled={!formData.data_source_id}
                  >
                    <option value={0}>{t('tableModal.selectSchema')}</option>
                    {availableSchemas.map(s => (
                      <option key={s.id} value={s.id}>{s.schema_name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Table Name & Display Name */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.tableName')} *
                  </label>
                  <input
                    type="text"
                    value={formData.table_name}
                    onChange={e => handleChange('table_name', e.target.value)}
                    placeholder="EMPLOYEES"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.displayName')}
                  </label>
                  <input
                    type="text"
                    value={formData.display_name}
                    onChange={e => handleChange('display_name', e.target.value)}
                    placeholder="Employees"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Type & Owner */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.type')}
                  </label>
                  <select
                    value={formData.type}
                    onChange={e => handleChange('type', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {tableTypes.map(type => (
                      <option key={type} value={type}>{t(`metadata.types.${type}`)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.owner')}
                  </label>
                  <input
                    type="text"
                    value={formData.owner}
                    onChange={e => handleChange('owner', e.target.value)}
                    placeholder="admin"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('tableModal.description')}
                </label>
                <textarea
                  value={formData.description}
                  onChange={e => handleChange('description', e.target.value)}
                  placeholder={t('tableModal.descriptionPlaceholder')}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              {/* Primary Key & Default Order */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.primaryKey')}
                  </label>
                  <input
                    type="text"
                    value={formData.primary_key}
                    onChange={e => handleChange('primary_key', e.target.value)}
                    placeholder="id"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.defaultOrderBy')}
                  </label>
                  <input
                    type="text"
                    value={formData.default_order_by}
                    onChange={e => handleChange('default_order_by', e.target.value)}
                    placeholder="id DESC"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Filters Tab */}
          {activeTab === 'filters' && (
            <div className="space-y-6">
              {/* Filter Source Configuration */}
              <div className="bg-blue-50 rounded-xl p-4">
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleChange('is_filter_source', !formData.is_filter_source)}
                      className={`relative w-12 h-6 rounded-full transition-colors ${formData.is_filter_source ? 'bg-blue-600' : 'bg-gray-300'}`}
                    >
                      <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_filter_source ? 'left-7' : 'left-1'}`} />
                    </button>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{t('tableModal.isFilterSource')}</h4>
                    <p className="text-sm text-gray-600 mt-0.5">{t('tableModal.isFilterSourceHint')}</p>
                  </div>
                </div>

                {formData.is_filter_source && formData.filterable_config && (
                  <div className="space-y-4 pt-4 border-t border-blue-200">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {t('tableModal.valueColumn')} *
                        </label>
                        <input
                          type="text"
                          value={formData.filterable_config.value_column}
                          onChange={e => handleFilterableConfigChange('value_column', e.target.value)}
                          placeholder="code"
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">{t('tableModal.valueColumnHint')}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {t('tableModal.displayColumn')} *
                        </label>
                        <input
                          type="text"
                          value={formData.filterable_config.display_column}
                          onChange={e => handleFilterableConfigChange('display_column', e.target.value)}
                          placeholder="name"
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">{t('tableModal.displayColumnHint')}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {t('tableModal.parentFilter')}
                        </label>
                        <select
                          value={formData.filterable_config.parent_filter_table_id || ''}
                          onChange={e => handleFilterableConfigChange('parent_filter_table_id', e.target.value ? parseInt(e.target.value) : null)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="">{t('tableModal.noParentFilter')}</option>
                          {allFilterableTables.map(t => (
                            <option key={t.id} value={t.id}>{t.table_name}</option>
                          ))}
                        </select>
                      </div>
                      {formData.filterable_config.parent_filter_table_id && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {t('tableModal.parentFilterColumn')}
                          </label>
                          <input
                            type="text"
                            value={formData.filterable_config.parent_filter_column || ''}
                            onChange={e => handleFilterableConfigChange('parent_filter_column', e.target.value)}
                            placeholder="parent_id"
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {t('tableModal.orderBy')}
                        </label>
                        <input
                          type="text"
                          value={formData.filterable_config.order_by}
                          onChange={e => handleFilterableConfigChange('order_by', e.target.value)}
                          placeholder="name ASC"
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {t('tableModal.whereClause')}
                        </label>
                        <input
                          type="text"
                          value={formData.filterable_config.where_clause}
                          onChange={e => handleFilterableConfigChange('where_clause', e.target.value)}
                          placeholder="is_active = 1"
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Full Scan Warning & Required Filters */}
              <div className={`rounded-xl p-4 ${formData.is_full_scan_allowed ? 'bg-green-50' : 'bg-red-50'}`}>
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleChange('is_full_scan_allowed', !formData.is_full_scan_allowed)}
                      className={`relative w-12 h-6 rounded-full transition-colors ${formData.is_full_scan_allowed ? 'bg-green-600' : 'bg-red-500'}`}
                    >
                      <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_full_scan_allowed ? 'left-7' : 'left-1'}`} />
                    </button>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{t('tableModal.fullScanAllowed')}</h4>
                    <p className="text-sm text-gray-600 mt-0.5">
                      {formData.is_full_scan_allowed 
                        ? t('tableModal.fullScanAllowedHint') 
                        : t('tableModal.fullScanNotAllowedHint')
                      }
                    </p>
                  </div>
                  {!formData.is_full_scan_allowed && (
                    <AlertTriangle size={20} className="text-red-500" />
                  )}
                </div>

                {/* Required Filters when full scan not allowed */}
                {!formData.is_full_scan_allowed && (
                  <div className="pt-4 border-t border-red-200">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h5 className="font-medium text-gray-900">{t('tableModal.requiredFilters')}</h5>
                        <p className="text-xs text-gray-600">{t('tableModal.requiredFiltersHint')}</p>
                      </div>
                      <button
                        type="button"
                        onClick={addRequiredFilter}
                        className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                      >
                        <Plus size={16} />
                        <span>{t('tableModal.addFilter')}</span>
                      </button>
                    </div>

                    {formData.required_filters.length === 0 ? (
                      <div className="text-center py-4 text-sm text-red-600 bg-red-100 rounded-lg">
                        <AlertTriangle size={20} className="mx-auto mb-1" />
                        {t('tableModal.noRequiredFiltersWarning')}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {formData.required_filters.map((filter, index) => (
                          <div key={index} className="bg-white rounded-lg border border-gray-200 p-3">
                            <div className="grid grid-cols-6 gap-2">
                              {/* Column Name */}
                              <div className="col-span-2">
                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                  {t('tableModal.filterColumn')}
                                </label>
                                <input
                                  type="text"
                                  value={filter.column_name}
                                  onChange={e => handleRequiredFilterChange(index, 'column_name', e.target.value)}
                                  placeholder="date"
                                  className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                />
                              </div>

                              {/* Filter Type */}
                              <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                  {t('tableModal.filterType')}
                                </label>
                                <select
                                  value={filter.filter_type}
                                  onChange={e => handleRequiredFilterChange(index, 'filter_type', e.target.value)}
                                  className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                >
                                  {filterTypes.map(type => (
                                    <option key={type} value={type}>{t(`tableModal.filterTypes.${type}`)}</option>
                                  ))}
                                </select>
                              </div>

                              {/* Filter Table (for dropdown) */}
                              {filter.filter_type === 'dropdown' && (
                                <div>
                                  <label className="block text-xs font-medium text-gray-500 mb-1">
                                    {t('tableModal.filterSourceTable')}
                                  </label>
                                  <select
                                    value={filter.filter_table_id || ''}
                                    onChange={e => handleRequiredFilterChange(index, 'filter_table_id', e.target.value ? parseInt(e.target.value) : null)}
                                    className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                  >
                                    <option value="">{t('tableModal.selectTable')}</option>
                                    {allFilterableTables.map(t => (
                                      <option key={t.id} value={t.id}>{t.table_name}</option>
                                    ))}
                                  </select>
                                </div>
                              )}

                              {/* Default Value */}
                              <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                  {t('tableModal.defaultValue')}
                                </label>
                                <input
                                  type="text"
                                  value={filter.default_value || ''}
                                  onChange={e => handleRequiredFilterChange(index, 'default_value', e.target.value || null)}
                                  placeholder="SYSDATE"
                                  className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                />
                              </div>

                              {/* Operator */}
                              <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                  {t('tableModal.operator')}
                                </label>
                                <select
                                  value={filter.default_operator}
                                  onChange={e => handleRequiredFilterChange(index, 'default_operator', e.target.value)}
                                  className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                >
                                  {filterOperators.map(op => (
                                    <option key={op} value={op}>{op}</option>
                                  ))}
                                </select>
                              </div>

                              {/* Remove */}
                              <div className="flex items-end">
                                <button
                                  type="button"
                                  onClick={() => removeRequiredFilter(index)}
                                  className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-4">
              {/* Row Count & Size */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.rowCount')}
                  </label>
                  <input
                    type="number"
                    value={formData.row_count}
                    onChange={e => handleChange('row_count', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.sizeMb')}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.size_mb}
                    onChange={e => handleChange('size_mb', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.sizeCategory')}
                  </label>
                  <select
                    value={formData.size_category}
                    onChange={e => handleChange('size_category', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {sizeCategories.map(size => (
                      <option key={size} value={size}>{t(`metadata.sizes.${size}`)}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Max Rows & Cache TTL */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.maxRowsRecommendation')}
                  </label>
                  <input
                    type="number"
                    value={formData.max_rows_recommendation}
                    onChange={e => handleChange('max_rows_recommendation', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.cacheTtl')} (s)
                  </label>
                  <input
                    type="number"
                    value={formData.cache_ttl}
                    onChange={e => handleChange('cache_ttl', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Access Level & Refresh Frequency */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.accessLevel')}
                  </label>
                  <select
                    value={formData.access_level}
                    onChange={e => handleChange('access_level', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {accessLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.refreshFrequency')}
                  </label>
                  <select
                    value={formData.refresh_frequency || ''}
                    onChange={e => handleChange('refresh_frequency', e.target.value || null)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">{t('tableModal.noRefresh')}</option>
                    {refreshFrequencies.filter(f => f).map(freq => (
                      <option key={freq} value={freq!}>{freq}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Filter Columns */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('tableModal.filterColumns')}
                </label>
                <input
                  type="text"
                  value={filterColumnsText}
                  onChange={e => handleFilterColumnsChange(e.target.value)}
                  placeholder="status, date, branch_id"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-xs text-gray-500 mt-1">{t('tableModal.filterColumnsHint')}</p>
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleChange('is_filterable', !formData.is_filterable)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${formData.is_filterable ? 'bg-indigo-600' : 'bg-gray-300'}`}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_filterable ? 'left-7' : 'left-1'}`} />
                  </button>
                  <span className="text-sm text-gray-700">{t('tableModal.filterable')}</span>
                </div>
              </div>
            </div>
          )}

          {/* Advanced Tab */}
          {activeTab === 'advanced' && (
            <div className="space-y-4">
              {/* Partition */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 pt-6">
                  <button
                    type="button"
                    onClick={() => handleChange('is_partitioned', !formData.is_partitioned)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${formData.is_partitioned ? 'bg-indigo-600' : 'bg-gray-300'}`}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_partitioned ? 'left-7' : 'left-1'}`} />
                  </button>
                  <span className="text-sm text-gray-700">{t('tableModal.partitioned')}</span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('tableModal.partitionKey')}
                  </label>
                  <input
                    type="text"
                    value={formData.partition_key}
                    onChange={e => handleChange('partition_key', e.target.value)}
                    placeholder="date"
                    disabled={!formData.is_partitioned}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                  />
                </div>
              </div>

              {/* More Toggles */}
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleChange('is_sensitive', !formData.is_sensitive)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${formData.is_sensitive ? 'bg-red-600' : 'bg-gray-300'}`}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_sensitive ? 'left-7' : 'left-1'}`} />
                  </button>
                  <span className="text-sm text-gray-700">{t('tableModal.sensitive')}</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleChange('has_audit_columns', !formData.has_audit_columns)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${formData.has_audit_columns ? 'bg-indigo-600' : 'bg-gray-300'}`}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.has_audit_columns ? 'left-7' : 'left-1'}`} />
                  </button>
                  <span className="text-sm text-gray-700">{t('tableModal.hasAuditColumns')}</span>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => handleChange('is_active', !formData.is_active)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${formData.is_active ? 'bg-green-600' : 'bg-gray-300'}`}
                >
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.is_active ? 'left-7' : 'left-1'}`} />
                </button>
                <span className="text-sm text-gray-700">{t('tableModal.active')}</span>
              </div>
            </div>
          )}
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

export default TableModal;