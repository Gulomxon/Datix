// Table types
export type TableType = 'table' | 'view' | 'materialized_view' | 'temp_table' | 'spravochnik';
export type SizeCategory = 'small' | 'medium' | 'high' | 'super_high';
export type AccessLevel = 'public' | 'restricted' | 'confidential';
export type RefreshFrequency = 'realtime' | 'hourly' | 'daily' | 'weekly' | 'monthly' | null;

// Routine types
export type RoutineType = 'function' | 'procedure' | 'package' | 'trigger';

// Join types
export type JoinType = 'INNER' | 'LEFT' | 'RIGHT' | 'FULL' | 'CROSS';

// Schema
export interface MetadataSchema {
  id: number;
  data_source_id: number;
  schema_name: string;
  display_name: string;
  description: string;
  owner: string;
  is_active: boolean;
  table_count: number;
  view_count: number;
  created_at: string;
  updated_at: string;
  updated_by: number;
}

export interface SchemaFormData {
  data_source_id: number;
  schema_name: string;
  display_name: string;
  description: string;
  owner: string;
  is_active: boolean;
}

// Table
export interface MetadataTable {
  id: number;
  data_source_id: number;
  schema_id: number;
  table_name: string;
  display_name: string;
  description: string;
  type: TableType;
  row_count: number;
  column_count: number;
  size_category: SizeCategory;
  size_mb: number;
  is_full_scan_allowed: boolean;
  max_rows_recommendation: number;
  is_filterable: boolean;
  filter_columns: string[];
  has_foreign_keys: boolean;
  primary_key: string | null;
  is_partitioned: boolean;
  partition_key: string | null;
  refresh_frequency: RefreshFrequency;
  last_analyzed: string | null;
  owner: string;
  is_sensitive: boolean;
  access_level: AccessLevel;
  index_count: number;
  has_audit_columns: boolean;
  default_order_by: string;
  cache_ttl: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  updated_by: number;
}

export interface TableFormData {
  data_source_id: number;
  schema_id: number;
  table_name: string;
  display_name: string;
  description: string;
  type: TableType;
  row_count: number;
  size_category: SizeCategory;
  size_mb: number;
  is_full_scan_allowed: boolean;
  max_rows_recommendation: number;
  is_filterable: boolean;
  filter_columns: string[];
  primary_key: string;
  is_partitioned: boolean;
  partition_key: string;
  refresh_frequency: RefreshFrequency;
  owner: string;
  is_sensitive: boolean;
  access_level: AccessLevel;
  has_audit_columns: boolean;
  default_order_by: string;
  cache_ttl: number;
  is_active: boolean;
}

// Column
export interface MetadataColumn {
  id: number;
  table_id: number;
  column_name: string;
  display_name: string;
  data_type: string;
  length: number | null;
  precision: number | null;
  is_nullable: boolean;
  is_primary_key: boolean;
  is_foreign_key: boolean;
  foreign_table_id: number | null;
  foreign_column: string | null;
  default_value: string | null;
  description: string;
  is_filterable: boolean;
  is_sortable: boolean;
  is_searchable: boolean;
  display_order: number;
  is_visible: boolean;
  format_pattern: string | null;
}

export interface ColumnFormData {
  column_name: string;
  display_name: string;
  data_type: string;
  length: number | null;
  precision: number | null;
  is_nullable: boolean;
  is_primary_key: boolean;
  is_foreign_key: boolean;
  foreign_table_id: number | null;
  foreign_column: string | null;
  default_value: string | null;
  description: string;
  is_filterable: boolean;
  is_sortable: boolean;
  is_searchable: boolean;
  is_visible: boolean;
  format_pattern: string | null;
}

// Foreign Key
export interface ForeignKey {
  id: number;
  source_table_id: number;
  source_column: string;
  target_table_id: number;
  target_column: string;
  constraint_name: string;
  on_delete: 'CASCADE' | 'SET NULL' | 'RESTRICT' | 'NO ACTION';
  on_update: 'CASCADE' | 'SET NULL' | 'RESTRICT' | 'NO ACTION';
}

// Index
export interface TableIndex {
  id: number;
  table_id: number;
  index_name: string;
  index_type: 'PRIMARY' | 'UNIQUE' | 'BTREE' | 'HASH' | 'FULLTEXT';
  columns: string[];
  is_unique: boolean;
}

// Filter Value
export interface FilterValue {
  id: number;
  table_id: number;
  column_name: string;
  values: { value: string; label: string }[];
}

// Routine (Function/Procedure)
export interface RoutineParameter {
  name: string;
  data_type: string;
  direction: 'IN' | 'OUT' | 'INOUT';
  default_value: string | null;
  description: string;
}

