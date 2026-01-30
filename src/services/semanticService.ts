import semanticData from '../data/semantic.json';
import type {
  SemanticFolder,
  SemanticFolderTranslation,
  SemanticFolderFormData,
  SemanticFolderNode,
  SemanticDimension,
  SemanticDimensionTranslation,
  SemanticDimensionFormData,
  SemanticMetric,
  SemanticMetricTranslation,
  SemanticMetricFormData,
  SemanticJoin,
  SemanticJoinFormData,
  SemanticPermission,
  SemanticPermissionFormData,
} from '../types/semantic.ts';

// Storage keys
const STORAGE_KEYS = {
  folders: 'datix_semantic_folders',
  folder_translations: 'datix_semantic_folder_translations',
  dimensions: 'datix_semantic_dimensions',
  dimension_translations: 'datix_semantic_dimension_translations',
  metrics: 'datix_semantic_metrics',
  metric_translations: 'datix_semantic_metric_translations',
  joins: 'datix_semantic_joins',
  permissions: 'datix_semantic_permissions',
};

// ============================================
// FOLDERS
// ============================================

export const getAllFolders = (): SemanticFolder[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.folders);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    const folders = semanticData.folders as SemanticFolder[];
    localStorage.setItem(STORAGE_KEYS.folders, JSON.stringify(folders));
    return folders;
  } catch {
    const folders = semanticData.folders as SemanticFolder[];
    localStorage.setItem(STORAGE_KEYS.folders, JSON.stringify(folders));
    return folders;
  }
};

export const getFolderById = (id: number): SemanticFolder | null => {
  return getAllFolders().find(f => f.id === id) || null;
};

export const getFoldersByParent = (parentId: number | null): SemanticFolder[] => {
  return getAllFolders()
    .filter(f => f.parent_id === parentId && f.is_active)
    .sort((a, b) => a.order_index - b.order_index);
};

export const getFoldersByDataSource = (dataSourceId: number): SemanticFolder[] => {
  return getAllFolders()
    .filter(f => f.data_source_id === dataSourceId || f.data_source_id === null)
    .sort((a, b) => a.order_index - b.order_index);
};

export const buildFolderTree = (parentId: number | null = null, level: number = 0): SemanticFolderNode[] => {
  const folders = getAllFolders();
  const dimensions = getAllDimensions();
  const metrics = getAllMetrics();
  
  const children = folders
    .filter(f => f.parent_id === parentId && f.is_active)
    .sort((a, b) => a.order_index - b.order_index);
  
  return children.map(folder => {
    const path = buildFolderPath(folder.id);
    const childNodes = buildFolderTree(folder.id, level + 1);
    
    // Count dimensions and metrics in this folder and children
    const folderIds = [folder.id, ...getDescendantFolderIds(folder.id)];
    const dimensionCount = dimensions.filter(d => folderIds.includes(d.folder_id) && d.is_active).length;
    const metricCount = metrics.filter(m => folderIds.includes(m.folder_id) && m.is_active).length;
    
    return {
      ...folder,
      children: childNodes,
      level,
      path,
      dimension_count: dimensionCount,
      metric_count: metricCount,
    };
  });
};

export const buildFolderPath = (folderId: number): string => {
  const folders = getAllFolders();
  const path: string[] = [];
  let current = folders.find(f => f.id === folderId);
  
  while (current) {
    path.unshift(current.code);
    current = current.parent_id ? folders.find(f => f.id === current!.parent_id) : undefined;
  }
  
  return path.join('/');
};

export const getDescendantFolderIds = (folderId: number): number[] => {
  const folders = getAllFolders();
  const ids: number[] = [];
  
  const findChildren = (parentId: number) => {
    folders.filter(f => f.parent_id === parentId).forEach(child => {
      ids.push(child.id);
      findChildren(child.id);
    });
  };
  
  findChildren(folderId);
  return ids;
};

