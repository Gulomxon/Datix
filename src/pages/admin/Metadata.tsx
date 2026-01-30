import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Database,
  FolderTree,
  Table,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  Layers,
  Key,
  Filter,
  Clock,
  AlertTriangle,
  Code,
  GitBranch,
  Zap,
} from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation.ts';
import SchemaModal from '../../components/admin/metadata/SchemaModal.tsx';
import TableModal from '../../components/admin/metadata/TableModal.tsx';
import ColumnModal from '../../components/admin/metadata/ColumnModal.tsx';
import RoutineModal from '../../components/admin/metadata/RoutineModal.tsx';
import JoinModal from '../../components/admin/metadata/JoinModal.tsx';
import {
  getAllSchemas,
  getSchemasByDataSource,
  getTablesBySchema,
  getColumnsByTableId,
  getRoutinesBySchema,
  getAllJoins,
  deleteSchema,
  deleteTable,
  deleteColumn,
  deleteRoutine,
  deleteJoin,
  resetMetadata,
  getAllTables,
} from '../../services/metadataService.ts';
import { getAllDataSources } from '../../services/dataSourceService.ts';
import type { MetadataSchema, MetadataTable, MetadataColumn, MetadataRoutine, TableJoin } from '../../types/metadata.ts';
import type { DataSource } from '../../types/dataSource.ts';

type ModalType = 'schema' | 'table' | 'column' | 'routine' | 'join' | null;
type ModalMode = 'add' | 'edit';
type TabType = 'tables' | 'routines' | 'joins';

