import React, { useState, useEffect } from 'react';
import { X, ChevronDown, Check, AlertCircle } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useTranslation } from '../../../hooks/useTranslation';
import { 
  addFolder, 
  updateFolder, 
  getAllFolders,
  getFolderTranslations,
  getAllFolderTranslations,
} from '../../../services/semanticService';
import { getAllDataSources } from '../../../services/dataSourceService';
import { 
  FOLDER_COLORS, 
  FOLDER_ICONS,
  type SemanticFolder,
  type SemanticFolderFormData,
  type SemanticFolderTranslation,
} from '../../../types/semantic';
import type { DataSource } from '../../../types/dataSource';

interface FolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editData: SemanticFolder | null;
  parentId: number | null;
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

const initialTranslations: TranslationInput[] = [
  { lang: 'en', name: '', description: '' },
  { lang: 'ru', name: '', description: '' },
  { lang: 'uz', name: '', description: '' },
];

const initialFormData: Omit<SemanticFolderFormData, 'translations'> = {
  parent_id: null,
  data_source_id: null,
  code: '',
  name: '',
  description: '',
  icon: 'folder',
  color: 'blue',
  order_index: 0,
  inherit_permissions: true,
  allowed_roles: [],
  allowed_users: [],
  default_allow_filter: true,
  default_allow_group: true,
  default_allow_order: true,
  default_allow_select: true,
  is_active: true,
};

type TabType = 'general' | 'permissions';

