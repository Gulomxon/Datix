import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Shield, User, Users, FolderTree, Layers, Hash, Search } from 'lucide-react';
import { useTranslation } from '../../../hooks/useTranslation';
import {
  addPermission,
  updatePermission,
  getAllFolders,
  getAllDimensions,
  getAllMetrics,
  getAllFolderTranslations,
  getAllDimensionTranslations,
  getAllMetricTranslations,
} from '../../../services/semanticService';
import type {
  SemanticPermission,
  SemanticPermissionFormData,
  PermissionTargetType,
  SemanticFolder,
  SemanticDimension,
  SemanticMetric,
} from '../../../types/semantic';

interface PermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editData: SemanticPermission | null;
  preselectedTarget?: {
    type: PermissionTargetType;
    id: number;
  } | null;
}

// Mock roles - keyinchalik API dan olinadi
const availableRoles = [
  { id: 1, code: 'super_admin', name: 'Super Administrator', color: 'red' },
  { id: 2, code: 'admin', name: 'Administrator', color: 'orange' },
  { id: 3, code: 'hr_manager', name: 'HR Manager', color: 'blue' },
  { id: 4, code: 'hr_staff', name: 'HR Staff', color: 'cyan' },
  { id: 5, code: 'finance_manager', name: 'Finance Manager', color: 'green' },
  { id: 6, code: 'accountant', name: 'Accountant', color: 'teal' },
  { id: 7, code: 'branch_manager', name: 'Branch Manager', color: 'purple' },
  { id: 8, code: 'analyst', name: 'Analyst', color: 'indigo' },
  { id: 9, code: 'support', name: 'Support', color: 'pink' },
  { id: 10, code: 'user', name: 'User', color: 'gray' },
];

// Mock users - keyinchalik API dan olinadi
const availableUsers = [
  { id: 1, name: 'John Smith', email: 'john@company.com', role: 'hr_manager' },
  { id: 2, name: 'Sarah Johnson', email: 'sarah@company.com', role: 'finance_manager' },
  { id: 3, name: 'Mike Wilson', email: 'mike@company.com', role: 'branch_manager', branch_id: 1 },
  { id: 4, name: 'Anna Davis', email: 'anna@company.com', role: 'analyst' },
  { id: 5, name: 'Akmal Karimov', email: 'akmal@company.com', role: 'branch_manager', branch_id: 2 },
];

const initialFormData: SemanticPermissionFormData = {
  target_type: 'folder',
  target_id: 0,
  role_id: null,
  user_id: null,
  can_view: true,
  can_filter: true,
  can_group: false,
  can_export: false,
  row_filter: null,
};

