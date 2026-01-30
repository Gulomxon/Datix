import React, { useState, useEffect } from 'react';
import { Shield, Edit, Trash2, Plus, FolderTree, Layers, Hash, Users, User, Filter } from 'lucide-react';
import { useTranslation } from '../../../hooks/useTranslation';
import {
  getAllPermissions,
  deletePermission,
  getAllFolders,
  getAllDimensions,
  getAllMetrics,
  getAllFolderTranslations,
  getAllDimensionTranslations,
  getAllMetricTranslations,
} from '../../../services/semanticService';
import type {
  SemanticPermission,
  PermissionTargetType,
  SemanticFolder,
  SemanticDimension,
  SemanticMetric,
} from '../../../types/semantic';

interface PermissionListProps {
  onAdd: () => void;
  onEdit: (permission: SemanticPermission) => void;
  refreshTrigger?: number;
}

// Mock roles
const roleNames: Record<number, string> = {
  1: 'Super Administrator',
  2: 'Administrator',
  3: 'HR Manager',
  4: 'HR Staff',
  5: 'Finance Manager',
  6: 'Accountant',
  7: 'Branch Manager',
  8: 'Analyst',
  9: 'Support',
  10: 'User',
};

// Mock users
const userNames: Record<number, string> = {
  1: 'John Smith',
  2: 'Sarah Johnson',
  3: 'Mike Wilson',
  4: 'Anna Davis',
  5: 'Akmal Karimov',
};