export const addFolder = (data: SemanticFolderFormData): SemanticFolder => {
  const folders = getAllFolders();
  const maxId = folders.reduce((max, f) => f.id > max ? f.id : max, 0);
  const now = new Date().toISOString();
  
  const newFolder: SemanticFolder = {
    id: maxId + 1,
    parent_id: data.parent_id,
    data_source_id: data.data_source_id,
    code: data.code,
    name: data.name,
    description: data.description,
    icon: data.icon,
    color: data.color,
    order_index: data.order_index,
    inherit_permissions: data.inherit_permissions,
    allowed_roles: data.allowed_roles,
    allowed_users: data.allowed_users,
    default_allow_filter: data.default_allow_filter,
    default_allow_group: data.default_allow_group,
    default_allow_order: data.default_allow_order,
    default_allow_select: data.default_allow_select,
    is_active: data.is_active,
    created_at: now,
    updated_at: now,
    created_by: 1,
  };
  
  folders.push(newFolder);
  localStorage.setItem(STORAGE_KEYS.folders, JSON.stringify(folders));
  
  // Save translations
  if (data.translations && data.translations.length > 0) {
    const translations = getAllFolderTranslations();
    const maxTransId = translations.reduce((max, t) => t.id > max ? t.id : max, 0);
    
    data.translations.forEach((t, idx) => {
      translations.push({
        id: maxTransId + idx + 1,
        folder_id: newFolder.id,
        lang: t.lang,
        name: t.name,
        description: t.description,
      });
    });
    
    localStorage.setItem(STORAGE_KEYS.folder_translations, JSON.stringify(translations));
  }
  
  return newFolder;
};

export const updateFolder = (id: number, data: Partial<SemanticFolderFormData>): SemanticFolder | null => {
  const folders = getAllFolders();
  const index = folders.findIndex(f => f.id === id);
  
  if (index === -1) return null;
  
  folders[index] = {
    ...folders[index],
    ...data,
    updated_at: new Date().toISOString(),
  };
  
  localStorage.setItem(STORAGE_KEYS.folders, JSON.stringify(folders));
  return folders[index];
};

export const deleteFolder = (id: number): boolean => {
  // Check for children
  const childFolders = getAllFolders().filter(f => f.parent_id === id);
  if (childFolders.length > 0) {
    // Delete children first (cascade)
    childFolders.forEach(child => deleteFolder(child.id));
  }
  
  // Delete dimensions in this folder
  const dimensions = getAllDimensions().filter(d => d.folder_id === id);
  dimensions.forEach(d => deleteDimension(d.id));
  
  // Delete metrics in this folder
  const metrics = getAllMetrics().filter(m => m.folder_id === id);
  metrics.forEach(m => deleteMetric(m.id));
  
  // Delete folder
  const folders = getAllFolders();
  const filtered = folders.filter(f => f.id !== id);
  
  if (filtered.length === folders.length) return false;
  
  localStorage.setItem(STORAGE_KEYS.folders, JSON.stringify(filtered));
  
  // Delete translations
  const translations = getAllFolderTranslations().filter(t => t.folder_id !== id);
  localStorage.setItem(STORAGE_KEYS.folder_translations, JSON.stringify(translations));
  
  return true;
};

// Folder Translations
export const getAllFolderTranslations = (): SemanticFolderTranslation[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.folder_translations);
    if (stored) {
      return JSON.parse(stored);
    }
    const translations = semanticData.folder_translations as SemanticFolderTranslation[];
    localStorage.setItem(STORAGE_KEYS.folder_translations, JSON.stringify(translations));
    return translations;
  } catch {
    const translations = semanticData.folder_translations as SemanticFolderTranslation[];
    localStorage.setItem(STORAGE_KEYS.folder_translations, JSON.stringify(translations));
    return translations;
  }
};

export const getFolderTranslations = (folderId: number): SemanticFolderTranslation[] => {
  return getAllFolderTranslations().filter(t => t.folder_id === folderId);
};

export const getFolderTranslation = (folderId: number, lang: string): SemanticFolderTranslation | null => {
  return getAllFolderTranslations().find(t => t.folder_id === folderId && t.lang === lang) || null;
};

// ============================================
// DIMENSIONS
// ============================================

