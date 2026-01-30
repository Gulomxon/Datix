import React, { useState, useEffect, useMemo } from 'react';
import { X, Plus, Trash2, Search, Code, Columns, ChevronDown } from 'lucide-react';
import { useTranslation } from '../../../hooks/useTranslation.ts';
import { 
  addJoin, 
  updateJoin, 
  getAllTables, 
  getAllSchemas,
  getColumnsByTableId 
} from '../../../services/metadataService.ts';
import { getAllDataSources } from '../../../services/dataSourceService.ts';
import type { 
  TableJoin, 
  MetadataTable, 
  MetadataColumn, 
  MetadataSchema,
  JoinFormData, 
  JoinCondition, 
  JoinType 
} from '../../../types/metadata.ts';
import type { DataSource } from '../../../types/dataSource.ts';

interface JoinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editData: TableJoin | null;
  tables: MetadataTable[];
}

const joinTypes: JoinType[] = ['INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS'];
const operators = ['=', '<>', '<', '>', '<=', '>=', 'LIKE', 'IN', 'BETWEEN'] as const;

const sqlFunctions = [
  { name: 'SUBSTR', syntax: 'SUBSTR(column, start, length)', example: 'SUBSTR(code, 1, 3)' },
  { name: 'UPPER', syntax: 'UPPER(column)', example: 'UPPER(name)' },
  { name: 'LOWER', syntax: 'LOWER(column)', example: 'LOWER(email)' },
  { name: 'TRIM', syntax: 'TRIM(column)', example: 'TRIM(code)' },
  { name: 'NVL', syntax: 'NVL(column, default)', example: 'NVL(status, \'ACTIVE\')' },
  { name: 'TO_CHAR', syntax: 'TO_CHAR(column, format)', example: 'TO_CHAR(date, \'YYYY\')' },
  { name: 'TO_NUMBER', syntax: 'TO_NUMBER(column)', example: 'TO_NUMBER(code)' },
  { name: 'COALESCE', syntax: 'COALESCE(col1, col2, ...)', example: 'COALESCE(code, id)' },
  { name: 'CONCAT', syntax: 'CONCAT(col1, col2)', example: 'CONCAT(first_name, last_name)' },
];

const createEmptyCondition = (id: number): JoinCondition => ({
  id,
  source_expression: '',
  source_column: null,
  source_is_expression: false,
  target_expression: '',
  target_column: null,
  target_is_expression: false,
  operator: '=',
});

const initialFormData: JoinFormData = {
  name: '',
  description: '',
  source_table_id: 0,
  target_table_id: 0,
  join_type: 'INNER',
  join_conditions: [createEmptyCondition(1)],
  is_recommended: false,
  performance_note: '',
  is_active: true,
};