const PermissionList: React.FC<PermissionListProps> = ({
  onAdd,
  onEdit,
  refreshTrigger,
}) => {
  const { t, language } = useTranslation();
  const [permissions, setPermissions] = useState<SemanticPermission[]>([]);
  const [folders, setFolders] = useState<SemanticFolder[]>([]);
  const [dimensions, setDimensions] = useState<SemanticDimension[]>([]);
  const [metrics, setMetrics] = useState<SemanticMetric[]>([]);
  const [folderTranslations, setFolderTranslations] = useState<any[]>([]);
  const [dimensionTranslations, setDimensionTranslations] = useState<any[]>([]);
  const [metricTranslations, setMetricTranslations] = useState<any[]>([]);

  // Filters
  const [filterTargetType, setFilterTargetType] = useState<PermissionTargetType | 'all'>('all');
  const [filterAssignType, setFilterAssignType] = useState<'all' | 'role' | 'user'>('all');

  useEffect(() => {
    loadData();
  }, [refreshTrigger]);

  const loadData = () => {
    setPermissions(getAllPermissions());
    setFolders(getAllFolders());
    setDimensions(getAllDimensions());
    setMetrics(getAllMetrics());
    setFolderTranslations(getAllFolderTranslations());
    setDimensionTranslations(getAllDimensionTranslations());
    setMetricTranslations(getAllMetricTranslations());
  };

  const handleDelete = (permission: SemanticPermission) => {
    if (window.confirm(t('permissions.confirmDelete'))) {
      deletePermission(permission.id);
      loadData();
    }
  };

  // Helper functions
  const getFolderName = (folder: SemanticFolder): string => {
    const trans = folderTranslations.find(t => t.folder_id === folder.id && t.lang === language);
    return trans?.name || folder.name;
  };

  const getDimensionName = (dim: SemanticDimension): string => {
    const trans = dimensionTranslations.find(t => t.dimension_id === dim.id && t.lang === language);
    return trans?.name || dim.name;
  };

  const getMetricName = (metric: SemanticMetric): string => {
    const trans = metricTranslations.find(t => t.metric_id === metric.id && t.lang === language);
    return trans?.name || metric.name;
  };

  const getTargetDisplay = (permission: SemanticPermission) => {
    switch (permission.target_type) {
      case 'folder':
        const folder = folders.find(f => f.id === permission.target_id);
        return {
          icon: <FolderTree size={16} className="text-yellow-600" />,
          name: folder ? getFolderName(folder) : 'Unknown',
          type: t('permissions.folder'),
          color: 'yellow',
        };
      case 'dimension':
        const dim = dimensions.find(d => d.id === permission.target_id);
        return {
          icon: <Layers size={16} className="text-blue-600" />,
          name: dim ? getDimensionName(dim) : 'Unknown',
          type: t('permissions.dimension'),
          color: 'blue',
        };
      case 'metric':
        const metric = metrics.find(m => m.id === permission.target_id);
        return {
          icon: <Hash size={16} className="text-green-600" />,
          name: metric ? getMetricName(metric) : 'Unknown',
          type: t('permissions.metric'),
          color: 'green',
        };
      default:
        return { icon: null, name: 'Unknown', type: '', color: 'gray' };
    }
  };

  const getAssigneeDisplay = (permission: SemanticPermission) => {
  if (permission.role_id) {
    return {
      icon: <Users size={16} className="text-indigo-600" />,
      name: roleNames[permission.role_id] || `Role ${permission.role_id}`,
      type: t('permissions.role'),
    };
  } else if (permission.user_id) {
    return {
      icon: <User size={16} className="text-purple-600" />,
      name: userNames[permission.user_id] || `User ${permission.user_id}`,
      type: t('permissions.user'),
    };
  }
  return { icon: null, name: 'Unknown', type: '' };
};

  // getRoleColor funksiyasini yangilang (90-qator atrofida):
    const getRoleColor = (roleId: number | null) => {
    const colors: Record<string, string> = {
        1: 'bg-red-100 text-red-700',      // super_admin
        2: 'bg-orange-100 text-orange-700', // admin
        3: 'bg-blue-100 text-blue-700',     // hr_manager
        4: 'bg-cyan-100 text-cyan-700',     // hr_staff
        5: 'bg-green-100 text-green-700',   // finance_manager
        6: 'bg-teal-100 text-teal-700',     // accountant
        7: 'bg-purple-100 text-purple-700', // branch_manager
        8: 'bg-indigo-100 text-indigo-700', // analyst
        9: 'bg-pink-100 text-pink-700',     // support
        10: 'bg-gray-100 text-gray-700',    // user
    };
    return colors[roleId || 0] || 'bg-gray-100 text-gray-700';
    };

  // Filter permissions
  const filteredPermissions = permissions.filter(p => {
    if (filterTargetType !== 'all' && p.target_type !== filterTargetType) return false;
    if (filterAssignType === 'role' && !p.role_id) return false;
    if (filterAssignType === 'user' && !p.user_id) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h3 className="font-medium text-gray-900">{t('permissions.title')}</h3>
          
          {/* Filters */}
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-gray-400" />
            <select
              value={filterTargetType}
              onChange={e => setFilterTargetType(e.target.value as PermissionTargetType | 'all')}
              className="text-sm border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">{t('permissions.allTargets')}</option>
              <option value="folder">{t('permissions.folders')}</option>
              <option value="dimension">{t('permissions.dimensions')}</option>
              <option value="metric">{t('permissions.metrics')}</option>
            </select>
            <select
              value={filterAssignType}
              onChange={e => setFilterAssignType(e.target.value as 'all' | 'role' | 'user')}
              className="text-sm border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">{t('permissions.allAssignees')}</option>
              <option value="role">{t('permissions.roles')}</option>
              <option value="user">{t('permissions.users')}</option>
            </select>
          </div>
        </div>

        <button
          onClick={onAdd}
          className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
        >
          <Plus size={16} />
          <span>{t('permissions.addPermission')}</span>
        </button>
      </div>

      {/* List */}
      {filteredPermissions.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Shield size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">{t('permissions.noPermissions')}</p>
          <button
            onClick={onAdd}
            className="mt-2 text-sm text-indigo-600 hover:text-indigo-700"
          >
            {t('permissions.addFirst')}
          </button>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('permissions.target')}</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('permissions.assignee')}</th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-gray-900">{t('permissions.permissions')}</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('permissions.rowFilter')}</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredPermissions.map(permission => {
                const target = getTargetDisplay(permission);
                const assignee = getAssigneeDisplay(permission);

                return (
                  <tr key={permission.id} className="border-b border-gray-100 hover:bg-gray-50">
                    {/* Target */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {target.icon}
                        <div>
                          <p className="font-medium text-gray-900">{target.name}</p>
                          <p className="text-xs text-gray-500">{target.type}</p>
                        </div>
                      </div>
                    </td>

                    {/* Assignee */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {assignee.icon}
                        <div>
                          {permission.role_id ? (
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getRoleColor(permission.role_id)}`}>
                              {assignee.name}
                            </span>
                          ) : (
                            <p className="font-medium text-gray-900">{assignee.name}</p>
                          )}
                          <p className="text-xs text-gray-500">{assignee.type}</p>
                        </div>
                      </div>
                    </td>

                    {/* Permissions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${permission.can_view ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-400'}`}>
                          V
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${permission.can_filter ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                          F
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${permission.can_group ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-400'}`}>
                          G
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${permission.can_export ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-400'}`}>
                          E
                        </span>
                      </div>
                    </td>

                    {/* Row Filter */}
                    <td className="px-4 py-3">
                      {permission.row_filter ? (
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">
                          {permission.row_filter}
                        </code>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onEdit(permission)}
                          className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(permission)}
                          className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-gray-500">
        <span className="font-medium">{t('permissions.legend')}:</span>
        <span><strong>V</strong> = {t('permissions.view')}</span>
        <span><strong>F</strong> = {t('permissions.filter')}</span>
        <span><strong>G</strong> = {t('permissions.group')}</span>
        <span><strong>E</strong> = {t('permissions.export')}</span>
      </div>
    </div>
  );
};

export default PermissionList;