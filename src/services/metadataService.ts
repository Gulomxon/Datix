import metadataData from '../data/metadata.json';
import type {
  MetadataSchema,
  MetadataTable,
  MetadataColumn,
  MetadataRoutine,
  TableJoin,
  ForeignKey,
  TableIndex,
  FilterValue,
  SchemaFormData,
  TableFormData,
  ColumnFormData,
  RoutineFormData,
  JoinFormData
} from '../types/metadata.ts';

const SCHEMAS_KEY = 'datix_metadata_schemas';
const TABLES_KEY = 'datix_metadata_tables';
const COLUMNS_KEY = 'datix_metadata_columns';
const ROUTINES_KEY = 'datix_metadata_routines';
const JOINS_KEY = 'datix_metadata_joins';
const FK_KEY = 'datix_metadata_foreign_keys';
const INDEX_KEY = 'datix_metadata_indexes';
const FILTER_KEY = 'datix_metadata_filters';

// Storage helpers
const getFromStorage = <T>(key: string, defaultData: T[]): T[] => {
  const stored = localStorage.getItem(key);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(key, JSON.stringify(defaultData));
  return defaultData;
};

const saveToStorage = <T>(key: string, data: T[]): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// ==================== SCHEMAS ====================
export const getAllSchemas = (): MetadataSchema[] => {
  return getFromStorage<MetadataSchema>(SCHEMAS_KEY, metadataData.schemas as MetadataSchema[]);
};

export const getSchemaById = (id: number): MetadataSchema | null => {
  const schemas = getAllSchemas();
  return schemas.find(s => s.id === id) || null;
};

export const getSchemasByDataSource = (dataSourceId: number): MetadataSchema[] => {
  const schemas = getAllSchemas();
  return schemas.filter(s => s.data_source_id === dataSourceId);
};

export const addSchema = (data: SchemaFormData): MetadataSchema => {
  const schemas = getAllSchemas();
  const maxId = schemas.reduce((max, s) => s.id > max ? s.id : max, 0);
  const now = new Date().toISOString();

  const newSchema: MetadataSchema = {
    id: maxId + 1,
    ...data,
    table_count: 0,
    view_count: 0,
    created_at: now,
    updated_at: now,
    updated_by: 1,
  };

  schemas.push(newSchema);
  saveToStorage(SCHEMAS_KEY, schemas);
  return newSchema;
};

export const updateSchema = (id: number, data: Partial<SchemaFormData>): MetadataSchema | null => {
  const schemas = getAllSchemas();
  const index = schemas.findIndex(s => s.id === id);
  if (index === -1) return null;

  schemas[index] = {
    ...schemas[index],
    ...data,
    updated_at: new Date().toISOString(),
    updated_by: 1,
  };

  saveToStorage(SCHEMAS_KEY, schemas);
  return schemas[index];
};

export const deleteSchema = (id: number): boolean => {
  const schemas = getAllSchemas();
  const filtered = schemas.filter(s => s.id !== id);
  if (filtered.length === schemas.length) return false;

  saveToStorage(SCHEMAS_KEY, filtered);

  // Delete related tables and routines
  const tables = getAllTables().filter(t => t.schema_id !== id);
  saveToStorage(TABLES_KEY, tables);

  const routines = getAllRoutines().filter(r => r.schema_id !== id);
  saveToStorage(ROUTINES_KEY, routines);

  return true;
};

// ==================== TABLES ====================
export const getAllTables = (): MetadataTable[] => {
  return getFromStorage<MetadataTable>(TABLES_KEY, metadataData.tables as MetadataTable[]);
};

export const getTableById = (id: number): MetadataTable | null => {
  const tables = getAllTables();
  return tables.find(t => t.id === id) || null;
};

export const getTablesBySchema = (schemaId: number): MetadataTable[] => {
  const tables = getAllTables();
  return tables.filter(t => t.schema_id === schemaId);
};

export const getTablesByDataSource = (dataSourceId: number): MetadataTable[] => {
  const tables = getAllTables();
  return tables.filter(t => t.data_source_id === dataSourceId);
};

export const addTable = (data: TableFormData): MetadataTable => {
  const tables = getAllTables();
  const maxId = tables.reduce((max, t) => t.id > max ? t.id : max, 0);
  const now = new Date().toISOString();

  const newTable: MetadataTable = {
    id: maxId + 1,
    ...data,
    column_count: 0,
    has_foreign_keys: false,
    index_count: 0,
    last_analyzed: null,
    created_at: now,
    updated_at: now,
    updated_by: 1,
  };

  tables.push(newTable);
  saveToStorage(TABLES_KEY, tables);
  updateSchemaCounters(data.schema_id);

  return newTable;
};