export const getAllDimensions = (): SemanticDimension[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.dimensions);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    const dimensions = semanticData.dimensions as SemanticDimension[];
    localStorage.setItem(STORAGE_KEYS.dimensions, JSON.stringify(dimensions));
    return dimensions;
  } catch {
    const dimensions = semanticData.dimensions as SemanticDimension[];
    localStorage.setItem(STORAGE_KEYS.dimensions, JSON.stringify(dimensions));
    return dimensions;
  }
};

export const getDimensionById = (id: number): SemanticDimension | null => {
  return getAllDimensions().find(d => d.id === id) || null;
};

export const getDimensionsByFolder = (folderId: number): SemanticDimension[] => {
  return getAllDimensions()
    .filter(d => d.folder_id === folderId && d.is_active)
    .sort((a, b) => a.order_index - b.order_index);
};

export const getDimensionsByTable = (tableId: number): SemanticDimension[] => {
  return getAllDimensions()
    .filter(d => d.table_id === tableId && d.is_active)
    .sort((a, b) => a.order_index - b.order_index);
};

export const addDimension = (data: SemanticDimensionFormData): SemanticDimension => {
  const dimensions = getAllDimensions();
  const maxId = dimensions.reduce((max, d) => d.id > max ? d.id : max, 0);
  const now = new Date().toISOString();
  
  const newDimension: SemanticDimension = {
    id: maxId + 1,
    folder_id: data.folder_id,
    table_id: data.table_id,
    column_id: data.column_id,
    code: data.code,
    name: data.name,
    description: data.description,
    data_type: data.data_type,
    format_pattern: data.format_pattern,
    allow_select: data.allow_select,
    allow_filter: data.allow_filter,
    allow_group: data.allow_group,
    allow_order: data.allow_order,
    default_aggregation: data.default_aggregation,
    allowed_aggregations: data.allowed_aggregations,
    is_reference: data.is_reference,
    reference_dimension_id: data.reference_dimension_id,
    reference_display_column: data.reference_display_column,
    is_calculated: data.is_calculated,
    expression: data.expression,
    source_dimension_ids: data.source_dimension_ids,
    order_index: data.order_index,
    is_active: data.is_active,
    created_at: now,
    updated_at: now,
    created_by: 1,
  };
  
  dimensions.push(newDimension);
  localStorage.setItem(STORAGE_KEYS.dimensions, JSON.stringify(dimensions));
  
  // Save translations
  if (data.translations && data.translations.length > 0) {
    const translations = getAllDimensionTranslations();
    const maxTransId = translations.reduce((max, t) => t.id > max ? t.id : max, 0);
    
    data.translations.forEach((t, idx) => {
      translations.push({
        id: maxTransId + idx + 1,
        dimension_id: newDimension.id,
        lang: t.lang,
        name: t.name,
        description: t.description,
      });
    });
    
    localStorage.setItem(STORAGE_KEYS.dimension_translations, JSON.stringify(translations));
  }
  
  return newDimension;
};

export const updateDimension = (id: number, data: Partial<SemanticDimensionFormData>): SemanticDimension | null => {
  const dimensions = getAllDimensions();
  const index = dimensions.findIndex(d => d.id === id);
  
  if (index === -1) return null;
  
  dimensions[index] = {
    ...dimensions[index],
    ...data,
    updated_at: new Date().toISOString(),
  };
  
  localStorage.setItem(STORAGE_KEYS.dimensions, JSON.stringify(dimensions));
  return dimensions[index];
};

export const deleteDimension = (id: number): boolean => {
  const dimensions = getAllDimensions();
  const filtered = dimensions.filter(d => d.id !== id);
  
  if (filtered.length === dimensions.length) return false;
  
  localStorage.setItem(STORAGE_KEYS.dimensions, JSON.stringify(filtered));
  
  // Delete translations
  const translations = getAllDimensionTranslations().filter(t => t.dimension_id !== id);
  localStorage.setItem(STORAGE_KEYS.dimension_translations, JSON.stringify(translations));
  
  return true;
};