const JoinModal: React.FC<JoinModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editData,
}) => {
  const { t } = useTranslation();
  
  // Form state
  const [formData, setFormData] = useState<JoinFormData>(initialFormData);
  const [conditionIdCounter, setConditionIdCounter] = useState(2);
  
  // Data
  const [allTables, setAllTables] = useState<MetadataTable[]>([]);
  const [allSchemas, setAllSchemas] = useState<MetadataSchema[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [sourceColumns, setSourceColumns] = useState<MetadataColumn[]>([]);
  const [targetColumns, setTargetColumns] = useState<MetadataColumn[]>([]);
  
  // Filters
  const [sourceSearch, setSourceSearch] = useState('');
  const [targetSearch, setTargetSearch] = useState('');
  const [sourceSchemaFilter, setSourceSchemaFilter] = useState<number | null>(null);
  const [targetSchemaFilter, setTargetSchemaFilter] = useState<number | null>(null);
  const [sourceDataSourceFilter, setSourceDataSourceFilter] = useState<number | null>(null);
  const [targetDataSourceFilter, setTargetDataSourceFilter] = useState<number | null>(null);
  
  // UI state
  const [showSourceDropdown, setShowSourceDropdown] = useState(false);
  const [showTargetDropdown, setShowTargetDropdown] = useState(false);
  const [showFunctionHelper, setShowFunctionHelper] = useState<number | null>(null);

  const isEditMode = !!editData;

  // Load data on modal open
  useEffect(() => {
    if (isOpen) {
      setAllTables(getAllTables());
      setAllSchemas(getAllSchemas());
      setDataSources(getAllDataSources());
    }
  }, [isOpen]);

  // Load edit data or reset form
  useEffect(() => {
    if (isOpen) {
      if (editData) {
        const conditions = editData.join_conditions && editData.join_conditions.length > 0
          ? editData.join_conditions.map((c, idx) => ({
              ...c,
              id: idx + 1,
              source_is_expression: c.source_is_expression ?? false,
              target_is_expression: c.target_is_expression ?? false,
              source_column: c.source_column ?? null,
              target_column: c.target_column ?? null,
              source_expression: c.source_expression ?? '',
              target_expression: c.target_expression ?? '',
            }))
          : [createEmptyCondition(1)];
        
        setFormData({
          name: editData.name || '',
          description: editData.description || '',
          source_table_id: editData.source_table_id || 0,
          target_table_id: editData.target_table_id || 0,
          join_type: editData.join_type || 'INNER',
          join_conditions: conditions,
          is_recommended: editData.is_recommended || false,
          performance_note: editData.performance_note || '',
          is_active: editData.is_active ?? true,
        });
        setConditionIdCounter(conditions.length + 1);
        
        if (editData.source_table_id) {
          setSourceColumns(getColumnsByTableId(editData.source_table_id));
        }
        if (editData.target_table_id) {
          setTargetColumns(getColumnsByTableId(editData.target_table_id));
        }
      } else {
        setFormData({ ...initialFormData, join_conditions: [createEmptyCondition(1)] });
        setConditionIdCounter(2);
        setSourceColumns([]);
        setTargetColumns([]);
      }
      
      // Reset filters
      setSourceSearch('');
      setTargetSearch('');
      setSourceSchemaFilter(null);
      setTargetSchemaFilter(null);
      setSourceDataSourceFilter(null);
      setTargetDataSourceFilter(null);
    }
  }, [editData, isOpen]);

  // Filtered tables for source
  const filteredSourceTables = useMemo(() => {
    return allTables.filter(table => {
      const matchesSearch = !sourceSearch || 
        table.table_name.toLowerCase().includes(sourceSearch.toLowerCase()) ||
        table.display_name.toLowerCase().includes(sourceSearch.toLowerCase());
      const matchesSchema = !sourceSchemaFilter || table.schema_id === sourceSchemaFilter;
      const matchesDataSource = !sourceDataSourceFilter || table.data_source_id === sourceDataSourceFilter;
      return matchesSearch && matchesSchema && matchesDataSource;
    });
  }, [allTables, sourceSearch, sourceSchemaFilter, sourceDataSourceFilter]);

  // Filtered tables for target
  const filteredTargetTables = useMemo(() => {
    return allTables.filter(table => {
      const matchesSearch = !targetSearch || 
        table.table_name.toLowerCase().includes(targetSearch.toLowerCase()) ||
        table.display_name.toLowerCase().includes(targetSearch.toLowerCase());
      const matchesSchema = !targetSchemaFilter || table.schema_id === targetSchemaFilter;
      const matchesDataSource = !targetDataSourceFilter || table.data_source_id === targetDataSourceFilter;
      return matchesSearch && matchesSchema && matchesDataSource;
    });
  }, [allTables, targetSearch, targetSchemaFilter, targetDataSourceFilter]);

  // Get schemas for selected data source
  const getSchemasForDataSource = (dataSourceId: number | null) => {
    if (!dataSourceId) return allSchemas;
    return allSchemas.filter(s => s.data_source_id === dataSourceId);
  };

  const handleChange = (field: keyof JoinFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSelectSourceTable = (tableId: number) => {
    setFormData(prev => ({
      ...prev,
      source_table_id: tableId,
      join_conditions: prev.join_conditions.map(c => ({
        ...c,
        source_column: null,
        source_expression: c.source_is_expression ? c.source_expression : '',
      })),
    }));
    setSourceColumns(getColumnsByTableId(tableId));
    setShowSourceDropdown(false);
    setSourceSearch('');
  };

  const handleSelectTargetTable = (tableId: number) => {
    setFormData(prev => ({
      ...prev,
      target_table_id: tableId,
      join_conditions: prev.join_conditions.map(c => ({
        ...c,
        target_column: null,
        target_expression: c.target_is_expression ? c.target_expression : '',
      })),
    }));
    setTargetColumns(getColumnsByTableId(tableId));
    setShowTargetDropdown(false);
    setTargetSearch('');
  };

  const handleConditionChange = (
    conditionId: number, 
    field: keyof JoinCondition, 
    value: any
  ) => {
    setFormData(prev => ({
      ...prev,
      join_conditions: prev.join_conditions.map(c => {
        if (c.id !== conditionId) return c;
        
        const updated = { ...c, [field]: value };
        
        // source_is_expression o'zgarganda
        if (field === 'source_is_expression') {
          if (value) {
            // Expression mode - column dan expression ga o'tkazish
            updated.source_expression = c.source_column || '';
            updated.source_column = null;
          } else {
            // Column mode
            updated.source_expression = '';
          }
        }
        
        // target_is_expression o'zgarganda
        if (field === 'target_is_expression') {
          if (value) {
            updated.target_expression = c.target_column || '';
            updated.target_column = null;
          } else {
            updated.target_expression = '';
          }
        }
        
        // source_column tanlanganda expression ni ham yangilash
        if (field === 'source_column' && !c.source_is_expression) {
          updated.source_expression = value || '';
        }
        
        // target_column tanlanganda expression ni ham yangilash
        if (field === 'target_column' && !c.target_is_expression) {
          updated.target_expression = value || '';
        }
        
        return updated;
      }),
    }));
  };

  const addCondition = () => {
    setFormData(prev => ({
      ...prev,
      join_conditions: [...prev.join_conditions, createEmptyCondition(conditionIdCounter)],
    }));
    setConditionIdCounter(prev => prev + 1);
  };

  const removeCondition = (conditionId: number) => {
    if (formData.join_conditions.length <= 1) return;
    setFormData(prev => ({
      ...prev,
      join_conditions: prev.join_conditions.filter(c => c.id !== conditionId),
    }));
  };

  const insertFunction = (conditionId: number, side: 'source' | 'target', func: typeof sqlFunctions[0]) => {
    const field = side === 'source' ? 'source_expression' : 'target_expression';
    const isExprField = side === 'source' ? 'source_is_expression' : 'target_is_expression';
    
    handleConditionChange(conditionId, isExprField, true);
    handleConditionChange(conditionId, field, func.example);
    setShowFunctionHelper(null);
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.source_table_id || !formData.target_table_id) return;

    // Validate and prepare conditions
    const validConditions = formData.join_conditions
      .filter(c => {
        const hasSource = c.source_is_expression ? c.source_expression : c.source_column;
        const hasTarget = c.target_is_expression ? c.target_expression : c.target_column;
        return hasSource && hasTarget;
      })
      .map(c => ({
        ...c,
        source_expression: c.source_is_expression ? c.source_expression : (c.source_column || ''),
        target_expression: c.target_is_expression ? c.target_expression : (c.target_column || ''),
      }));
    
    const dataToSave: JoinFormData = { 
      ...formData, 
      join_conditions: validConditions.length > 0 ? validConditions : [createEmptyCondition(1)]
    };

    if (isEditMode && editData) {
      updateJoin(editData.id, dataToSave);
    } else {
      addJoin(dataToSave);
    }
    onSave();
  };

  const handleClose = () => {
    setFormData({ ...initialFormData, join_conditions: [createEmptyCondition(1)] });
    setSourceColumns([]);
    setTargetColumns([]);
    setShowSourceDropdown(false);
    setShowTargetDropdown(false);
    onClose();
  };

  if (!isOpen) return null;

  const isValid = formData.name && formData.source_table_id && formData.target_table_id;

  const getTableInfo = (id: number) => {
    const table = allTables.find(t => t.id === id);
    if (!table) return null;
    const schema = allSchemas.find(s => s.id === table.schema_id);
    return { table, schema };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={handleClose}></div>

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-4xl mx-4 max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {isEditMode ? t('joinModal.editTitle') : t('joinModal.addTitle')}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {t('metadata.joinsDescription')}
            </p>
          </div>
          <button 
            onClick={handleClose} 
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Join Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('joinModal.name')} *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={e => handleChange('name', e.target.value)}
              placeholder="EMP_DEPT_JOIN"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Source & Target Tables with Search and Filters */}
          <div className="grid grid-cols-2 gap-6">
            {/* Source Table */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('joinModal.sourceTable')} *
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setShowSourceDropdown(!showSourceDropdown); setShowTargetDropdown(false); }}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-left flex items-center justify-between hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {formData.source_table_id ? (
                    <div>
                      <span className="font-medium">{getTableInfo(formData.source_table_id)?.table.table_name}</span>
                      <span className="text-xs text-gray-500 ml-2">
                        ({getTableInfo(formData.source_table_id)?.schema?.schema_name})
                      </span>
                    </div>
                  ) : (
                    <span className="text-gray-400">{t('joinModal.selectTable')}</span>
                  )}
                  <ChevronDown size={16} className="text-gray-400" />
                </button>

                {showSourceDropdown && (
                  <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
                    {/* Search */}
                    <div className="p-2 border-b border-gray-100">
                      <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          value={sourceSearch}
                          onChange={e => setSourceSearch(e.target.value)}
                          placeholder={t('joinModal.searchTable')}
                          className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          autoFocus
                        />
                      </div>
                    </div>

                    {/* Filters */}
                    <div className="p-2 border-b border-gray-100 flex gap-2">
                      <select
                        value={sourceDataSourceFilter || ''}
                        onChange={e => {
                          const val = e.target.value ? parseInt(e.target.value) : null;
                          setSourceDataSourceFilter(val);
                          setSourceSchemaFilter(null);
                        }}
                        className="flex-1 px-2 py-1.5 border border-gray-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="">{t('joinModal.allDatabases')}</option>
                        {dataSources.map(ds => (
                          <option key={ds.id} value={ds.id}>{ds.name}</option>
                        ))}
                      </select>
                      <select
                        value={sourceSchemaFilter || ''}
                        onChange={e => setSourceSchemaFilter(e.target.value ? parseInt(e.target.value) : null)}
                        className="flex-1 px-2 py-1.5 border border-gray-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="">{t('joinModal.allSchemas')}</option>
                        {getSchemasForDataSource(sourceDataSourceFilter).map(s => (
                          <option key={s.id} value={s.id}>{s.schema_name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Table List */}
                    <div className="max-h-48 overflow-y-auto">
                      {filteredSourceTables.length === 0 ? (
                        <div className="p-4 text-center text-gray-500 text-sm">
                          {t('joinModal.noTablesFound')}
                        </div>
                      ) : (
                        filteredSourceTables.map(table => {
                          const schema = allSchemas.find(s => s.id === table.schema_id);
                          return (
                            <button
                              key={table.id}
                              type="button"
                              onClick={() => handleSelectSourceTable(table.id)}
                              className={`w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center justify-between ${
                                formData.source_table_id === table.id ? 'bg-indigo-50' : ''
                              }`}
                            >
                              <div>
                                <span className="font-medium text-sm">{table.table_name}</span>
                                <span className="text-xs text-gray-500 ml-2">{table.display_name}</span>
                              </div>
                              <span className="text-xs text-gray-400">{schema?.schema_name}</span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Target Table */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('joinModal.targetTable')} *
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setShowTargetDropdown(!showTargetDropdown); setShowSourceDropdown(false); }}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-left flex items-center justify-between hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {formData.target_table_id ? (
                    <div>
                      <span className="font-medium">{getTableInfo(formData.target_table_id)?.table.table_name}</span>
                      <span className="text-xs text-gray-500 ml-2">
                        ({getTableInfo(formData.target_table_id)?.schema?.schema_name})
                      </span>
                    </div>
                  ) : (
                    <span className="text-gray-400">{t('joinModal.selectTable')}</span>
                  )}
                  <ChevronDown size={16} className="text-gray-400" />
                </button>

                {showTargetDropdown && (
                  <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
                    {/* Search */}
                    <div className="p-2 border-b border-gray-100">
                      <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          value={targetSearch}
                          onChange={e => setTargetSearch(e.target.value)}
                          placeholder={t('joinModal.searchTable')}
                          className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          autoFocus
                        />
                      </div>
                    </div>

                    {/* Filters */}
                    <div className="p-2 border-b border-gray-100 flex gap-2">
                      <select
                        value={targetDataSourceFilter || ''}
                        onChange={e => {
                          const val = e.target.value ? parseInt(e.target.value) : null;
                          setTargetDataSourceFilter(val);
                          setTargetSchemaFilter(null);
                        }}
                        className="flex-1 px-2 py-1.5 border border-gray-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="">{t('joinModal.allDatabases')}</option>
                        {dataSources.map(ds => (
                          <option key={ds.id} value={ds.id}>{ds.name}</option>
                        ))}
                      </select>
                      <select
                        value={targetSchemaFilter || ''}
                        onChange={e => setTargetSchemaFilter(e.target.value ? parseInt(e.target.value) : null)}
                        className="flex-1 px-2 py-1.5 border border-gray-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="">{t('joinModal.allSchemas')}</option>
                        {getSchemasForDataSource(targetDataSourceFilter).map(s => (
                          <option key={s.id} value={s.id}>{s.schema_name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Table List */}
                    <div className="max-h-48 overflow-y-auto">
                      {filteredTargetTables.length === 0 ? (
                        <div className="p-4 text-center text-gray-500 text-sm">
                          {t('joinModal.noTablesFound')}
                        </div>
                      ) : (
                        filteredTargetTables.map(table => {
                          const schema = allSchemas.find(s => s.id === table.schema_id);
                          return (
                            <button
                              key={table.id}
                              type="button"
                              onClick={() => handleSelectTargetTable(table.id)}
                              className={`w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center justify-between ${
                                formData.target_table_id === table.id ? 'bg-indigo-50' : ''
                              }`}
                            >
                              <div>
                                <span className="font-medium text-sm">{table.table_name}</span>
                                <span className="text-xs text-gray-500 ml-2">{table.display_name}</span>
                              </div>
                              <span className="text-xs text-gray-400">{schema?.schema_name}</span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Join Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('joinModal.joinType')}
            </label>
            <div className="flex gap-2">
              {joinTypes.map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleChange('join_type', type)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    formData.join_type === type
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Join Conditions */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-sm font-medium text-gray-700">{t('joinModal.conditions')}</h4>
                <p className="text-xs text-gray-500 mt-0.5">{t('joinModal.conditionsHint')}</p>
              </div>
              <button
                type="button"
                onClick={addCondition}
                className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                <Plus size={16} />
                <span>{t('joinModal.addCondition')}</span>
              </button>
            </div>

            <div className="space-y-4">
              {formData.join_conditions.map((condition, index) => (
                <div 
                  key={condition.id} 
                  className="bg-white rounded-lg border border-gray-200 p-4"
                >
                  {index > 0 && (
                    <div className="text-xs text-gray-500 font-medium mb-2">AND</div>
                  )}
                  
                  <div className="flex items-start gap-3">
                    {/* Source Side */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <button
                          type="button"
                          onClick={() => handleConditionChange(condition.id, 'source_is_expression', false)}
                          className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                            !condition.source_is_expression
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          <Columns size={12} />
                          <span>Column</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConditionChange(condition.id, 'source_is_expression', true)}
                          className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                            condition.source_is_expression
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          <Code size={12} />
                          <span>Expression</span>
                        </button>
                      </div>

                      {condition.source_is_expression ? (
                        <div className="relative">
                          <input
                            type="text"
                            value={condition.source_expression}
                            onChange={e => handleConditionChange(condition.id, 'source_expression', e.target.value)}
                            placeholder="SUBSTR(code, 1, 3)"
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                          <button
                            type="button"
                            onClick={() => setShowFunctionHelper(showFunctionHelper === condition.id ? null : condition.id)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-indigo-600"
                            title={t('joinModal.insertFunction')}
                          >
                            <Code size={14} />
                          </button>
                          
                          {showFunctionHelper === condition.id && (
                            <div className="absolute z-10 mt-1 w-72 bg-white border border-gray-200 rounded-lg shadow-lg p-2">
                              <p className="text-xs text-gray-500 mb-2">{t('joinModal.availableFunctions')}</p>
                              <div className="max-h-40 overflow-y-auto space-y-1">
                                {sqlFunctions.map(func => (
                                  <button
                                    key={func.name}
                                    type="button"
                                    onClick={() => insertFunction(condition.id, 'source', func)}
                                    className="w-full text-left px-2 py-1.5 rounded hover:bg-gray-50 text-xs"
                                  >
                                    <div className="font-medium text-gray-900">{func.name}</div>
                                    <div className="text-gray-500 font-mono">{func.syntax}</div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <select
                          value={condition.source_column || ''}
                          onChange={e => handleConditionChange(condition.id, 'source_column', e.target.value || null)}
                          disabled={!formData.source_table_id}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                        >
                          <option value="">{t('joinModal.selectColumn')}</option>
                          {sourceColumns.map(col => (
                            <option key={col.id} value={col.column_name}>
                              {col.column_name} ({col.data_type})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {/* Operator */}
                    <div className="w-24">
                      <div className="h-7 mb-2"></div>
                      <select
                        value={condition.operator}
                        onChange={e => handleConditionChange(condition.id, 'operator', e.target.value)}
                        className="w-full px-2 py-2 border border-gray-200 rounded-lg text-sm text-center font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {operators.map(op => (
                          <option key={op} value={op}>{op}</option>
                        ))}
                      </select>
                    </div>

                    {/* Target Side */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <button
                          type="button"
                          onClick={() => handleConditionChange(condition.id, 'target_is_expression', false)}
                          className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                            !condition.target_is_expression
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          <Columns size={12} />
                          <span>Column</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConditionChange(condition.id, 'target_is_expression', true)}
                          className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                            condition.target_is_expression
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          <Code size={12} />
                          <span>Expression</span>
                        </button>
                      </div>

                      {condition.target_is_expression ? (
                        <input
                          type="text"
                          value={condition.target_expression}
                          onChange={e => handleConditionChange(condition.id, 'target_expression', e.target.value)}
                          placeholder="SUBSTR(code, 1, 3)"
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      ) : (
                        <select
                          value={condition.target_column || ''}
                          onChange={e => handleConditionChange(condition.id, 'target_column', e.target.value || null)}
                          disabled={!formData.target_table_id}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                        >
                          <option value="">{t('joinModal.selectColumn')}</option>
                          {targetColumns.map(col => (
                            <option key={col.id} value={col.column_name}>
                              {col.column_name} ({col.data_type})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {/* Remove Button */}
                    <div className="pt-7">
                      <button
                        type="button"
                        onClick={() => removeCondition(condition.id)}
                        disabled={formData.join_conditions.length <= 1}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('joinModal.description')}
            </label>
            <textarea
              value={formData.description}
              onChange={e => handleChange('description', e.target.value)}
              placeholder={t('joinModal.descriptionPlaceholder')}
              rows={2}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {/* Performance Note */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('joinModal.performanceNote')}
            </label>
            <textarea
              value={formData.performance_note}
              onChange={e => handleChange('performance_note', e.target.value)}
              placeholder={t('joinModal.performanceNotePlaceholder')}
              rows={2}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {/* Toggles */}
          <div className="flex items-center gap-8 pt-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleChange('is_recommended', !formData.is_recommended)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  formData.is_recommended ? 'bg-yellow-500' : 'bg-gray-300'
                }`}
              >
                <span 
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                    formData.is_recommended ? 'left-7' : 'left-1'
                  }`} 
                />
              </button>
              <span className="text-sm text-gray-700">{t('joinModal.recommended')}</span>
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
              <span className="text-sm text-gray-700">{t('joinModal.active')}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-100">
          <button 
            onClick={handleClose} 
            className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={handleSubmit}
            disabled={!isValid}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default JoinModal;