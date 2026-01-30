import React, { useState, useEffect, useMemo } from 'react';
import { Search, Folder, ChevronRight, ChevronDown, Type, Hash, Calendar } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useTranslation } from '../../../hooks/useTranslation';
import { buildSemanticTree, SemanticNode } from '../../../utils/semanticHelper';

const Sidebar: React.FC = () => {
  const { language } = useLanguage(); // 'uz' | 'ru' | 'en'
  const { t } = useTranslation();
  
  // State
  const [searchTerm, setSearchTerm] = useState('');
  const [treeData, setTreeData] = useState<SemanticNode[]>([]);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});

  // 1. Til o'zgarganda daraxtni qayta qurish
  useEffect(() => {
    const data = buildSemanticTree(language);
    setTreeData(data);
    
    // Default holatda birinchi darajali papkalarni ochib qo'yish
    const initialExpanded: Record<string, boolean> = {};
    data.forEach(node => {
      if (node.type === 'folder') initialExpanded[node.id] = true;
    });
    setExpandedFolders(prev => ({ ...prev, ...initialExpanded }));
  }, [language]);

  // 2. Qidiruv Logikasi (Rekursiv)
  const filteredTree = useMemo(() => {
    if (!searchTerm) return treeData;

    const lowerTerm = searchTerm.toLowerCase();

    const filterNodes = (nodes: SemanticNode[]): SemanticNode[] => {
      return nodes.reduce((acc: SemanticNode[], node) => {
        // Agar folder bo'lsa, bolalarini tekshiramiz
        if (node.type === 'folder' && node.children) {
          const filteredChildren = filterNodes(node.children);
          
          // Agar papka nomi mos kelsa yoki ichida mos bolasi bo'lsa
          const matchesSelf = node.name.toLowerCase().includes(lowerTerm);
          
          if (matchesSelf || filteredChildren.length > 0) {
            // Qidiruv vaqtida topilgan papkalarni majburan ochamiz
            setExpandedFolders(prev => ({ ...prev, [node.id]: true }));
            
            // Agar papka o'zi mos kelsa, hamma bolalarini ko'rsatamiz, aks holda faqat mos bolalarini
            acc.push({ 
              ...node, 
              children: matchesSelf ? node.children : filteredChildren 
            });
          }
        } 
        // Agar eng quyi element (dimension/metric) bo'lsa
        else if (node.name.toLowerCase().includes(lowerTerm)) {
          acc.push(node);
        }
        return acc;
      }, []);
    };

    return filterNodes(treeData);
  }, [treeData, searchTerm]);

  // 3. Papkani ochish/yopish
  const toggleFolder = (id: string) => {
    setExpandedFolders(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // 4. Drag Start (Canvasga tashlash uchun)
  const handleDragStart = (e: React.DragEvent, node: SemanticNode) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      item: node,      // Node ma'lumotlari
      type: 'semantic' // Identifikator
    }));
    e.dataTransfer.effectAllowed = 'copy';
  };

  // --- ICON HELPER ---
  const getIcon = (node: SemanticNode) => {
    if (node.type === 'metric') return <Hash size={14} className="text-green-600" />;
    
    // Dimension uchun data type ga qarab icon
    if (node.dataType === 'date') return <Calendar size={14} className="text-orange-500" />;
    if (node.dataType === 'number') return <Hash size={14} className="text-blue-500" />;
    return <Type size={14} className="text-blue-500" />;
  };

  // --- RECURSIVE RENDERER ---
  const renderTree = (nodes: SemanticNode[], level = 0) => {
    if (!nodes || nodes.length === 0) {
       return level === 0 ? <div className="p-4 text-center text-gray-400 text-xs">{t('common.noData') || 'No data found'}</div> : null;
    }

    return nodes.map(node => (
      <div key={node.id} className="select-none">
        {/* FOLDER RENDER */}
        {node.type === 'folder' ? (
          <div>
            <div 
              className={`flex items-center gap-2 px-3 py-1.5 cursor-pointer hover:bg-gray-100 transition-colors ${level > 0 ? 'ml-3 border-l border-gray-200' : ''}`}
              onClick={() => toggleFolder(node.id)}
            >
              {expandedFolders[node.id] 
                ? <ChevronDown size={14} className="text-gray-500" /> 
                : <ChevronRight size={14} className="text-gray-400" />
              }
              <Folder size={14} className="text-indigo-400" fill="currentColor" fillOpacity={0.1} />
              <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide truncate">
                {node.name}
              </span>
            </div>
            
            {/* CHILDREN (RECURSIVE) */}
            {expandedFolders[node.id] && (
              <div className="mb-1">
                {renderTree(node.children || [], level + 1)}
              </div>
            )}
          </div>
        ) : (
          /* LEAF NODE (DIMENSION / METRIC) - DRAGGABLE */
          <div 
            draggable
            onDragStart={(e) => handleDragStart(e, node)}
            className={`
              group flex items-center justify-between px-3 py-1.5 ml-${level * 3 + 2} 
              cursor-grab active:cursor-grabbing hover:bg-indigo-50 border border-transparent hover:border-indigo-100 rounded mr-2 transition-colors
            `}
            title={node.description || node.name}
          >
            <div className="flex items-center gap-2 overflow-hidden">
               {getIcon(node)}
               <span className="text-sm text-gray-600 group-hover:text-indigo-900 truncate">
                 {node.name}
               </span>
            </div>
            
            {/* Type Badge (Hover da ko'rinadi) */}
            <span className="text-[9px] text-gray-300 group-hover:text-indigo-400 uppercase font-medium opacity-0 group-hover:opacity-100 transition-opacity">
               {node.type === 'metric' ? '123' : (node.dataType === 'date' ? 'DATE' : 'ABC')}
            </span>
          </div>
        )}
      </div>
    ));
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* HEADER & SEARCH */}
      <div className="p-3 border-b border-gray-200 bg-gray-50/50">
        <h4 className="font-bold text-xs text-gray-500 uppercase mb-2 px-1">
          {t('builder.queryBuilder.subtitle') || 'Data Browser'}
        </h4>
        <div className="relative group">
          <Search size={14} className="absolute left-2.5 top-2.5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
          <input 
            type="text" 
            placeholder={language === 'uz' ? "Maydonlarni qidirish..." : (language === 'ru' ? "Поиск полей..." : "Search fields...")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-300 rounded-md bg-white focus:bg-white outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all shadow-sm"
          />
        </div>
      </div>

      {/* TREE CONTENT */}
      <div className="flex-1 overflow-y-auto custom-scrollbar py-2">
        {renderTree(filteredTree)}
      </div>

      {/* FOOTER INFO */}
      <div className="p-2 border-t border-gray-100 text-[10px] text-gray-400 text-center bg-gray-50">
        {language === 'uz' ? "Maydonlarni o'ng tomonga torting" : "Drag fields to the canvas"}
      </div>
    </div>
  );
};

export default Sidebar;