export const updateTable = (id: number, data: Partial<TableFormData>): MetadataTable | null => {
  const tables = getAllTables();
  const index = tables.findIndex(t => t.id === id);
  if (index === -1) return null;

  const oldSchemaId = tables[index].schema_id;

  tables[index] = {
    ...tables[index],
    ...data,
    updated_at: new Date().toISOString(),
    updated_by: 1,
  };

  saveToStorage(TABLES_KEY, tables);

  if (data.schema_id && data.schema_id !== oldSchemaId) {
    updateSchemaCounters(oldSchemaId);
    updateSchemaCounters(data.schema_id);
  }

  return tables[index];
};

export const deleteTable = (id: number): boolean => {
  const tables = getAllTables();
  const table = tables.find(t => t.id === id);
  if (!table) return false;

  const filtered = tables.filter(t => t.id !== id);
  saveToStorage(TABLES_KEY, filtered);

  // Delete related columns
  const columns = getAllColumns().filter(c => c.table_id !== id);
  saveToStorage(COLUMNS_KEY, columns);

  // Delete related joins
  const joins = getAllJoins().filter(j => j.source_table_id !== id && j.target_table_id !== id);
  saveToStorage(JOINS_KEY, joins);

  updateSchemaCounters(table.schema_id);

  return true;
};

const updateSchemaCounters = (schemaId: number): void => {
  const schemas = getAllSchemas();
  const tables = getAllTables();
  const index = schemas.findIndex(s => s.id === schemaId);

  if (index !== -1) {
    const schemaTables = tables.filter(t => t.schema_id === schemaId);
    schemas[index].table_count = schemaTables.filter(t => t.type === 'table' || t.type === 'temp_table' || t.type === 'spravochnik').length;
    schemas[index].view_count = schemaTables.filter(t => t.type === 'view' || t.type === 'materialized_view').length;
    schemas[index].updated_at = new Date().toISOString();
    saveToStorage(SCHEMAS_KEY, schemas);
  }
};

// ==================== COLUMNS ====================
export const getAllColumns = (): MetadataColumn[] => {
  return getFromStorage<MetadataColumn>(COLUMNS_KEY, metadataData.columns as MetadataColumn[]);
};

export const getColumnsByTableId = (tableId: number): MetadataColumn[] => {
  const columns = getAllColumns();
  return columns.filter(c => c.table_id === tableId).sort((a, b) => a.display_order - b.display_order);
};

export const addColumn = (tableId: number, data: ColumnFormData): MetadataColumn => {
  const columns = getAllColumns();
  const maxId = columns.reduce((max, c) => c.id > max ? c.id : max, 0);
  const tableColumns = columns.filter(c => c.table_id === tableId);
  const maxOrder = tableColumns.reduce((max, c) => c.display_order > max ? c.display_order : max, 0);

  const newColumn: MetadataColumn = {
    id: maxId + 1,
    table_id: tableId,
    ...data,
    display_order: maxOrder + 1,
  };

  columns.push(newColumn);
  saveToStorage(COLUMNS_KEY, columns);
  updateTableColumnCount(tableId);

  return newColumn;
};

export const updateColumn = (id: number, data: Partial<ColumnFormData>): MetadataColumn | null => {
  const columns = getAllColumns();
  const index = columns.findIndex(c => c.id === id);
  if (index === -1) return null;

  columns[index] = { ...columns[index], ...data };
  saveToStorage(COLUMNS_KEY, columns);
  return columns[index];
};

export const deleteColumn = (id: number): boolean => {
  const columns = getAllColumns();
  const column = columns.find(c => c.id === id);
  if (!column) return false;

  const filtered = columns.filter(c => c.id !== id);
  saveToStorage(COLUMNS_KEY, filtered);
  updateTableColumnCount(column.table_id);

  return true;
};

const updateTableColumnCount = (tableId: number): void => {
  const tables = getAllTables();
  const columns = getAllColumns();
  const index = tables.findIndex(t => t.id === tableId);

  if (index !== -1) {
    tables[index].column_count = columns.filter(c => c.table_id === tableId).length;
    tables[index].updated_at = new Date().toISOString();
    saveToStorage(TABLES_KEY, tables);
  }
};

// ==================== ROUTINES ====================
export const getAllRoutines = (): MetadataRoutine[] => {
  return getFromStorage<MetadataRoutine>(ROUTINES_KEY, metadataData.routines as MetadataRoutine[]);
};

export const getRoutineById = (id: number): MetadataRoutine | null => {
  const routines = getAllRoutines();
  return routines.find(r => r.id === id) || null;
};

export const getRoutinesBySchema = (schemaId: number): MetadataRoutine[] => {
  const routines = getAllRoutines();
  return routines.filter(r => r.schema_id === schemaId);
};

export const getRoutinesByDataSource = (dataSourceId: number): MetadataRoutine[] => {
  const routines = getAllRoutines();
  return routines.filter(r => r.data_source_id === dataSourceId);
};