const Metadata: React.FC = () => {
  const { t } = useTranslation();

  // Data
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [schemas, setSchemas] = useState<MetadataSchema[]>([]);
  const [tables, setTables] = useState<MetadataTable[]>([]);
  const [columns, setColumns] = useState<MetadataColumn[]>([]);
  const [routines, setRoutines] = useState<MetadataRoutine[]>([]);
  const [joins, setJoins] = useState<TableJoin[]>([]);
  const [allTables, setAllTables] = useState<MetadataTable[]>([]);

  // Selection
  const [selectedDataSourceId, setSelectedDataSourceId] = useState<number | null>(null);
  const [selectedSchemaId, setSelectedSchemaId] = useState<number | null>(null);
  const [selectedTableId, setSelectedTableId] = useState<number | null>(null);

  // Tabs
  const [activeTab, setActiveTab] = useState<TabType>('tables');

  // Expanded items in tree
  const [expandedDataSources, setExpandedDataSources] = useState<number[]>([]);
  const [expandedSchemas, setExpandedSchemas] = useState<number[]>([]);

  // Search
  const [searchQuery, setSearchQuery] = useState('');

  // Modal
  const [modalType, setModalType] = useState<ModalType>(null);
  const [modalMode, setModalMode] = useState<ModalMode>('add');
  const [editingItem, setEditingItem] = useState<any>(null);

  // Load data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setDataSources(getAllDataSources());
    setSchemas(getAllSchemas());
    setAllTables(getAllTables());
    setJoins(getAllJoins());
  };

  // Load tables & routines when schema selected
  useEffect(() => {
    if (selectedSchemaId) {
      setTables(getTablesBySchema(selectedSchemaId));
      setRoutines(getRoutinesBySchema(selectedSchemaId));
      setSelectedTableId(null);
      setColumns([]);
    }
  }, [selectedSchemaId]);

  // Load columns when table selected
  useEffect(() => {
    if (selectedTableId) {
      setColumns(getColumnsByTableId(selectedTableId));
    }
  }, [selectedTableId]);

  // Toggle expand
  const toggleDataSource = (id: number) => {
    setExpandedDataSources(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSchema = (id: number) => {
    setExpandedSchemas(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // Select handlers
  const handleSelectDataSource = (id: number) => {
    setSelectedDataSourceId(id);
    setSelectedSchemaId(null);
    setSelectedTableId(null);
    setTables([]);
    setColumns([]);
    setRoutines([]);
    if (!expandedDataSources.includes(id)) {
      toggleDataSource(id);
    }
  };

  const handleSelectSchema = (schema: MetadataSchema) => {
    setSelectedDataSourceId(schema.data_source_id);
    setSelectedSchemaId(schema.id);
    setSelectedTableId(null);
    setColumns([]);
    setActiveTab('tables');
    if (!expandedSchemas.includes(schema.id)) {
      toggleSchema(schema.id);
    }
  };

  const handleSelectTable = (table: MetadataTable) => {
    setSelectedDataSourceId(table.data_source_id);
    setSelectedSchemaId(table.schema_id);
    setSelectedTableId(table.id);
  };

  // Modal handlers
  const openAddModal = (type: ModalType) => {
    setModalType(type);
    setModalMode('add');
    setEditingItem(null);
  };

  const openEditModal = (type: ModalType, item: any) => {
    setModalType(type);
    setModalMode('edit');
    setEditingItem(item);
  };

  const closeModal = () => {
    setModalType(null);
    setEditingItem(null);
  };

  const handleModalSave = () => {
    loadData();
    if (selectedSchemaId) {
      setTables(getTablesBySchema(selectedSchemaId));
      setRoutines(getRoutinesBySchema(selectedSchemaId));
    }
    if (selectedTableId) {
      setColumns(getColumnsByTableId(selectedTableId));
    }
    closeModal();
  };

  // Delete handlers
  const handleDeleteSchema = (id: number) => {
    if (window.confirm(t('metadata.confirmDeleteSchema'))) {
      deleteSchema(id);
      loadData();
      if (selectedSchemaId === id) {
        setSelectedSchemaId(null);
        setTables([]);
        setRoutines([]);
      }
    }
  };

  const handleDeleteTable = (id: number) => {
    if (window.confirm(t('metadata.confirmDeleteTable'))) {
      deleteTable(id);
      loadData();
      if (selectedSchemaId) {
        setTables(getTablesBySchema(selectedSchemaId));
      }
      if (selectedTableId === id) {
        setSelectedTableId(null);
        setColumns([]);
      }
    }
  };

  const handleDeleteColumn = (id: number) => {
    if (window.confirm(t('metadata.confirmDeleteColumn'))) {
      deleteColumn(id);
      if (selectedTableId) {
        setColumns(getColumnsByTableId(selectedTableId));
      }
    }
  };

  const handleDeleteRoutine = (id: number) => {
    if (window.confirm(t('metadata.confirmDeleteRoutine'))) {
      deleteRoutine(id);
      if (selectedSchemaId) {
        setRoutines(getRoutinesBySchema(selectedSchemaId));
      }
    }
  };

  const handleDeleteJoin = (id: number) => {
    if (window.confirm(t('metadata.confirmDeleteJoin'))) {
      deleteJoin(id);
      loadData();
    }
  };

  const handleReset = () => {
    if (window.confirm(t('metadata.confirmReset'))) {
      resetMetadata();
      loadData();
      setSelectedSchemaId(null);
      setSelectedTableId(null);
      setTables([]);
      setColumns([]);
      setRoutines([]);
    }
  };

  // Get badge colors
  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      table: 'bg-blue-100 text-blue-700',
      view: 'bg-purple-100 text-purple-700',
      materialized_view: 'bg-indigo-100 text-indigo-700',
      temp_table: 'bg-orange-100 text-orange-700',
      spravochnik: 'bg-green-100 text-green-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  const getSizeBadge = (size: string) => {
    const colors: Record<string, string> = {
      small: 'bg-green-100 text-green-700',
      medium: 'bg-yellow-100 text-yellow-700',
      high: 'bg-orange-100 text-orange-700',
      super_high: 'bg-red-100 text-red-700',
    };
    return colors[size] || 'bg-gray-100 text-gray-700';
  };

  const getRoutineTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      function: 'bg-blue-100 text-blue-700',
      procedure: 'bg-purple-100 text-purple-700',
      trigger: 'bg-orange-100 text-orange-700',
      package: 'bg-green-100 text-green-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  const getJoinTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      INNER: 'bg-blue-100 text-blue-700',
      LEFT: 'bg-green-100 text-green-700',
      RIGHT: 'bg-yellow-100 text-yellow-700',
      FULL: 'bg-purple-100 text-purple-700',
      CROSS: 'bg-red-100 text-red-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  // Get table name by id
  const getTableName = (id: number) => {
    const table = allTables.find(t => t.id === id);
    return table ? table.table_name : '-';
  };

  // Selected items
  const selectedDataSource = dataSources.find(ds => ds.id === selectedDataSourceId);
  const selectedSchema = schemas.find(s => s.id === selectedSchemaId);
  const selectedTable = tables.find(t => t.id === selectedTableId);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Layers size={20} className="text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t('metadata.title')}</h1>
              <p className="text-gray-500">{t('metadata.subtitle')}</p>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            <RefreshCw size={18} />
            <span>{t('metadata.resetDefaults')}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Tree View */}
        <div className="w-80 border-r border-gray-200 bg-gray-50 flex flex-col">
          {/* Search */}
          <div className="p-4 border-b border-gray-200">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={t('metadata.searchPlaceholder')}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Tree */}
          <div className="flex-1 overflow-auto p-2">
            {dataSources.map(ds => (
              <div key={ds.id} className="mb-1">
                {/* Data Source */}
                <button
                  onClick={() => handleSelectDataSource(ds.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedDataSourceId === ds.id && !selectedSchemaId
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  <span onClick={(e) => { e.stopPropagation(); toggleDataSource(ds.id); }}>
                    {expandedDataSources.includes(ds.id) ? (
                      <ChevronDown size={16} className="text-gray-400" />
                    ) : (
                      <ChevronRight size={16} className="text-gray-400" />
                    )}
                  </span>
                  <Database size={16} className="text-indigo-600" />
                  <span className="font-medium truncate">{ds.name}</span>
                  <span className={`ml-auto text-xs px-1.5 py-0.5 rounded ${ds.is_active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                    {ds.db_type}
                  </span>
                </button>

                {/* Schemas */}
                {expandedDataSources.includes(ds.id) && (
                  <div className="ml-4 mt-1">
                    {getSchemasByDataSource(ds.id).map(schema => (
                      <div key={schema.id}>
                        <button
                          onClick={() => handleSelectSchema(schema)}
                          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                            selectedSchemaId === schema.id
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'hover:bg-gray-100'
                          }`}
                        >
                          <span onClick={(e) => { e.stopPropagation(); toggleSchema(schema.id); }}>
                            {expandedSchemas.includes(schema.id) ? (
                              <ChevronDown size={14} className="text-gray-400" />
                            ) : (
                              <ChevronRight size={14} className="text-gray-400" />
                            )}
                          </span>
                          <FolderTree size={14} className="text-yellow-600" />
                          <span className="truncate">{schema.schema_name}</span>
                          <span className="ml-auto text-xs text-gray-400">
                            {schema.table_count + schema.view_count}
                          </span>
                        </button>

                        {/* Tables in Schema */}
                        {expandedSchemas.includes(schema.id) && (
                          <div className="ml-6 mt-1">
                            {getTablesBySchema(schema.id).map(table => (
                              <button
                                key={table.id}
                                onClick={() => handleSelectTable(table)}
                                className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                                  selectedTableId === table.id
                                    ? 'bg-indigo-100 text-indigo-700'
                                    : 'hover:bg-gray-100'
                                }`}
                              >
                                <Table size={14} className={table.type === 'view' || table.type === 'materialized_view' ? 'text-purple-500' : 'text-blue-500'} />
                                <span className="truncate">{table.table_name}</span>
                                {!table.is_full_scan_allowed && (
                                  <AlertTriangle size={12} className="text-orange-500 ml-auto" />
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Add Schema Button */}
                    <button
                      onClick={() => {
                        setSelectedDataSourceId(ds.id);
                        openAddModal('schema');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg"
                    >
                      <Plus size={14} />
                      <span>{t('metadata.addSchema')}</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Joins Quick Access */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={() => {
                setSelectedSchemaId(null);
                setSelectedTableId(null);
                setActiveTab('joins');
              }}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                activeTab === 'joins' && !selectedSchemaId
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'hover:bg-gray-100'
              }`}
            >
              <GitBranch size={16} className="text-green-600" />
              <span className="font-medium">{t('metadata.allJoins')}</span>
              <span className="ml-auto text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">
                {joins.length}
              </span>
            </button>
          </div>
        </div>

        {/* Right Panel - Details */}
        <div className="flex-1 overflow-auto bg-white">
          {/* Schema Details */}
          {selectedSchema && !selectedTable && (
            <div className="p-6">
              {/* Breadcrumb & Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <span>{selectedDataSource?.name}</span>
                    <ChevronRight size={14} />
                    <span className="text-gray-900 font-medium">{selectedSchema.schema_name}</span>
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedSchema.display_name}</h2>
                  <p className="text-gray-500 mt-1">{selectedSchema.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal('schema', selectedSchema)}
                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDeleteSchema(selectedSchema.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              {/* Schema Stats */}
              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 rounded-xl p-4">
                  <p className="text-sm text-blue-600">{t('metadata.tables')}</p>
                  <p className="text-2xl font-bold text-blue-700">{selectedSchema.table_count}</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-4">
                  <p className="text-sm text-purple-600">{t('metadata.views')}</p>
                  <p className="text-2xl font-bold text-purple-700">{selectedSchema.view_count}</p>
                </div>
                <div className="bg-orange-50 rounded-xl p-4">
                  <p className="text-sm text-orange-600">{t('metadata.routines')}</p>
                  <p className="text-2xl font-bold text-orange-700">{routines.length}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-600">{t('metadata.owner')}</p>
                  <p className="text-lg font-semibold text-gray-900">{selectedSchema.owner}</p>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-gray-200 mb-4">
                <button
                  onClick={() => setActiveTab('tables')}
                  className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'tables'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Table size={16} />
                    <span>{t('metadata.tables')} ({tables.length})</span>
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('routines')}
                  className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'routines'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Code size={16} />
                    <span>{t('metadata.routines')} ({routines.length})</span>
                  </div>
                </button>
              </div>

              {/* Tables Tab */}
              {activeTab === 'tables' && (
                <>
                  <div className="flex items-center justify-end mb-4">
                    <button
                      onClick={() => openAddModal('table')}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
                    >
                      <Plus size={16} />
                      <span>{t('metadata.addTable')}</span>
                    </button>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.tableName')}</th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.type')}</th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.rows')}</th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.columns')}</th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.size')}</th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.fullScan')}</th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.actions')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tables.map(table => (
                          <tr
                            key={table.id}
                            className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                            onClick={() => handleSelectTable(table)}
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <Table size={16} className={table.type === 'view' || table.type === 'materialized_view' ? 'text-purple-500' : 'text-blue-500'} />
                                <div>
                                  <p className="font-medium text-gray-900">{table.table_name}</p>
                                  <p className="text-xs text-gray-500">{table.display_name}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeBadge(table.type)}`}>
                                {t(`metadata.types.${table.type}`)}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-gray-600">{table.row_count.toLocaleString()}</td>
                            <td className="px-4 py-3 text-gray-600">{table.column_count}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSizeBadge(table.size_category)}`}>
                                {t(`metadata.sizes.${table.size_category}`)}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              {table.is_full_scan_allowed ? (
                                <span className="text-green-600">✓</span>
                              ) : (
                                <span className="text-red-600">✗</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={(e) => { e.stopPropagation(); openEditModal('table', table); }}
                                  className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                                >
                                  <Edit size={16} />
                                </button>
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleDeleteTable(table.id); }}
                                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {tables.length === 0 && (
                      <div className="text-center py-12">
                        <Table size={48} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-500">{t('metadata.noTables')}</p>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Routines Tab */}
              {activeTab === 'routines' && (
                <>
                  <div className="flex items-center justify-end mb-4">
                    <button
                      onClick={() => openAddModal('routine')}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
                    >
                      <Plus size={16} />
                      <span>{t('metadata.addRoutine')}</span>
                    </button>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.routineName')}</th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.type')}</th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.returnType')}</th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.parameters')}</th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.status')}</th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.actions')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {routines.map(routine => (
                          <tr key={routine.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <Code size={16} className="text-orange-500" />
                                <div>
                                  <p className="font-medium text-gray-900">{routine.routine_name}</p>
                                  <p className="text-xs text-gray-500">{routine.display_name}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoutineTypeBadge(routine.type)}`}>
                                {t(`metadata.routineTypes.${routine.type}`)}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-gray-600">
                              <code className="text-sm">{routine.return_type || '-'}</code>
                            </td>
                            <td className="px-4 py-3 text-gray-600">{routine.parameters.length}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                                routine.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${routine.is_active ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                                {routine.is_active ? t('metadata.active') : t('metadata.inactive')}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => openEditModal('routine', routine)}
                                  className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                                >
                                  <Edit size={16} />
                                </button>
                                <button
                                  onClick={() => handleDeleteRoutine(routine.id)}
                                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {routines.length === 0 && (
                      <div className="text-center py-12">
                        <Code size={48} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-500">{t('metadata.noRoutines')}</p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Table Details */}
          {selectedTable && (
            <div className="p-6">
              {/* Breadcrumb */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <span>{selectedDataSource?.name}</span>
                    <ChevronRight size={14} />
                    <button onClick={() => setSelectedTableId(null)} className="hover:text-indigo-600">
                      {selectedSchema?.schema_name}
                    </button>
                    <ChevronRight size={14} />
                    <span className="text-gray-900 font-medium">{selectedTable.table_name}</span>
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedTable.display_name}</h2>
                  <p className="text-gray-500 mt-1">{selectedTable.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal('table', selectedTable)}
                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDeleteTable(selectedTable.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              {/* Table Info Cards */}
              <div className="grid grid-cols-6 gap-3 mb-6">
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">{t('metadata.type')}</p>
                  <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium ${getTypeBadge(selectedTable.type)}`}>
                    {t(`metadata.types.${selectedTable.type}`)}
                  </span>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">{t('metadata.rows')}</p>
                  <p className="text-lg font-semibold text-gray-900">{selectedTable.row_count.toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">{t('metadata.size')}</p>
                  <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium ${getSizeBadge(selectedTable.size_category)}`}>
                    {selectedTable.size_mb} MB
                  </span>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">{t('metadata.maxRows')}</p>
                  <p className="text-lg font-semibold text-gray-900">{selectedTable.max_rows_recommendation.toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">{t('metadata.fullScan')}</p>
                  <p className={`text-lg font-semibold ${selectedTable.is_full_scan_allowed ? 'text-green-600' : 'text-red-600'}`}>
                    {selectedTable.is_full_scan_allowed ? t('metadata.allowed') : t('metadata.notAllowed')}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">{t('metadata.accessLevel')}</p>
                  <p className="text-sm font-semibold text-gray-900 capitalize">{selectedTable.access_level}</p>
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-4 gap-3 mb-6">
                <div className="flex items-center gap-2 text-sm">
                  <Key size={16} className="text-gray-400" />
                  <span className="text-gray-500">PK:</span>
                  <span className="font-medium">{selectedTable.primary_key || '-'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Filter size={16} className="text-gray-400" />
                  <span className="text-gray-500">{t('metadata.filterable')}:</span>
                  <span className={selectedTable.is_filterable ? 'text-green-600' : 'text-gray-400'}>
                    {selectedTable.is_filterable ? '✓' : '✗'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Layers size={16} className="text-gray-400" />
                  <span className="text-gray-500">{t('metadata.partitioned')}:</span>
                  <span className={selectedTable.is_partitioned ? 'text-green-600' : 'text-gray-400'}>
                    {selectedTable.is_partitioned ? selectedTable.partition_key : '✗'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock size={16} className="text-gray-400" />
                  <span className="text-gray-500">{t('metadata.cacheTTL')}:</span>
                  <span className="font-medium">{selectedTable.cache_ttl}s</span>
                </div>
              </div>

              {/* Columns */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {t('metadata.columns')} ({columns.length})
                </h3>
                <button
                  onClick={() => openAddModal('column')}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
                >
                  <Plus size={16} />
                  <span>{t('metadata.addColumn')}</span>
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">#</th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.columnName')}</th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.dataType')}</th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.nullable')}</th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.keys')}</th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.description')}</th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {columns.map((column, index) => (
                      <tr key={column.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-500">{index + 1}</td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium text-gray-900">{column.column_name}</p>
                            <p className="text-xs text-gray-500">{column.display_name}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                            {column.data_type}
                            {column.length && `(${column.length}${column.precision ? `,${column.precision}` : ''})`}
                          </code>
                        </td>
                        <td className="px-4 py-3">
                          <span className={column.is_nullable ? 'text-gray-400' : 'text-red-600 font-medium'}>
                            {column.is_nullable ? 'NULL' : 'NOT NULL'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            {column.is_primary_key && (
                              <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded">PK</span>
                            )}
                            {column.is_foreign_key && (
                              <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">FK</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500 max-w-xs truncate">
                          {column.description}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditModal('column', column)}
                              className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteColumn(column.id)}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {columns.length === 0 && (
                  <div className="text-center py-12">
                    <Layers size={48} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">{t('metadata.noColumns')}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* All Joins View */}
          {!selectedSchema && !selectedTable && activeTab === 'joins' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{t('metadata.allJoins')}</h2>
                  <p className="text-gray-500">{t('metadata.joinsDescription')}</p>
                </div>
                <button
                  onClick={() => openAddModal('join')}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
                >
                  <Plus size={16} />
                  <span>{t('metadata.addJoin')}</span>
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.joinName')}</th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.sourceTable')}</th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.joinType')}</th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.targetTable')}</th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.recommended')}</th>
                      <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('metadata.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {joins.map(join => (
                      <tr key={join.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <GitBranch size={16} className="text-green-500" />
                            <div>
                              <p className="font-medium text-gray-900">{join.name}</p>
                              <p className="text-xs text-gray-500 max-w-xs truncate">{join.description}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <code className="text-sm bg-blue-50 text-blue-700 px-2 py-1 rounded">
                            {getTableName(join.source_table_id)}
                          </code>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getJoinTypeBadge(join.join_type)}`}>
                            {join.join_type}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <code className="text-sm bg-purple-50 text-purple-700 px-2 py-1 rounded">
                            {getTableName(join.target_table_id)}
                          </code>
                        </td>
                        <td className="px-4 py-3">
                          {join.is_recommended ? (
                            <span className="inline-flex items-center gap-1 text-yellow-600">
                              <Zap size={14} />
                              <span className="text-sm">{t('metadata.yes')}</span>
                            </span>
                          ) : (
                            <span className="text-gray-400 text-sm">{t('metadata.no')}</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditModal('join', join)}
                              className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteJoin(join.id)}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {joins.length === 0 && (
                  <div className="text-center py-12">
                    <GitBranch size={48} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">{t('metadata.noJoins')}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Empty State */}
          {!selectedSchema && !selectedTable && activeTab !== 'joins' && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Database size={64} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">{t('metadata.selectItem')}</h3>
                <p className="text-gray-500">{t('metadata.selectItemDescription')}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <SchemaModal
        isOpen={modalType === 'schema'}
        onClose={closeModal}
        onSave={handleModalSave}
        editData={modalMode === 'edit' ? editingItem : null}
        dataSourceId={selectedDataSourceId}
        dataSources={dataSources}
      />

      <TableModal
        isOpen={modalType === 'table'}
        onClose={closeModal}
        onSave={handleModalSave}
        editData={modalMode === 'edit' ? editingItem : null}
        schemaId={selectedSchemaId}
        dataSourceId={selectedDataSourceId}
        schemas={schemas}
        dataSources={dataSources}
      />

      <ColumnModal
        isOpen={modalType === 'column'}
        onClose={closeModal}
        onSave={handleModalSave}
        editData={modalMode === 'edit' ? editingItem : null}
        tableId={selectedTableId}
        tables={tables}
      />

      <RoutineModal
        isOpen={modalType === 'routine'}
        onClose={closeModal}
        onSave={handleModalSave}
        editData={modalMode === 'edit' ? editingItem : null}
        schemaId={selectedSchemaId}
        dataSourceId={selectedDataSourceId}
        schemas={schemas}
        dataSources={dataSources}
      />

      <JoinModal
        isOpen={modalType === 'join'}
        onClose={closeModal}
        onSave={handleModalSave}
        editData={modalMode === 'edit' ? editingItem : null}
        tables={allTables}
      />
    </div>
  );
};

export default Metadata;