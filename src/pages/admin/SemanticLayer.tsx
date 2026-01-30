import React, { useState, useEffect } from 'react';
import { Boxes, RefreshCw, Search, Plus, Layers, Hash, GitBranch, Shield } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import FolderTree from '../../components/admin/semantic/FolderTree';
import FolderModal from '../../components/admin/semantic/FolderModal';
import { getAllFolderTranslations, getAllDimensionTranslations } from '../../services/semanticService';
import {
  buildFolderTree,
  deleteFolder,
  resetSemanticData,
  getDimensionsByFolder,
  getMetricsByFolder,
} from '../../services/semanticService';
import type { SemanticFolderNode, SemanticFolder, SemanticDimension, SemanticMetric } from '../../types/semantic';
import DimensionModal from '../../components/admin/semantic/DimensionModal';
import MetricModal from '../../components/admin/semantic/MetricModal';
import PermissionModal from '../../components/admin/semantic/PermissionModal';
import PermissionList from '../../components/admin/semantic/PermissionList';
import type { SemanticPermission } from '../../types/semantic';

type TabType = 'dimensions' | 'metrics' | 'joins' | 'permissions';

const SemanticLayer: React.FC = () => {
  const { t, language } = useTranslation();  // ✅ Faqat bir marta, language ishlatamiz

  // Data
  const [folderTree, setFolderTree] = useState<SemanticFolderNode[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<SemanticFolderNode | null>(null);
  const [dimensions, setDimensions] = useState<SemanticDimension[]>([]);
  const [metrics, setMetrics] = useState<SemanticMetric[]>([]);

  const [folderTranslations, setFolderTranslations] = useState<any[]>([]);
  const [dimensionTranslations, setDimensionTranslations] = useState<any[]>([]);

  // Permission Modal State
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [editingPermission, setEditingPermission] = useState<SemanticPermission | null>(null);
  const [permissionRefresh, setPermissionRefresh] = useState(0);
  
  
  // UI State
  const [expandedFolderIds, setExpandedFolderIds] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('dimensions');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [editingFolder, setEditingFolder] = useState<SemanticFolder | null>(null);
  const [newFolderParentId, setNewFolderParentId] = useState<number | null>(null);

  const [showDimensionModal, setShowDimensionModal] = useState(false);
  const [editingDimension, setEditingDimension] = useState<SemanticDimension | null>(null);
  const [showMetricModal, setShowMetricModal] = useState(false);
  const [editingMetric, setEditingMetric] = useState<SemanticMetric | null>(null);

  // Load data
  useEffect(() => {
    loadData();
  }, []);

  // Load dimensions/metrics when folder selected
  useEffect(() => {
    if (selectedFolder) {
      setDimensions(getDimensionsByFolder(selectedFolder.id));
      setMetrics(getMetricsByFolder(selectedFolder.id));
    } else {
      setDimensions([]);
      setMetrics([]);
    }
  }, [selectedFolder]);

  const loadData = () => {
    const tree = buildFolderTree();
    setFolderTree(tree);
    setFolderTranslations(getAllFolderTranslations());
    setDimensionTranslations(getAllDimensionTranslations());
    
    const firstLevelIds = tree.map(f => f.id);
    setExpandedFolderIds(firstLevelIds);
  };

  const getFolderDisplayName = (folder: SemanticFolderNode): string => {
    const trans = folderTranslations.find(
      t => t.folder_id === folder.id && t.lang === language
    );
    return trans?.name || folder.name;
  };

  // Helper function - tilga qarab dimension nomi
  const getDimensionDisplayName = (dim: SemanticDimension): string => {
    const trans = dimensionTranslations.find(
      t => t.dimension_id === dim.id && t.lang === language
    );
    return trans?.name || dim.name;
  };

  const handleSelectFolder = (folder: SemanticFolderNode) => {
    setSelectedFolder(folder);
  };

  // Permission handlers
  const handleAddPermission = () => {
    setEditingPermission(null);
    setShowPermissionModal(true);
  };

  const handleEditPermission = (permission: SemanticPermission) => {
    setEditingPermission(permission);
    setShowPermissionModal(true);
  };

  const handlePermissionModalSave = () => {
    setShowPermissionModal(false);
    setEditingPermission(null);
    setPermissionRefresh(prev => prev + 1);
};

  const handleToggleExpand = (folderId: number) => {
    setExpandedFolderIds(prev =>
      prev.includes(folderId)
        ? prev.filter(id => id !== folderId)
        : [...prev, folderId]
    );
  };

  const handleAddFolder = (parentId: number | null) => {
    setEditingFolder(null);
    setNewFolderParentId(parentId);
    setShowFolderModal(true);
  };

  const handleEditFolder = (folder: SemanticFolderNode) => {
    setEditingFolder(folder);
    setNewFolderParentId(folder.parent_id);
    setShowFolderModal(true);
  };

  const handleDeleteFolder = (folder: SemanticFolderNode) => {
    if (window.confirm(t('semantic.confirmDeleteFolder'))) {
      deleteFolder(folder.id);
      loadData();
      if (selectedFolder?.id === folder.id) {
        setSelectedFolder(null);
      }
    }
  };

  const handleFolderModalSave = () => {
    setShowFolderModal(false);
    setEditingFolder(null);
    loadData();
  };

  // Dimension handlers
const handleAddDimension = () => {
  setEditingDimension(null);
  setShowDimensionModal(true);
};

const handleEditDimension = (dimension: SemanticDimension) => {
  setEditingDimension(dimension);
  setShowDimensionModal(true);
};

const handleDimensionModalSave = () => {
  setShowDimensionModal(false);
  setEditingDimension(null);
  if (selectedFolder) {
    setDimensions(getDimensionsByFolder(selectedFolder.id));
  }
};

// Metric handlers
const handleAddMetric = () => {
  setEditingMetric(null);
  setShowMetricModal(true);
};

const handleEditMetric = (metric: SemanticMetric) => {
  setEditingMetric(metric);
  setShowMetricModal(true);
};

const handleMetricModalSave = () => {
  setShowMetricModal(false);
  setEditingMetric(null);
  if (selectedFolder) {
    setMetrics(getMetricsByFolder(selectedFolder.id));
  }
};

  const handleReset = () => {
    if (window.confirm(t('common.confirmReset'))) {
      resetSemanticData();
      loadData();
      setSelectedFolder(null);
    }
  };

  const tabs: { id: TabType; label: string; icon: React.ReactNode; count: number }[] = [
    { id: 'dimensions', label: t('semantic.tabDimensions'), icon: <Layers size={16} />, count: dimensions.length },
    { id: 'metrics', label: t('semantic.tabMetrics'), icon: <Hash size={16} />, count: metrics.length },
    { id: 'joins', label: t('semantic.tabJoins'), icon: <GitBranch size={16} />, count: 0 },
    { id: 'permissions', label: t('semantic.tabPermissions'), icon: <Shield size={16} />, count: 0 },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Boxes size={20} className="text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t('semantic.title')}</h1>
              <p className="text-gray-500">{t('semantic.subtitle')}</p>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            <RefreshCw size={18} />
            <span>{t('common.reset')}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Folder Tree */}
        <div className="w-72 border-r border-gray-200 bg-gray-50 flex flex-col">
          {/* Search */}
          <div className="p-3 border-b border-gray-200">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={t('common.search')}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Tree */}
          <div className="flex-1 overflow-auto">
            <FolderTree
              folders={folderTree}
              selectedFolderId={selectedFolder?.id || null}
              onSelectFolder={handleSelectFolder}
              onAddFolder={handleAddFolder}
              onEditFolder={handleEditFolder}
              onDeleteFolder={handleDeleteFolder}
              expandedIds={expandedFolderIds}
              onToggleExpand={handleToggleExpand}
            />
          </div>
        </div>

        {/* Right Panel - Content */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {selectedFolder ? (
            <>
              {/* Folder Header */}
              
              {selectedFolder && (
                            <>
                              {/* Folder Header */}
                              <div className="p-4 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-sm text-gray-500">
                                      {selectedFolder.path.split('/').map((code, idx, arr) => {
                                        const folder = folderTree.find(f => f.code === code);
                                        // ... path ko'rsatish logic
                                      }).join(' → ')}
                                    </p>
                                    <h2 className="text-lg font-semibold text-gray-900">
                                      {getFolderDisplayName(selectedFolder)}
                                    </h2>
                                    {/* ... */}
                                  </div>
                                </div>
                              </div>
                            </>
                          )}

              {/* Tabs */}
              <div className="flex border-b border-gray-200 px-4">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === tab.id
                        ? 'border-indigo-600 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                    {tab.count > 0 && (
                      <span className={`text-xs px-1.5 py-0.5 rounded ${
                        activeTab === tab.id ? 'bg-indigo-100' : 'bg-gray-100'
                      }`}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-auto p-4">
                {/* Dimensions Tab */}
                {activeTab === 'dimensions' && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-gray-900">{t('semantic.dimensions')}</h3>
                      <button
                        onClick={handleAddDimension}
                        className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
                      >
                        <Plus size={16} />
                        <span>{t('semantic.addDimension')}</span>
                      </button>
                    </div>

                    {dimensions.length === 0 ? (
                      <div className="text-center py-12">
                        <Layers size={48} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-500">{t('semantic.noDimensions')}</p>
                      </div>
                    ) : (
                      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                        <table className="w-full">
                          <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('semantic.name')}</th>
                              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('semantic.code')}</th>
                              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">Type</th>
                              <th className="text-center px-4 py-3 text-sm font-semibold text-gray-900">F</th>
                              <th className="text-center px-4 py-3 text-sm font-semibold text-gray-900">G</th>
                              <th className="text-center px-4 py-3 text-sm font-semibold text-gray-900">O</th>
                              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('common.actions')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {dimensions.map(dim => (
                              <tr key={dim.id} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="px-4 py-3">
                                  <div>
                                    <p className="font-medium text-gray-900">{dim.name}</p>
                                    {dim.is_calculated && (
                                      <span className="text-xs text-orange-600">calculated</span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <code className="text-sm text-gray-600">{dim.code}</code>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="text-sm text-gray-600">{dim.data_type}</span>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <span className={dim.allow_filter ? 'text-green-600' : 'text-gray-300'}>
                                    {dim.allow_filter ? '✓' : '−'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <span className={dim.allow_group ? 'text-green-600' : 'text-gray-300'}>
                                    {dim.allow_group ? '✓' : '−'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <span className={dim.allow_order ? 'text-green-600' : 'text-gray-300'}>
                                    {dim.allow_order ? '✓' : '−'}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  <button 
                                    onClick={() => handleEditDimension(dim)}
                                    className="text-sm text-indigo-600 hover:text-indigo-700"
                                  >
                                    {t('common.edit')}
                                  </button>
                                </td>
                                <td className="px-4 py-3">
                                  <div>
                                    <p className="font-medium text-gray-900">{getDimensionDisplayName(dim)}</p>
                                    {dim.is_calculated && (
                                      <span className="text-xs text-orange-600">calculated</span>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* Metrics Tab */}
                {activeTab === 'metrics' && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-gray-900">{t('semantic.metrics')}</h3>
                      <button
                        onClick={() => {/* TODO: Open metric modal */}}
                        className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
                      >
                        <Plus size={16} />
                        <span>{t('semantic.addMetric')}</span>
                      </button>
                    </div>

                    {metrics.length === 0 ? (
                      <div className="text-center py-12">
                        <Hash size={48} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-gray-500">{t('semantic.noMetrics')}</p>
                      </div>
                    ) : (
                      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                        <table className="w-full">
                          <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('semantic.name')}</th>
                              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('semantic.code')}</th>
                              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">Aggregation</th>
                              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">Format</th>
                              <th className="text-left px-4 py-3 text-sm font-semibold text-gray-900">{t('common.actions')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {metrics.map(metric => (
                              <tr key={metric.id} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="px-4 py-3">
                                  <p className="font-medium text-gray-900">{metric.name}</p>
                                </td>
                                <td className="px-4 py-3">
                                  <code className="text-sm text-gray-600">{metric.code}</code>
                                </td>
                                <td className="px-4 py-3">
                                  <span className="text-sm bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                                    {metric.aggregation_type}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  <code className="text-sm text-gray-500">{metric.format_pattern}</code>
                                </td>
                                <td className="px-4 py-3">
                                  <button className="text-sm text-indigo-600 hover:text-indigo-700">
                                    {t('common.edit')}
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* Joins Tab */}
                {activeTab === 'joins' && (
                  <div className="text-center py-12">
                    <GitBranch size={48} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">Joins configuration coming soon...</p>
                  </div>
                )}

                {/* Permissions Tab */}
                {activeTab === 'permissions' && (
                  <PermissionList
                    onAdd={handleAddPermission}
                    onEdit={handleEditPermission}
                    refreshTrigger={permissionRefresh}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Boxes size={64} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">{t('semantic.title')}</h3>
                <p className="text-gray-500 max-w-md">
                  {t('semantic.subtitle')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <FolderModal
        isOpen={showFolderModal}
        onClose={() => {
          setShowFolderModal(false);
          setEditingFolder(null);
        }}
        onSave={handleFolderModalSave}
        editData={editingFolder}
        parentId={newFolderParentId}
      />
      <DimensionModal
  isOpen={showDimensionModal}
  onClose={() => {
    setShowDimensionModal(false);
    setEditingDimension(null);
  }}
  onSave={handleDimensionModalSave}
  editData={editingDimension}
  folderId={selectedFolder?.id || null}
/>

<MetricModal
  isOpen={showMetricModal}
  onClose={() => {
    setShowMetricModal(false);
    setEditingMetric(null);
  }}
  onSave={handleMetricModalSave}
  editData={editingMetric}
  folderId={selectedFolder?.id || null}
/>

<PermissionModal
  isOpen={showPermissionModal}
  onClose={() => {
    setShowPermissionModal(false);
    setEditingPermission(null);
  }}
  onSave={handlePermissionModalSave}
  editData={editingPermission}
  preselectedTarget={selectedFolder ? { type: 'folder', id: selectedFolder.id } : null}
/>
    </div>
  );
};

export default SemanticLayer;