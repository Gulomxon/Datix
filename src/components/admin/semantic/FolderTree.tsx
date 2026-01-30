import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Folder,
  Plus,
  Edit,
  Trash2,
  MoreVertical,
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useTranslation } from '../../../hooks/useTranslation';
import { FOLDER_COLORS } from '../../../types/semantic';
import { getAllFolderTranslations } from '../../../services/semanticService';
import type { SemanticFolderNode, SemanticFolderTranslation } from '../../../types/semantic';

interface FolderTreeProps {
  folders: SemanticFolderNode[];
  selectedFolderId: number | null;
  onSelectFolder: (folder: SemanticFolderNode) => void;
  onAddFolder: (parentId: number | null) => void;
  onEditFolder: (folder: SemanticFolderNode) => void;
  onDeleteFolder: (folder: SemanticFolderNode) => void;
  expandedIds: number[];
  onToggleExpand: (folderId: number) => void;
}

const FolderTreeItem: React.FC<{
  folder: SemanticFolderNode;
  selectedFolderId: number | null;
  onSelectFolder: (folder: SemanticFolderNode) => void;
  onAddFolder: (parentId: number | null) => void;
  onEditFolder: (folder: SemanticFolderNode) => void;
  onDeleteFolder: (folder: SemanticFolderNode) => void;
  expandedIds: number[];
  onToggleExpand: (folderId: number) => void;
  translations: SemanticFolderTranslation[];
  currentLanguage: string;
}> = ({
  folder,
  selectedFolderId,
  onSelectFolder,
  onAddFolder,
  onEditFolder,
  onDeleteFolder,
  expandedIds,
  onToggleExpand,
  translations,
  currentLanguage,
}) => {
  const { t } = useTranslation();
  const [showContextMenu, setShowContextMenu] = useState(false);
  
  const isExpanded = expandedIds.includes(folder.id);
  const isSelected = selectedFolderId === folder.id;
  const hasChildren = folder.children.length > 0;
  
  // Get translated name
  const translation = translations.find(
    tr => tr.folder_id === folder.id && tr.lang === currentLanguage
  );
  const displayName = translation?.name || folder.name;
  
  // Get icon component dynamically
  const IconComponent = (LucideIcons as any)[
    folder.icon.split('-').map((part: string, i: number) => 
      i === 0 ? part : part.charAt(0).toUpperCase() + part.slice(1)
    ).join('')
  ] || Folder;
  
  const colorConfig = FOLDER_COLORS[folder.color];
  
  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleExpand(folder.id);
  };
  
  const handleSelect = () => {
    onSelectFolder(folder);
    if (hasChildren && !isExpanded) {
      onToggleExpand(folder.id);
    }
  };
  
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowContextMenu(!showContextMenu);
  };

  return (
    <div className="select-none">
      {/* Folder Item */}
      <div
        className={`group flex items-center gap-1 px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${
          isSelected
            ? 'bg-indigo-100 text-indigo-900'
            : 'hover:bg-gray-100 text-gray-700'
        }`}
        style={{ paddingLeft: `${folder.level * 16 + 8}px` }}
        onClick={handleSelect}
        onContextMenu={handleContextMenu}
      >
        {/* Expand/Collapse */}
        <button
          onClick={handleToggle}
          className={`p-0.5 rounded hover:bg-gray-200 ${!hasChildren ? 'invisible' : ''}`}
        >
          {isExpanded ? (
            <ChevronDown size={14} className="text-gray-500" />
          ) : (
            <ChevronRight size={14} className="text-gray-500" />
          )}
        </button>
        
        {/* Icon */}
        <div className={`p-1 rounded ${colorConfig.bg}`}>
          <IconComponent size={14} className={colorConfig.text} />
        </div>
        
        {/* Name - translated */}
        <span className="flex-1 text-sm font-medium truncate">{displayName}</span>
        
        {/* Counts */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {folder.dimension_count > 0 && (
            <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded">
              {folder.dimension_count}
            </span>
          )}
          {folder.metric_count > 0 && (
            <span className="text-xs bg-green-100 text-green-600 px-1.5 py-0.5 rounded">
              {folder.metric_count}
            </span>
          )}
        </div>
        
        {/* Context Menu Button */}
        <div className="relative">
          <button
            onClick={handleContextMenu}
            className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-gray-200 transition-all"
          >
            <MoreVertical size={14} className="text-gray-500" />
          </button>
          
          {/* Context Menu Dropdown */}
          {showContextMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowContextMenu(false)}
              />
              <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddFolder(folder.id);
                    setShowContextMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Plus size={14} />
                  <span>{t('semantic.addSubfolder')}</span>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditFolder(folder);
                    setShowContextMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Edit size={14} />
                  <span>{t('common.edit')}</span>
                </button>
                <div className="border-t border-gray-100 my-1" />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteFolder(folder);
                    setShowContextMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                  <span>{t('common.delete')}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Children */}
      {isExpanded && hasChildren && (
        <div>
          {folder.children.map(child => (
            <FolderTreeItem
              key={child.id}
              folder={child}
              selectedFolderId={selectedFolderId}
              onSelectFolder={onSelectFolder}
              onAddFolder={onAddFolder}
              onEditFolder={onEditFolder}
              onDeleteFolder={onDeleteFolder}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              translations={translations}
              currentLanguage={currentLanguage}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const FolderTree: React.FC<FolderTreeProps> = ({
  folders,
  selectedFolderId,
  onSelectFolder,
  onAddFolder,
  onEditFolder,
  onDeleteFolder,
  expandedIds,
  onToggleExpand,
}) => {
  const { t, language } = useTranslation();
  const translations = getAllFolderTranslations();

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">{t('semantic.folders')}</h3>
          <button
            onClick={() => onAddFolder(null)}
            className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title={t('semantic.addRootFolder')}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
      
      {/* Tree */}
      <div className="flex-1 overflow-auto p-2">
        {folders.length === 0 ? (
          <div className="text-center py-8">
            <Folder size={40} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">{t('semantic.noFolders')}</p>
            <button
              onClick={() => onAddFolder(null)}
              className="mt-2 text-sm text-indigo-600 hover:text-indigo-700"
            >
              {t('semantic.createFirstFolder')}
            </button>
          </div>
        ) : (
          folders.map(folder => (
            <FolderTreeItem
              key={folder.id}
              folder={folder}
              selectedFolderId={selectedFolderId}
              onSelectFolder={onSelectFolder}
              onAddFolder={onAddFolder}
              onEditFolder={onEditFolder}
              onDeleteFolder={onDeleteFolder}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              translations={translations}
              currentLanguage={language}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default FolderTree;