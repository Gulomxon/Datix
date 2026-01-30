  // ============================================
  // SEMANTIC FOLDER - Tree navigation structure
  // ============================================

  export interface SemanticFolder {
    id: number;
    parent_id: number | null;
    data_source_id: number | null; // null = cross-database folder
    
    code: string;
    name: string;
    description: string;
    icon: string; // lucide icon name
    color: 'gray' | 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'pink' | 'indigo' | 'orange';
    
    order_index: number;
    
    // Permission inheritance
    inherit_permissions: boolean;
    allowed_roles: number[];
    allowed_users: number[];
    
    // Default behavior for children
    default_allow_filter: boolean;
    default_allow_group: boolean;
    default_allow_order: boolean;
    default_allow_select: boolean;
    
    is_active: boolean;
    created_at: string;
    updated_at: string;
    created_by: number;
  }

  export interface SemanticFolderTranslation {
    id: number;
    folder_id: number;
    lang: 'en' | 'ru' | 'uz';
    name: string;
    description: string;
  }

  export interface SemanticFolderFormData {
    parent_id: number | null;
    data_source_id: number | null;
    code: string;
    name: string;
    description: string;
    icon: string;
    color: SemanticFolder['color'];
    order_index: number;
    inherit_permissions: boolean;
    allowed_roles: number[];
    allowed_users: number[];
    default_allow_filter: boolean;
    default_allow_group: boolean;
    default_allow_order: boolean;
    default_allow_select: boolean;
    is_active: boolean;
    translations: Omit<SemanticFolderTranslation, 'id' | 'folder_id'>[];
  }

  // Tree node for UI
  export interface SemanticFolderNode extends SemanticFolder {
    children: SemanticFolderNode[];
    level: number;
    path: string; // "hr/employees/personal_info"
    dimension_count: number;
    metric_count: number;
  }

  // ============================================
  // SEMANTIC DIMENSION - Column mapping
  // ============================================

  export type DimensionDataType = 'string' | 'number' | 'date' | 'datetime' | 'boolean';
  export type AggregationType = 'none' | 'sum' | 'avg' | 'count' | 'min' | 'max' | 'count_distinct';

  export interface SemanticDimension {
    id: number;
    folder_id: number;
    
    // Source mapping
    table_id: number;
    column_id: number | null; // null for calculated
    
    // Identity
    code: string;
    name: string;
    description: string;
    
    // Data type & format
    data_type: DimensionDataType;
    format_pattern: string | null;
    
    // Behavior
    allow_select: boolean;
    allow_filter: boolean;
    allow_group: boolean;
    allow_order: boolean;
    
    // Aggregation
    default_aggregation: AggregationType;
    allowed_aggregations: AggregationType[];
    
    // Reference (FK display)
    is_reference: boolean;
    reference_dimension_id: number | null;
    reference_display_column: string | null;
    
    // Calculated dimension
    is_calculated: boolean;
    expression: string | null;
    source_dimension_ids: number[];
    
    order_index: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    created_by: number;
  }

  export interface SemanticDimensionTranslation {
    id: number;
    dimension_id: number;
    lang: 'en' | 'ru' | 'uz';
    name: string;
    description: string;
  }

  export interface SemanticDimensionFormData {
    folder_id: number;
    table_id: number;
    column_id: number | null;
    code: string;
    name: string;
    description: string;
    data_type: DimensionDataType;
    format_pattern: string | null;
    allow_select: boolean;
    allow_filter: boolean;
    allow_group: boolean;
    allow_order: boolean;
    default_aggregation: AggregationType;
    allowed_aggregations: AggregationType[];
    is_reference: boolean;
    reference_dimension_id: number | null;
    reference_display_column: string | null;
    is_calculated: boolean;
    expression: string | null;
    source_dimension_ids: number[];
    order_index: number;
    is_active: boolean;
    translations: Omit<SemanticDimensionTranslation, 'id' | 'dimension_id'>[];
  }

  // ============================================
  // SEMANTIC METRIC - Aggregated measures
  // ============================================

  export type MetricAggregationType = 'sum' | 'avg' | 'count' | 'min' | 'max' | 'count_distinct' | 'custom';

  export interface SemanticMetric {
    id: number;
    folder_id: number;
    
    code: string;
    name: string;
    description: string;
    
    // Base or custom
    base_dimension_id: number | null;
    aggregation_type: MetricAggregationType;
    expression: string | null; // for custom: "SUM(salary) / COUNT(*)"
    
    format_pattern: string;
    
    allow_filter: boolean;
    allow_order: boolean;
    
    // Dependencies
    source_dimension_ids: number[];
    
    order_index: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    created_by: number;
  }

  export interface SemanticMetricTranslation {
    id: number;
    metric_id: number;
    lang: 'en' | 'ru' | 'uz';
    name: string;
    description: string;
  }

  export interface SemanticMetricFormData {
    folder_id: number;
    code: string;
    name: string;
    description: string;
    base_dimension_id: number | null;
    aggregation_type: MetricAggregationType;
    expression: string | null;
    format_pattern: string;
    allow_filter: boolean;
    allow_order: boolean;
    source_dimension_ids: number[];
    order_index: number;
    is_active: boolean;
    translations: Omit<SemanticMetricTranslation, 'id' | 'metric_id'>[];
  }

  // ============================================
  // SEMANTIC JOIN - Auto-join configuration
  // ============================================

  export type SemanticJoinType = 'INNER' | 'LEFT' | 'RIGHT' | 'FULL';
  export type JoinOperator = '=' | '<>' | '<' | '>' | '<=' | '>=';

  export interface SemanticJoinCondition {
    id: number;
    join_id: number;
    left_expression: string;
    operator: JoinOperator;
    right_expression: string;
  }

  export interface SemanticJoin {
    id: number;
    name: string;
    description: string;
    
    left_table_id: number;
    right_table_id: number;
    
    join_type: SemanticJoinType;
    conditions: SemanticJoinCondition[];
    
    // Auto-apply
    is_auto_apply: boolean;
    priority: number;
    applies_to_folders: number[]; // [] = all
    
    is_active: boolean;
    created_at: string;
    updated_at: string;
    created_by: number;
  }

  export interface SemanticJoinFormData {
    name: string;
    description: string;
    left_table_id: number;
    right_table_id: number;
    join_type: SemanticJoinType;
    conditions: Omit<SemanticJoinCondition, 'id' | 'join_id'>[];
    is_auto_apply: boolean;
    priority: number;
    applies_to_folders: number[];
    is_active: boolean;
  }

  // ============================================
  // SEMANTIC PERMISSION - Fine-grained access
  // ============================================

  export type PermissionTargetType = 'folder' | 'dimension' | 'metric';

  export interface SemanticPermission {
    id: number;
    
    target_type: PermissionTargetType;
    target_id: number;
    
    role_id: number | null;
    user_id: number | null;
    
    can_view: boolean;
    can_filter: boolean;
    can_group: boolean;
    can_export: boolean;
    
    // Row-level security
    row_filter: string | null; // "branch_id = :user_branch_id"
    
    created_at: string;
    created_by: number;
  }

  export interface SemanticPermissionFormData {
    target_type: PermissionTargetType;
    target_id: number;
    role_id: number | null;
    user_id: number | null;
    can_view: boolean;
    can_filter: boolean;
    can_group: boolean;
    can_export: boolean;
    row_filter: string | null;
  }

  // ============================================
  // UI HELPERS
  // ============================================

  export interface FolderColorConfig {
    bg: string;
    text: string;
    border: string;
  }

  export const FOLDER_COLORS: Record<SemanticFolder['color'], FolderColorConfig> = {
    gray: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' },
    blue: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300' },
    green: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' },
    yellow: { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-300' },
    red: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' },
    purple: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-300' },
    pink: { bg: 'bg-pink-100', text: 'text-pink-700', border: 'border-pink-300' },
    indigo: { bg: 'bg-indigo-100', text: 'text-indigo-700', border: 'border-indigo-300' },
    orange: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' },
  };

  export const FOLDER_ICONS = [
    'folder', 'folder-tree', 'database', 'building', 'building-2', 'users', 'user', 
    'wallet', 'credit-card', 'banknote', 'coins', 'receipt', 'file-text', 'file-spreadsheet',
    'chart-bar', 'chart-line', 'chart-pie', 'trending-up', 'activity',
    'package', 'box', 'archive', 'truck', 'shopping-cart', 'store',
    'calendar', 'clock', 'timer', 'history',
    'settings', 'sliders', 'tool', 'wrench',
    'shield', 'lock', 'key', 'eye',
    'globe', 'map', 'map-pin', 'navigation',
    'phone', 'mail', 'message-square', 'bell',
    'heart', 'star', 'bookmark', 'tag', 'hash',
    'grid', 'list', 'layers', 'layout',
  ] as const;

  export const DATA_TYPE_ICONS: Record<DimensionDataType, string> = {
    string: 'type',
    number: 'hash',
    date: 'calendar',
    datetime: 'clock',
    boolean: 'toggle-left',
  };

  export const AGGREGATION_OPTIONS: { value: AggregationType; label: string }[] = [
    { value: 'none', label: 'None' },
    { value: 'sum', label: 'Sum' },
    { value: 'avg', label: 'Average' },
    { value: 'count', label: 'Count' },
    { value: 'min', label: 'Minimum' },
    { value: 'max', label: 'Maximum' },
    { value: 'count_distinct', label: 'Count Distinct' },
  ];

  export const FORMAT_PATTERNS = [
    { value: null, label: 'Default' },
    { value: '#,##0', label: 'Integer (1,234)' },
    { value: '#,##0.00', label: 'Decimal (1,234.56)' },
    { value: '#,##0.00%', label: 'Percent (12.34%)' },
    { value: 'YYYY-MM-DD', label: 'Date (2025-01-20)' },
    { value: 'DD.MM.YYYY', label: 'Date (20.01.2025)' },
    { value: 'DD/MM/YYYY', label: 'Date (20/01/2025)' },
    { value: 'YYYY-MM-DD HH:mm', label: 'DateTime (2025-01-20 14:30)' },
    { value: 'DD.MM.YYYY HH:mm', label: 'DateTime (20.01.2025 14:30)' },
  ];