export const addRoutine = (data: RoutineFormData): MetadataRoutine => {
  const routines = getAllRoutines();
  const maxId = routines.reduce((max, r) => r.id > max ? r.id : max, 0);
  const now = new Date().toISOString();

  const newRoutine: MetadataRoutine = {
    id: maxId + 1,
    ...data,
    return_type: data.type === 'function' ? data.return_type : null,
    created_at: now,
    updated_at: now,
    updated_by: 1,
  };

  routines.push(newRoutine);
  saveToStorage(ROUTINES_KEY, routines);

  return newRoutine;
};

export const updateRoutine = (id: number, data: Partial<RoutineFormData>): MetadataRoutine | null => {
  const routines = getAllRoutines();
  const index = routines.findIndex(r => r.id === id);
  if (index === -1) return null;

  routines[index] = {
    ...routines[index],
    ...data,
    updated_at: new Date().toISOString(),
    updated_by: 1,
  };

  saveToStorage(ROUTINES_KEY, routines);
  return routines[index];
};

export const deleteRoutine = (id: number): boolean => {
  const routines = getAllRoutines();
  const filtered = routines.filter(r => r.id !== id);
  if (filtered.length === routines.length) return false;

  saveToStorage(ROUTINES_KEY, filtered);
  return true;
};

// ==================== JOINS ====================
export const getAllJoins = (): TableJoin[] => {
  return getFromStorage<TableJoin>(JOINS_KEY, metadataData.joins as TableJoin[]);
};

export const getJoinById = (id: number): TableJoin | null => {
  const joins = getAllJoins();
  return joins.find(j => j.id === id) || null;
};

export const getJoinsByTableId = (tableId: number): TableJoin[] => {
  const joins = getAllJoins();
  return joins.filter(j => j.source_table_id === tableId || j.target_table_id === tableId);
};

export const addJoin = (data: JoinFormData): TableJoin => {
  const joins = getAllJoins();
  const maxId = joins.reduce((max, j) => j.id > max ? j.id : max, 0);
  const now = new Date().toISOString();

  const newJoin: TableJoin = {
    id: maxId + 1,
    ...data,
    created_at: now,
    updated_at: now,
    updated_by: 1,
  };

  joins.push(newJoin);
  saveToStorage(JOINS_KEY, joins);

  return newJoin;
};

export const updateJoin = (id: number, data: Partial<JoinFormData>): TableJoin | null => {
  const joins = getAllJoins();
  const index = joins.findIndex(j => j.id === id);
  if (index === -1) return null;

  joins[index] = {
    ...joins[index],
    ...data,
    updated_at: new Date().toISOString(),
    updated_by: 1,
  };

  saveToStorage(JOINS_KEY, joins);
  return joins[index];
};

export const deleteJoin = (id: number): boolean => {
  const joins = getAllJoins();
  const filtered = joins.filter(j => j.id !== id);
  if (filtered.length === joins.length) return false;

  saveToStorage(JOINS_KEY, filtered);
  return true;
};

// ==================== FOREIGN KEYS ====================
export const getAllForeignKeys = (): ForeignKey[] => {
  return getFromStorage<ForeignKey>(FK_KEY, metadataData.foreign_keys as ForeignKey[]);
};

export const getForeignKeysByTableId = (tableId: number): ForeignKey[] => {
  const fks = getAllForeignKeys();
  return fks.filter(fk => fk.source_table_id === tableId || fk.target_table_id === tableId);
};

// ==================== INDEXES ====================
export const getAllIndexes = (): TableIndex[] => {
  return getFromStorage<TableIndex>(INDEX_KEY, metadataData.indexes as TableIndex[]);
};

export const getIndexesByTableId = (tableId: number): TableIndex[] => {
  const indexes = getAllIndexes();
  return indexes.filter(i => i.table_id === tableId);
};

// ==================== FILTER VALUES ====================
export const getAllFilterValues = (): FilterValue[] => {
  return getFromStorage<FilterValue>(FILTER_KEY, metadataData.filter_values as FilterValue[]);
};

export const getFilterValuesByTableId = (tableId: number): FilterValue[] => {
  const filters = getAllFilterValues();
  return filters.filter(f => f.table_id === tableId);
};

// ==================== RESET ====================
export const resetMetadata = (): void => {
  localStorage.setItem(SCHEMAS_KEY, JSON.stringify(metadataData.schemas));
  localStorage.setItem(TABLES_KEY, JSON.stringify(metadataData.tables));
  localStorage.setItem(COLUMNS_KEY, JSON.stringify(metadataData.columns));
  localStorage.setItem(ROUTINES_KEY, JSON.stringify(metadataData.routines));
  localStorage.setItem(JOINS_KEY, JSON.stringify(metadataData.joins));
  localStorage.setItem(FK_KEY, JSON.stringify(metadataData.foreign_keys));
  localStorage.setItem(INDEX_KEY, JSON.stringify(metadataData.indexes));
  localStorage.setItem(FILTER_KEY, JSON.stringify(metadataData.filter_values));
};