// Dimension Translations
export const getAllDimensionTranslations = (): SemanticDimensionTranslation[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.dimension_translations);
    if (stored) {
      return JSON.parse(stored);
    }
    const translations = semanticData.dimension_translations as SemanticDimensionTranslation[];
    localStorage.setItem(STORAGE_KEYS.dimension_translations, JSON.stringify(translations));
    return translations;
  } catch {
    const translations = semanticData.dimension_translations as SemanticDimensionTranslation[];
    localStorage.setItem(STORAGE_KEYS.dimension_translations, JSON.stringify(translations));
    return translations;
  }
};

export const getDimensionTranslations = (dimensionId: number): SemanticDimensionTranslation[] => {
  return getAllDimensionTranslations().filter(t => t.dimension_id === dimensionId);
};

// ============================================
// METRICS
// ============================================

export const getAllMetrics = (): SemanticMetric[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.metrics);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    const metrics = semanticData.metrics as SemanticMetric[];
    localStorage.setItem(STORAGE_KEYS.metrics, JSON.stringify(metrics));
    return metrics;
  } catch {
    const metrics = semanticData.metrics as SemanticMetric[];
    localStorage.setItem(STORAGE_KEYS.metrics, JSON.stringify(metrics));
    return metrics;
  }
};

export const getMetricById = (id: number): SemanticMetric | null => {
  return getAllMetrics().find(m => m.id === id) || null;
};

export const getMetricsByFolder = (folderId: number): SemanticMetric[] => {
  return getAllMetrics()
    .filter(m => m.folder_id === folderId && m.is_active)
    .sort((a, b) => a.order_index - b.order_index);
};

export const addMetric = (data: SemanticMetricFormData): SemanticMetric => {
  const metrics = getAllMetrics();
  const maxId = metrics.reduce((max, m) => m.id > max ? m.id : max, 0);
  const now = new Date().toISOString();
  
  const newMetric: SemanticMetric = {
    id: maxId + 1,
    folder_id: data.folder_id,
    code: data.code,
    name: data.name,
    description: data.description,
    base_dimension_id: data.base_dimension_id,
    aggregation_type: data.aggregation_type,
    expression: data.expression,
    format_pattern: data.format_pattern,
    allow_filter: data.allow_filter,
    allow_order: data.allow_order,
    source_dimension_ids: data.source_dimension_ids,
    order_index: data.order_index,
    is_active: data.is_active,
    created_at: now,
    updated_at: now,
    created_by: 1,
  };
  
  metrics.push(newMetric);
  localStorage.setItem(STORAGE_KEYS.metrics, JSON.stringify(metrics));
  
  return newMetric;
};

export const updateMetric = (id: number, data: Partial<SemanticMetricFormData>): SemanticMetric | null => {
  const metrics = getAllMetrics();
  const index = metrics.findIndex(m => m.id === id);
  
  if (index === -1) return null;
  
  metrics[index] = {
    ...metrics[index],
    ...data,
    updated_at: new Date().toISOString(),
  };
  
  localStorage.setItem(STORAGE_KEYS.metrics, JSON.stringify(metrics));
  return metrics[index];
};

export const deleteMetric = (id: number): boolean => {
  const metrics = getAllMetrics();
  const filtered = metrics.filter(m => m.id !== id);
  
  if (filtered.length === metrics.length) return false;
  
  localStorage.setItem(STORAGE_KEYS.metrics, JSON.stringify(filtered));
  return true;
};

// Metric Translations
export const getAllMetricTranslations = (): SemanticMetricTranslation[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.metric_translations);
    if (stored) {
      return JSON.parse(stored);
    }
    const translations = semanticData.metric_translations as SemanticMetricTranslation[];
    localStorage.setItem(STORAGE_KEYS.metric_translations, JSON.stringify(translations));
    return translations;
  } catch {
    const translations = semanticData.metric_translations as SemanticMetricTranslation[];
    localStorage.setItem(STORAGE_KEYS.metric_translations, JSON.stringify(translations));
    return translations;
  }
};

// ============================================
// JOINS
// ============================================