export interface MetadataRoutine {
  id: number;
  data_source_id: number;
  schema_id: number;
  routine_name: string;
  display_name: string;
  description: string;
  type: RoutineType;
  return_type: string | null;
  parameters: RoutineParameter[];
  source_code: string;
  is_deterministic: boolean;
  owner: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  updated_by: number;
}

export interface RoutineFormData {
  data_source_id: number;
  schema_id: number;
  routine_name: string;
  display_name: string;
  description: string;
  type: RoutineType;
  return_type: string;
  parameters: RoutineParameter[];
  source_code: string;
  is_deterministic: boolean;
  owner: string;
  is_active: boolean;
}

// Table Join
// Join Condition - yangilangan
export interface JoinCondition {
  id: number;
  source_expression: string; // column yoki expression (masalan: SUBSTR(code, 1, 3))
  source_column: string | null; // oddiy column tanlash uchun
  source_is_expression: boolean; // true = custom expression, false = oddiy column
  target_expression: string;
  target_column: string | null;
  target_is_expression: boolean;
  operator: '=' | '<>' | '<' | '>' | '<=' | '>=' | 'LIKE' | 'IN' | 'BETWEEN';
}

export interface JoinFormData {
  name: string;
  description: string;
  source_table_id: number;
  target_table_id: number;
  join_type: JoinType;
  join_conditions: JoinCondition[];
  is_recommended: boolean;
  performance_note: string;
  is_active: boolean;
}

export interface TableJoin {
  id: number;
  name: string;
  description: string;
  source_table_id: number;
  target_table_id: number;
  join_type: JoinType;
  join_conditions: JoinCondition[];
  is_recommended: boolean;
  performance_note: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  updated_by: number;
}

export interface JoinFormData {
  name: string;
  description: string;
  source_table_id: number;
  target_table_id: number;
  join_type: JoinType;
  join_conditions: JoinCondition[];
  is_recommended: boolean;
  performance_note: string;
  is_active: boolean;
}

// Filterable Table Configuration
export interface FilterableConfig {
  is_filter_source: boolean; // Bu table filter sifatida ishlatilishi mumkin
  value_column: string; // Filter qiymati (masalan: code)
  display_column: string; // Ko'rsatiladigan matn (masalan: name)
  parent_filter_table_id: number | null; // Bog'liq filter (cascade uchun)
  parent_filter_column: string | null;
  order_by: string; // Tartib (masalan: name ASC)
  where_clause: string; // Qo'shimcha shart (masalan: is_active = 1)
}

// Required Filter for tables with is_full_scan_allowed = false
export interface RequiredFilter {
  column_name: string;
  filter_table_id: number | null; // Agar dropdown bo'lsa
  filter_type: 'dropdown' | 'date' | 'date_range' | 'text' | 'number';
  is_required: boolean;
  default_value: string | null;
  default_operator: '=' | '>' | '<' | '>=' | '<=' | 'BETWEEN' | 'LIKE' | 'IN';
}

// Table - yangilangan
export interface MetadataTable {
  id: number;
  data_source_id: number;
  schema_id: number;
  table_name: string;
  display_name: string;
  description: string;
  type: TableType;
  row_count: number;
  column_count: number;
  size_category: SizeCategory;
  size_mb: number;
  is_full_scan_allowed: boolean;
  max_rows_recommendation: number;
  
  // Filterable source config (bu table filter sifatida ishlatilsa)
  is_filter_source: boolean;
  filterable_config: FilterableConfig | null;
  
  // Required filters (is_full_scan_allowed = false bo'lganda)
  required_filters: RequiredFilter[];
  
  // Existing fields
  is_filterable: boolean;
  filter_columns: string[];
  has_foreign_keys: boolean;
  primary_key: string | null;
  is_partitioned: boolean;
  partition_key: string | null;
  refresh_frequency: RefreshFrequency;
  last_analyzed: string | null;
  owner: string;
  is_sensitive: boolean;
  access_level: AccessLevel;
  index_count: number;
  has_audit_columns: boolean;
  default_order_by: string;
  cache_ttl: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  updated_by: number;
}

export interface TableFormData {
  data_source_id: number;
  schema_id: number;
  table_name: string;
  display_name: string;
  description: string;
  type: TableType;
  row_count: number;
  size_category: SizeCategory;
  size_mb: number;
  is_full_scan_allowed: boolean;
  max_rows_recommendation: number;
  
  // Filterable source
  is_filter_source: boolean;
  filterable_config: FilterableConfig | null;
  
  // Required filters
  required_filters: RequiredFilter[];
  
  is_filterable: boolean;
  filter_columns: string[];
  primary_key: string;
  is_partitioned: boolean;
  partition_key: string;
  refresh_frequency: RefreshFrequency;
  owner: string;
  is_sensitive: boolean;
  access_level: AccessLevel;
  has_audit_columns: boolean;
  default_order_by: string;
  cache_ttl: number;
  is_active: boolean;
}