const PermissionModal: React.FC<PermissionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editData,
  preselectedTarget,
}) => {

   interface TargetOption {
    id: number;
    name: string;
    code: string;
    folder?: string;
    icon: React.ReactNode;
    }
  const { t, language } = useTranslation();
  const [formData, setFormData] = useState<SemanticPermissionFormData>(initialFormData);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [assignType, setAssignType] = useState<'role' | 'user'>('role');

  // Data
  const [folders, setFolders] = useState<SemanticFolder[]>([]);
  const [dimensions, setDimensions] = useState<SemanticDimension[]>([]);
  const [metrics, setMetrics] = useState<SemanticMetric[]>([]);
  const [folderTranslations, setFolderTranslations] = useState<any[]>([]);
  const [dimensionTranslations, setDimensionTranslations] = useState<any[]>([]);
  const [metricTranslations, setMetricTranslations] = useState<any[]>([]);

  // Search
  const [targetSearch, setTargetSearch] = useState('');
  const [showTargetDropdown, setShowTargetDropdown] = useState(false);
  const [assigneeSearch, setAssigneeSearch] = useState('');
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);

  const isEditMode = !!editData;

  useEffect(() => {
    if (isOpen) {
      // Load data
      setFolders(getAllFolders());
      setDimensions(getAllDimensions());
      setMetrics(getAllMetrics());
      setFolderTranslations(getAllFolderTranslations());
      setDimensionTranslations(getAllDimensionTranslations());
      setMetricTranslations(getAllMetricTranslations());

      if (editData) {
        setFormData({
          target_type: editData.target_type,
          target_id: editData.target_id,
          role_id: editData.role_id,
          user_id: editData.user_id,
          can_view: editData.can_view,
          can_filter: editData.can_filter,
          can_group: editData.can_group,
          can_export: editData.can_export,
          row_filter: editData.row_filter,
        });
        setAssignType(editData.user_id ? 'user' : 'role');
      } else if (preselectedTarget) {
        setFormData({
          ...initialFormData,
          target_type: preselectedTarget.type,
          target_id: preselectedTarget.id,
        });
      } else {
        setFormData(initialFormData);
      }

      setValidationErrors([]);
      setTargetSearch('');
      setAssigneeSearch('');
    }
  }, [isOpen, editData, preselectedTarget]);

  const handleChange = (field: keyof SemanticPermissionFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTargetTypeChange = (type: PermissionTargetType) => {
    setFormData(prev => ({ ...prev, target_type: type, target_id: 0 }));
    setTargetSearch('');
  };

  const handleAssignTypeChange = (type: 'role' | 'user') => {
    setAssignType(type);
    setFormData(prev => ({
      ...prev,
      role_id: null,
      user_id: null,
    }));
    setAssigneeSearch('');
  };

  // Get translated name helpers
  const getFolderName = (folder: SemanticFolder): string => {
    const trans = folderTranslations.find(t => t.folder_id === folder.id && t.lang === language);
    return trans?.name || folder.name;
  };

  const getFolderPath = (folderId: number): string => {
    const path: string[] = [];
    let current = folders.find(f => f.id === folderId);
    while (current) {
      path.unshift(getFolderName(current));
      current = current.parent_id ? folders.find(f => f.id === current!.parent_id) : undefined;
    }
    return path.join(' → ');
  };

  const getDimensionName = (dim: SemanticDimension): string => {
    const trans = dimensionTranslations.find(t => t.dimension_id === dim.id && t.lang === language);
    return trans?.name || dim.name;
  };

  const getMetricName = (metric: SemanticMetric): string => {
    const trans = metricTranslations.find(t => t.metric_id === metric.id && t.lang === language);
    return trans?.name || metric.name;
  };

  // Get target options based on type
  const getTargetOptions = (): TargetOption[] => {
    const search = targetSearch.toLowerCase();
    
    switch (formData.target_type) {
        case 'folder':
        return folders
            .filter(f => f.is_active)
            .filter(f => getFolderName(f).toLowerCase().includes(search) || f.code.toLowerCase().includes(search))
            .map(f => ({
            id: f.id,
            name: getFolderPath(f.id),
            code: f.code,
            icon: <FolderTree size={16} className="text-yellow-600" />,
            }));
        
        case 'dimension':
        return dimensions
            .filter(d => d.is_active)
            .filter(d => getDimensionName(d).toLowerCase().includes(search) || d.code.toLowerCase().includes(search))
            .map(d => {
            const folder = folders.find(f => f.id === d.folder_id);
            return {
                id: d.id,
                name: getDimensionName(d),
                code: d.code,
                folder: folder ? getFolderName(folder) : undefined,
                icon: <Layers size={16} className="text-blue-600" />,
            };
            });
        
        case 'metric':
        return metrics
            .filter(m => m.is_active)
            .filter(m => getMetricName(m).toLowerCase().includes(search) || m.code.toLowerCase().includes(search))
            .map(m => {
            const folder = folders.find(f => f.id === m.folder_id);
            return {
                id: m.id,
                name: getMetricName(m),
                code: m.code,
                folder: folder ? getFolderName(folder) : undefined,
                icon: <Hash size={16} className="text-green-600" />,
            };
            });
        
        default:
        return [];
    }
    };

  // Get selected target display
  const getSelectedTargetDisplay = () => {
    if (!formData.target_id) return null;

    switch (formData.target_type) {
      case 'folder':
        const folder = folders.find(f => f.id === formData.target_id);
        return folder ? getFolderPath(folder.id) : null;
      
      case 'dimension':
        const dim = dimensions.find(d => d.id === formData.target_id);
        return dim ? getDimensionName(dim) : null;
      
      case 'metric':
        const metric = metrics.find(m => m.id === formData.target_id);
        return metric ? getMetricName(metric) : null;
      
      default:
        return null;
    }
  };

  // Get assignee options
  const getAssigneeOptions = () => {
    const search = assigneeSearch.toLowerCase();

    if (assignType === 'role') {
      return availableRoles.filter(r =>
        r.name.toLowerCase().includes(search) || r.code.toLowerCase().includes(search)
     );
    } else {
      return availableUsers.filter(u => 
        u.name.toLowerCase().includes(search) || u.email.toLowerCase().includes(search)
      );
    }
  };

  // Get selected assignee display
  const getSelectedAssigneeDisplay = () => {
    if (assignType === 'role' && formData.role_id) {
      const role = availableRoles.find(r => r.id === formData.role_id);
      return role ? role.name : null;
    } else if (assignType === 'user' && formData.user_id) {
      const user = availableUsers.find(u => u.id === formData.user_id);
      return user ? `${user.name} (${user.email})` : null;
    }
    return null;
  };

  const getRoleColor = (roleId: number | null) => {
    const colors: Record<string, string> = {
        red: 'bg-red-100 text-red-700',
        orange: 'bg-orange-100 text-orange-700',
        blue: 'bg-blue-100 text-blue-700',
        cyan: 'bg-cyan-100 text-cyan-700',
        green: 'bg-green-100 text-green-700',
        teal: 'bg-teal-100 text-teal-700',
        purple: 'bg-purple-100 text-purple-700',
        indigo: 'bg-indigo-100 text-indigo-700',
        pink: 'bg-pink-100 text-pink-700',
        gray: 'bg-gray-100 text-gray-700',
    };
    const role = availableRoles.find(r => r.id === roleId);
    return colors[role?.color || 'gray'];
    };

  const getRoleColorByCode = (roleCode: string) => {
    const colors: Record<string, string> = {
        super_admin: 'bg-red-100 text-red-700',
        admin: 'bg-orange-100 text-orange-700',
        hr_manager: 'bg-blue-100 text-blue-700',
        hr_staff: 'bg-cyan-100 text-cyan-700',
        finance_manager: 'bg-green-100 text-green-700',
        accountant: 'bg-teal-100 text-teal-700',
        branch_manager: 'bg-purple-100 text-purple-700',
        analyst: 'bg-indigo-100 text-indigo-700',
        support: 'bg-pink-100 text-pink-700',
        user: 'bg-gray-100 text-gray-700',
    };
    return colors[roleCode] || 'bg-gray-100 text-gray-700';
    };

  const validateForm = (): boolean => {
    const errors: string[] = [];

    if (!formData.target_id) {
      errors.push(t('permissions.validation.targetRequired'));
    }

    if (assignType === 'role' && !formData.role_id) {
      errors.push(t('permissions.validation.roleRequired'));
    }

    if (assignType === 'user' && !formData.user_id) {
      errors.push(t('permissions.validation.userRequired'));
    }

    if (!formData.can_view && !formData.can_filter && !formData.can_group && !formData.can_export) {
      errors.push(t('permissions.validation.atLeastOnePermission'));
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const dataToSave: SemanticPermissionFormData = {
      ...formData,
      role_id: assignType === 'role' ? formData.role_id : null,
      user_id: assignType === 'user' ? formData.user_id : null,
    };

    if (isEditMode && editData) {
      updatePermission(editData.id, dataToSave);
    } else {
      addPermission(dataToSave);
    }
    onSave();
  };

  if (!isOpen) return null;

  const targetOptions = getTargetOptions();
  const assigneeOptions = getAssigneeOptions();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100">
              <Shield size={20} className="text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {isEditMode ? t('permissions.editPermission') : t('permissions.addPermission')}
              </h2>
              <p className="text-sm text-gray-500">{t('permissions.subtitle')}</p>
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
          {/* Target Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('permissions.targetType')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { type: 'folder' as PermissionTargetType, icon: <FolderTree size={18} />, label: t('permissions.folder'), color: 'yellow' },
                { type: 'dimension' as PermissionTargetType, icon: <Layers size={18} />, label: t('permissions.dimension'), color: 'blue' },
                { type: 'metric' as PermissionTargetType, icon: <Hash size={18} />, label: t('permissions.metric'), color: 'green' },
              ].map(item => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => handleTargetTypeChange(item.type)}
                  className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-colors ${
                    formData.target_type === item.type
                      ? `border-${item.color}-500 bg-${item.color}-50 text-${item.color}-700`
                      : 'border-gray-200 hover:border-gray-300 text-gray-600'
                  }`}
                >
                  {item.icon}
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Target Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('permissions.target')} *
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowTargetDropdown(!showTargetDropdown)}
                className="w-full flex items-center justify-between px-4 py-2.5 border border-gray-200 rounded-lg hover:border-gray-300 text-left"
              >
                <span className={getSelectedTargetDisplay() ? 'text-gray-900' : 'text-gray-400'}>
                  {getSelectedTargetDisplay() || t('permissions.selectTarget')}
                </span>
                <Search size={16} className="text-gray-400" />
              </button>

              {showTargetDropdown && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowTargetDropdown(false)} />
                  <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
                    <div className="p-2 border-b border-gray-100">
                      <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          value={targetSearch}
                          onChange={e => setTargetSearch(e.target.value)}
                          placeholder={t('common.search')}
                          className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          autoFocus
                        />
                      </div>
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      {targetOptions.length === 0 ? (
                        <p className="p-3 text-sm text-gray-500 text-center">{t('common.noResults')}</p>
                      ) : (
                        targetOptions.map(option => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => {
                              handleChange('target_id', option.id);
                              setShowTargetDropdown(false);
                              setTargetSearch('');
                            }}
                            className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-3 ${
                              formData.target_id === option.id ? 'bg-indigo-50' : ''
                            }`}
                          >
                            {option.icon}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 truncate">{option.name}</p>
                              {option.folder && (
                                <p className="text-xs text-gray-500 truncate">{option.folder}</p>
                             )}
                            </div>
                            <span className="text-xs text-gray-400 font-mono">{option.code}</span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Assign To Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('permissions.assignTo')}
            </label>
            
            {/* Role/User Toggle */}
            <div className="flex gap-2 mb-3">
              <button
                type="button"
                onClick={() => handleAssignTypeChange('role')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border-2 transition-colors ${
                  assignType === 'role'
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-600'
                }`}
              >
                <Users size={18} />
                <span className="font-medium">{t('permissions.role')}</span>
              </button>
              <button
                type="button"
                onClick={() => handleAssignTypeChange('user')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border-2 transition-colors ${
                  assignType === 'user'
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-600'
                }`}
              >
                <User size={18} />
                <span className="font-medium">{t('permissions.user')}</span>
              </button>
            </div>

            {/* Assignee Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowAssigneeDropdown(!showAssigneeDropdown)}
                className="w-full flex items-center justify-between px-4 py-2.5 border border-gray-200 rounded-lg hover:border-gray-300 text-left"
              >
                <span className={getSelectedAssigneeDisplay() ? 'text-gray-900' : 'text-gray-400'}>
                  {getSelectedAssigneeDisplay() || (assignType === 'role' ? t('permissions.selectRole') : t('permissions.selectUser'))}
                </span>
                <Search size={16} className="text-gray-400" />
              </button>

              {showAssigneeDropdown && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowAssigneeDropdown(false)} />
                  <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg">
                    <div className="p-2 border-b border-gray-100">
                      <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          value={assigneeSearch}
                          onChange={e => setAssigneeSearch(e.target.value)}
                          placeholder={t('common.search')}
                          className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          autoFocus
                        />
                      </div>
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      {assigneeOptions.length === 0 ? (
                        <p className="p-3 text-sm text-gray-500 text-center">{t('common.noResults')}</p>
                      ) : assignType === 'role' ? (
                        (assigneeOptions as typeof availableRoles).map(role => (
                          <button
                            key={role.id}
                            type="button"
                            onClick={() => {
                              handleChange('role_id', role.id);
                              setShowAssigneeDropdown(false);
                              setAssigneeSearch('');
                            }}
                            className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-3 ${
                              formData.role_id === role.id ? 'bg-indigo-50' : ''
                            }`}
                          >
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getRoleColor(role.id)}`}>
                              {role.id}
                            </span>
                            <span className="font-medium text-gray-900">{role.name}</span>
                          </button>
                        ))
                      ) : (
                        (assigneeOptions as typeof availableUsers).map(user => (
                          <button
                            key={user.id}
                            type="button"
                            onClick={() => {
                              handleChange('user_id', user.id);
                              setShowAssigneeDropdown(false);
                              setAssigneeSearch('');
                            }}
                            className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 ${
                              formData.user_id === user.id ? 'bg-indigo-50' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                                <span className="text-xs font-medium text-gray-600">
                                  {user.name.split(' ').map(n => n[0]).join('')}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{user.name}</p>
                                <p className="text-xs text-gray-500">{user.email}</p>
                              </div>
                              <span className={`ml-auto px-2 py-0.5 rounded text-xs font-medium ${getRoleColorByCode(user.role)}`}>
                                {user.role}
                              </span>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Permissions Checkboxes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              {t('permissions.permissions')}
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'can_view', label: t('permissions.canView'), hint: t('permissions.canViewHint'), color: 'blue' },
                { key: 'can_filter', label: t('permissions.canFilter'), hint: t('permissions.canFilterHint'), color: 'green' },
                { key: 'can_group', label: t('permissions.canGroup'), hint: t('permissions.canGroupHint'), color: 'purple' },
                { key: 'can_export', label: t('permissions.canExport'), hint: t('permissions.canExportHint'), color: 'orange' },
              ].map(item => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleChange(item.key as keyof SemanticPermissionFormData, !formData[item.key as keyof SemanticPermissionFormData])}
                  className={`p-4 rounded-lg border-2 text-left transition-colors ${
                    formData[item.key as keyof SemanticPermissionFormData]
                      ? `border-${item.color}-500 bg-${item.color}-50`
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`font-medium ${
                      formData[item.key as keyof SemanticPermissionFormData] ? `text-${item.color}-700` : 'text-gray-700'
                    }`}>
                      {item.label}
                    </span>
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      formData[item.key as keyof SemanticPermissionFormData]
                        ? `border-${item.color}-500 bg-${item.color}-500`
                        : 'border-gray-300'
                    }`}>
                      {formData[item.key as keyof SemanticPermissionFormData] && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">{item.hint}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Row Level Security */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('permissions.rowFilter')}
              <span className="text-xs font-normal text-gray-400 ml-2">({t('common.optional')})</span>
            </label>
            <input
              type="text"
              value={formData.row_filter || ''}
              onChange={e => handleChange('row_filter', e.target.value || null)}
              placeholder="branch_id = :user_branch_id"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
            />
            <div className="mt-2 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                <strong>{t('permissions.rowFilterInfo')}:</strong> {t('permissions.rowFilterDescription')}
              </p>
              <p className="text-xs text-blue-600 mt-1 font-mono">
                {t('permissions.rowFilterExample')}: branch_id = :user_branch_id, region_id = :user_region_id
              </p>
            </div>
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

export default PermissionModal;