export const getAllSemanticJoins = (): SemanticJoin[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.joins);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    const joins = semanticData.joins as SemanticJoin[];
    localStorage.setItem(STORAGE_KEYS.joins, JSON.stringify(joins));
    return joins;
  } catch {
    const joins = semanticData.joins as SemanticJoin[];
    localStorage.setItem(STORAGE_KEYS.joins, JSON.stringify(joins));
    return joins;
  }
};

export const getSemanticJoinById = (id: number): SemanticJoin | null => {
  return getAllSemanticJoins().find(j => j.id === id) || null;
};

export const addSemanticJoin = (data: SemanticJoinFormData): SemanticJoin => {
  const joins = getAllSemanticJoins();
  const maxId = joins.reduce((max, j) => j.id > max ? j.id : max, 0);
  const now = new Date().toISOString();
  
  const newJoin: SemanticJoin = {
    id: maxId + 1,
    name: data.name,
    description: data.description,
    left_table_id: data.left_table_id,
    right_table_id: data.right_table_id,
    join_type: data.join_type,
    conditions: data.conditions.map((c, idx) => ({
      id: idx + 1,
      join_id: maxId + 1,
      left_expression: c.left_expression,
      operator: c.operator,
      right_expression: c.right_expression,
    })),
    is_auto_apply: data.is_auto_apply,
    priority: data.priority,
    applies_to_folders: data.applies_to_folders,
    is_active: data.is_active,
    created_at: now,
    updated_at: now,
    created_by: 1,
  };
  
  joins.push(newJoin);
  localStorage.setItem(STORAGE_KEYS.joins, JSON.stringify(joins));
  return newJoin;
};

export const updateSemanticJoin = (id: number, data: Partial<SemanticJoinFormData>): SemanticJoin | null => {
  const joins = getAllSemanticJoins();
  const index = joins.findIndex(j => j.id === id);
  
  if (index === -1) return null;
  
  // Handle conditions separately if provided
  let updatedConditions = joins[index].conditions;
  if (data.conditions) {
    updatedConditions = data.conditions.map((c, idx) => ({
      id: idx + 1,
      join_id: id,
      left_expression: c.left_expression,
      operator: c.operator,
      right_expression: c.right_expression,
    }));
  }
  
  // Remove conditions from data to avoid type conflict
  const { conditions, ...restData } = data;
  
  joins[index] = {
    ...joins[index],
    ...restData,
    conditions: updatedConditions,
    updated_at: new Date().toISOString(),
  };
  
  localStorage.setItem(STORAGE_KEYS.joins, JSON.stringify(joins));
  return joins[index];
};

export const deleteSemanticJoin = (id: number): boolean => {
  const joins = getAllSemanticJoins();
  const filtered = joins.filter(j => j.id !== id);
  
  if (filtered.length === joins.length) return false;
  
  localStorage.setItem(STORAGE_KEYS.joins, JSON.stringify(filtered));
  return true;
};

// ============================================
// PERMISSIONS
// ============================================

export const getAllPermissions = (): SemanticPermission[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.permissions);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    const permissions = semanticData.permissions as SemanticPermission[];
    localStorage.setItem(STORAGE_KEYS.permissions, JSON.stringify(permissions));
    return permissions;
  } catch {
    const permissions = semanticData.permissions as SemanticPermission[];
    localStorage.setItem(STORAGE_KEYS.permissions, JSON.stringify(permissions));
    return permissions;
  }
};

export const getPermissionsByTarget = (targetType: string, targetId: number): SemanticPermission[] => {
  return getAllPermissions().filter(p => p.target_type === targetType && p.target_id === targetId);
};

export const getPermissionsForRole = (roleId: number): SemanticPermission[] => {
  return getAllPermissions().filter(p => p.role_id === roleId);
};

export const getPermissionsForUser = (userId: number): SemanticPermission[] => {
  return getAllPermissions().filter(p => p.user_id === userId);
};