const FolderModal: React.FC<FolderModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editData,
  parentId,
}) => {
  const { t, language } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('general');
  const [formData, setFormData] = useState(initialFormData);
  const [translations, setTranslations] = useState<TranslationInput[]>(initialTranslations);
  const [folders, setFolders] = useState<SemanticFolder[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  
  const isEditMode = !!editData;

  useEffect(() => {
    if (isOpen) {
      setFolders(getAllFolders());
      setDataSources(getAllDataSources());
      
      if (editData) {
        const existingTranslations = getFolderTranslations(editData.id);
        
        setFormData({
          parent_id: editData.parent_id,
          data_source_id: editData.data_source_id,
          code: editData.code,
          name: editData.name,
          description: editData.description,
          icon: editData.icon,
          color: editData.color,
          order_index: editData.order_index,
          inherit_permissions: editData.inherit_permissions,
          allowed_roles: editData.allowed_roles,
          allowed_users: editData.allowed_users,
          default_allow_filter: editData.default_allow_filter,
          default_allow_group: editData.default_allow_group,
          default_allow_order: editData.default_allow_order,
          default_allow_select: editData.default_allow_select,
          is_active: editData.is_active,
        });
        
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
        const newFormData = { 
          ...initialFormData, 
          parent_id: parentId,
        };
        
        if (parentId) {
          const parent = getAllFolders().find(f => f.id === parentId);
          if (parent) {
            newFormData.data_source_id = parent.data_source_id;
          }
        }
        
        setFormData(newFormData);
        setTranslations(initialTranslations.map(t => ({ ...t, name: '', description: '' })));
      }
      
      setActiveTab('general');
      setValidationErrors([]);
    }
  }, [isOpen, editData, parentId]);

  const handleChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTranslationChange = (lang: 'en' | 'ru' | 'uz', field: 'name' | 'description', value: string) => {
    setTranslations(prev =>
      prev.map(t => (t.lang === lang ? { ...t, [field]: value } : t))
    );
    
    // Auto-fill code from English name
    if (lang === 'en' && field === 'name' && !formData.code) {
      const code = value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      setFormData(prev => ({ ...prev, code }));
    }
  };

  const validateForm = (): boolean => {
    const errors: string[] = [];
    
    // Code required
    if (!formData.code.trim()) {
      errors.push(t('semantic.validation.codeRequired'));
    }
    
    // All language names required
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

    // Use English name as primary name
    const enTranslation = translations.find(t => t.lang === 'en');
    
    const dataToSave: SemanticFolderFormData = {
      ...formData,
      name: enTranslation?.name || '',
      description: enTranslation?.description || '',
      translations: translations,
    };

    if (isEditMode && editData) {
      updateFolder(editData.id, dataToSave);
    } else {
      addFolder(dataToSave);
    }
    onSave();
  };

  const getIconComponent = (iconName: string) => {
    const formatted = iconName.split('-').map((part: string, i: number) => 
      i === 0 ? part : part.charAt(0).toUpperCase() + part.slice(1)
    ).join('');
    return (LucideIcons as any)[formatted] || LucideIcons.Folder;
  };

  const getParentPath = (folderId: number | null): string => {
    if (!folderId) return t('semantic.rootLevel');
    const folder = folders.find(f => f.id === folderId);
    if (!folder) return '';
    
    const allTranslations = getAllFolderTranslations();
    const path: string[] = [];
    let current: SemanticFolder | undefined = folder;
    
    while (current) {
      const trans = allTranslations.find(t => t.folder_id === current!.id && t.lang === language);
      path.unshift(trans?.name || current.name);
      current = current.parent_id ? folders.find(f => f.id === current!.parent_id) : undefined;
    }
    
    return path.join(' → ');
  };

  if (!isOpen) return null;

  const CurrentIcon = getIconComponent(formData.icon);
  const colorConfig = FOLDER_COLORS[formData.color];

  const tabs: { id: TabType; label: string }[] = [
    { id: 'general', label: t('semantic.general') },
    { id: 'permissions', label: t('semantic.permissions') },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-3xl mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${colorConfig.bg}`}>
              <CurrentIcon size={20} className={colorConfig.text} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {isEditMode ? t('semantic.editFolder') : t('semantic.addFolder')}
              </h2>
              {parentId && (
                <p className="text-sm text-gray-500">
                  {t('semantic.parentFolder')}: {getParentPath(parentId)}
                </p>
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
              {/* Translations - 3 languages */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  {t('semantic.translations')}
                  <span className="text-xs font-normal text-red-500">*</span>
                </h3>
                
                <div className="grid grid-cols-1 gap-4">
                  {languages.map(lang => {
                    const trans = translations.find(t => t.lang === lang.code);
                    return (
                      <div 
                        key={lang.code} 
                        className="p-4 border border-gray-200 rounded-lg bg-gray-50/50"
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-lg">{lang.flag}</span>
                          <span className="text-sm font-medium text-gray-700">{lang.label}</span>
                          <span className="text-xs text-red-500">*</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                              {t('semantic.name')}
                            </label>
                            <input
                              type="text"
                              value={trans?.name || ''}
                              onChange={e => handleTranslationChange(lang.code, 'name', e.target.value)}
                              placeholder={lang.code === 'en' ? 'Employees' : lang.code === 'ru' ? 'Сотрудники' : 'Xodimlar'}
                              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                                validationErrors.some(e => e.includes(lang.flag)) 
                                  ? 'border-red-300 bg-red-50' 
                                  : 'border-gray-200'
                              }`}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                              {t('semantic.description')}
                            </label>
                            <input
                              type="text"
                              value={trans?.description || ''}
                              onChange={e => handleTranslationChange(lang.code, 'description', e.target.value)}
                              placeholder={t('semantic.descriptionPlaceholder')}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Code & Parent */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('semantic.code')} *
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={e => handleChange('code', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))}
                    placeholder="hr_employees"
                    className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm ${
                      validationErrors.some(e => e.includes('Code')) ? 'border-red-300 bg-red-50' : 'border-gray-200'
                    }`}
                  />
                  <p className="text-xs text-gray-500 mt-1">{t('semantic.codeHint')}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('semantic.parentFolder')}
                  </label>
                  <select
                    value={formData.parent_id || ''}
                    onChange={e => handleChange('parent_id', e.target.value ? parseInt(e.target.value) : null)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">{t('semantic.rootLevel')}</option>
                    {folders
                      .filter(f => f.id !== editData?.id)
                      .map(f => (
                        <option key={f.id} value={f.id}>
                          {getParentPath(f.id)}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Data Source */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('semantic.dataSource')}
                </label>
                <select
                  value={formData.data_source_id || ''}
                  onChange={e => handleChange('data_source_id', e.target.value ? parseInt(e.target.value) : null)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">{t('semantic.crossDatabase')}</option>
                  {dataSources.map(ds => (
                    <option key={ds.id} value={ds.id}>{ds.name}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">{t('semantic.dataSourceHint')}</p>
              </div>

              {/* Icon & Color */}
              <div className="grid grid-cols-2 gap-4">
                {/* Icon Picker */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('semantic.icon')}
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowIconPicker(!showIconPicker)}
                      className="w-full flex items-center justify-between px-4 py-2.5 border border-gray-200 rounded-lg hover:border-gray-300"
                    >
                      <div className="flex items-center gap-2">
                        <CurrentIcon size={18} className="text-gray-600" />
                        <span className="text-gray-700">{formData.icon}</span>
                      </div>
                      <ChevronDown size={16} className="text-gray-400" />
                    </button>
                    
                    {showIconPicker && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setShowIconPicker(false)} />
                        <div className="absolute z-20 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-2 max-h-60 overflow-y-auto">
                          <div className="grid grid-cols-8 gap-1">
                            {FOLDER_ICONS.map(iconName => {
                              const Icon = getIconComponent(iconName);
                              return (
                                <button
                                  key={iconName}
                                  type="button"
                                  onClick={() => {
                                    handleChange('icon', iconName);
                                    setShowIconPicker(false);
                                  }}
                                  className={`p-2 rounded hover:bg-gray-100 ${
                                    formData.icon === iconName ? 'bg-indigo-100 text-indigo-600' : 'text-gray-600'
                                  }`}
                                  title={iconName}
                                >
                                  <Icon size={16} />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Color Picker */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('semantic.color')}
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowColorPicker(!showColorPicker)}
                      className="w-full flex items-center justify-between px-4 py-2.5 border border-gray-200 rounded-lg hover:border-gray-300"
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-5 h-5 rounded ${colorConfig.bg} ${colorConfig.border} border`} />
                        <span className="text-gray-700 capitalize">{formData.color}</span>
                      </div>
                      <ChevronDown size={16} className="text-gray-400" />
                    </button>
                    
                    {showColorPicker && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setShowColorPicker(false)} />
                        <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg p-2">
                          <div className="grid grid-cols-3 gap-1">
                            {(Object.keys(FOLDER_COLORS) as Array<keyof typeof FOLDER_COLORS>).map(color => {
                              const config = FOLDER_COLORS[color];
                              return (
                                <button
                                  key={color}
                                  type="button"
                                  onClick={() => {
                                    handleChange('color', color);
                                    setShowColorPicker(false);
                                  }}
                                  className={`flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-50 ${
                                    formData.color === color ? 'bg-gray-100' : ''
                                  }`}
                                >
                                  <div className={`w-4 h-4 rounded ${config.bg} ${config.border} border`} />
                                  <span className="text-sm capitalize">{color}</span>
                                  {formData.color === color && (
                                    <Check size={14} className="ml-auto text-indigo-600" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Order Index & Active */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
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

          {/* Permissions Tab */}
          {activeTab === 'permissions' && (
            <div className="space-y-5">
              {/* Inherit Permissions */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{t('semantic.inheritPermissions')}</p>
                  <p className="text-sm text-gray-500">{t('semantic.inheritPermissionsHint')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange('inherit_permissions', !formData.inherit_permissions)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    formData.inherit_permissions ? 'bg-indigo-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                      formData.inherit_permissions ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Default Behaviors */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">{t('semantic.defaultBehaviors')}</h4>
                <div className="space-y-3">
                  {[
                    { key: 'default_allow_select', label: t('semantic.allowSelect') },
                    { key: 'default_allow_filter', label: t('semantic.allowFilter') },
                    { key: 'default_allow_group', label: t('semantic.allowGroup') },
                    { key: 'default_allow_order', label: t('semantic.allowOrder') },
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between py-2">
                      <span className="text-sm text-gray-700">{item.label}</span>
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

              {/* Role Permissions Note */}
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700">
                  {t('semantic.rolePermissionsNote')}
                </p>
              </div>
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

export default FolderModal;