export const addPermission = (data: SemanticPermissionFormData): SemanticPermission => {
  const permissions = getAllPermissions();
  const maxId = permissions.reduce((max, p) => p.id > max ? p.id : max, 0);
  
  const newPermission: SemanticPermission = {
    id: maxId + 1,
    target_type: data.target_type,
    target_id: data.target_id,
    role_id: data.role_id,
    user_id: data.user_id,
    can_view: data.can_view,
    can_filter: data.can_filter,
    can_group: data.can_group,
    can_export: data.can_export,
    row_filter: data.row_filter,
    created_at: new Date().toISOString(),
    created_by: 1,
  };
  
  permissions.push(newPermission);
  localStorage.setItem(STORAGE_KEYS.permissions, JSON.stringify(permissions));
  return newPermission;
};

export const updatePermission = (id: number, data: Partial<SemanticPermissionFormData>): SemanticPermission | null => {
  const permissions = getAllPermissions();
  const index = permissions.findIndex(p => p.id === id);
  
  if (index === -1) return null;
  
  permissions[index] = {
    ...permissions[index],
    ...data,
  };
  
  localStorage.setItem(STORAGE_KEYS.permissions, JSON.stringify(permissions));
  return permissions[index];
};

export const deletePermission = (id: number): boolean => {
  const permissions = getAllPermissions();
  const filtered = permissions.filter(p => p.id !== id);
  
  if (filtered.length === permissions.length) return false;
  
  localStorage.setItem(STORAGE_KEYS.permissions, JSON.stringify(filtered));
  return true;
};

// ============================================
// PERMISSION CHECK UTILITIES
// ============================================

export const checkFolderAccess = (folderId: number, roleId: number, userId: number): {
  canView: boolean;
  canFilter: boolean;
  canGroup: boolean;
  canExport: boolean;
  rowFilter: string | null;
} => {
  const folder = getFolderById(folderId);
  if (!folder) {
    return { canView: false, canFilter: false, canGroup: false, canExport: false, rowFilter: null };
  }
  
  // Check direct permissions
  const permissions = getAllPermissions();
  
  // User-specific permission (highest priority)
  const userPermission = permissions.find(
    p => p.target_type === 'folder' && p.target_id === folderId && p.user_id === userId
  );
  
  if (userPermission) {
    return {
      canView: userPermission.can_view,
      canFilter: userPermission.can_filter,
      canGroup: userPermission.can_group,
      canExport: userPermission.can_export,
      rowFilter: userPermission.row_filter,
    };
  }
  
  // Role permission
  const rolePermission = permissions.find(
    p => p.target_type === 'folder' && p.target_id === folderId && p.role_id === roleId
  );
  
  if (rolePermission) {
    return {
      canView: rolePermission.can_view,
      canFilter: rolePermission.can_filter,
      canGroup: rolePermission.can_group,
      canExport: rolePermission.can_export,
      rowFilter: rolePermission.row_filter,
    };
  }
  
  // Check parent folder (inheritance)
  if (folder.inherit_permissions && folder.parent_id) {
    return checkFolderAccess(folder.parent_id, roleId, userId);
  }
  
  // Check allowed_roles
  if (folder.allowed_roles.includes(roleId)) {
    return {
      canView: true,
      canFilter: folder.default_allow_filter,
      canGroup: folder.default_allow_group,
      canExport: true,
      rowFilter: null,
    };
  }
  
  // No access
  return { canView: false, canFilter: false, canGroup: false, canExport: false, rowFilter: null };
};

// ============================================
// RESET
// ============================================

export const resetSemanticData = (): void => {
  localStorage.setItem(STORAGE_KEYS.folders, JSON.stringify(semanticData.folders));
  localStorage.setItem(STORAGE_KEYS.folder_translations, JSON.stringify(semanticData.folder_translations));
  localStorage.setItem(STORAGE_KEYS.dimensions, JSON.stringify(semanticData.dimensions));
  localStorage.setItem(STORAGE_KEYS.dimension_translations, JSON.stringify(semanticData.dimension_translations));
  localStorage.setItem(STORAGE_KEYS.metrics, JSON.stringify(semanticData.metrics));
  localStorage.setItem(STORAGE_KEYS.metric_translations, JSON.stringify(semanticData.metric_translations));
  localStorage.setItem(STORAGE_KEYS.joins, JSON.stringify(semanticData.joins));
  localStorage.setItem(STORAGE_KEYS.permissions, JSON.stringify(semanticData.permissions));
};