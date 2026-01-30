// src/utils/semanticHelper.ts
import semanticData from '../data/semantic.json'; // Sizning json faylingiz

export interface SemanticNode {
  id: string; // "folder_1", "dim_5" kabi unikal ID
  originalId: number;
  type: 'folder' | 'dimension' | 'metric';
  name: string;
  description?: string;
  icon?: string;
  dataType?: string; // string, number, date...
  children?: SemanticNode[];
}

// Tarjimani topish uchun yordamchi funksiya
const getTrans = (
  list: any[], 
  idField: string, 
  id: number, 
  lang: string, 
  field: string = 'name', 
  fallback: string
) => {
  const t = list.find((item) => item[idField] === id && item.lang === lang);
  return t ? t[field] : fallback;
};

export const buildSemanticTree = (lang: 'uz' | 'ru' | 'en'): SemanticNode[] => {
  const { folders, folder_translations, dimensions, dimension_translations, metrics, metric_translations } = semanticData;

  // 1. Folders Map yaratamiz
  const folderMap = new Map<number, SemanticNode>();

  folders.forEach((f) => {
    folderMap.set(f.id, {
      id: `folder_${f.id}`,
      originalId: f.id,
      type: 'folder',
      name: getTrans(folder_translations, 'folder_id', f.id, lang, 'name', f.name),
      description: getTrans(folder_translations, 'folder_id', f.id, lang, 'description', f.description),
      icon: f.icon,
      children: []
    });
  });

  // 2. Dimensions qo'shamiz
  dimensions.forEach((d) => {
    const parent = folderMap.get(d.folder_id);
    if (parent) {
      parent.children?.push({
        id: `dim_${d.id}`,
        originalId: d.id,
        type: 'dimension',
        name: getTrans(dimension_translations, 'dimension_id', d.id, lang, 'name', d.name),
        description: getTrans(dimension_translations, 'dimension_id', d.id, lang, 'description', d.description),
        dataType: d.data_type,
        icon: 'Type' // Default icon
      });
    }
  });

  // 3. Metrics qo'shamiz
  metrics.forEach((m) => {
    const parent = folderMap.get(m.folder_id);
    if (parent) {
      parent.children?.push({
        id: `met_${m.id}`,
        originalId: m.id,
        type: 'metric',
        name: getTrans(metric_translations, 'metric_id', m.id, lang, 'name', m.name),
        description: getTrans(metric_translations, 'metric_id', m.id, lang, 'description', m.description),
        dataType: 'number',
        icon: 'Hash'
      });
    }
  });

  // 4. Ierarxiyani quramiz (Parent-Child folders)
  const rootNodes: SemanticNode[] = [];

  folders.forEach((f) => {
    const node = folderMap.get(f.id)!;
    if (f.parent_id) {
      const parent = folderMap.get(f.parent_id);
      if (parent) {
        parent.children?.push(node);
      } else {
        rootNodes.push(node); // Agar ota topilmasa, rootga chiqaramiz
      }
    } else {
      rootNodes.push(node);
    }
  });

  // Tartiblash (Order Index bo'yicha bo'lishi mumkin, hozircha shunchaki qaytaramiz)
  return rootNodes;
};

// Filter vositalari (Static)
export const filterTools = [
  { type: 'text-filter', label: { uz: 'Matn Filtri', ru: 'Текстовый Фильтр', en: 'Text Filter' }, icon: 'Type' },
  { type: 'number-filter', label: { uz: 'Raqam Filtri', ru: 'Числовой Фильтр', en: 'Number Filter' }, icon: 'Hash' },
  { type: 'date-filter', label: { uz: 'Sana Filtri', ru: 'Фильтр Даты', en: 'Date Filter' }, icon: 'Calendar' },
  { type: 'switch', label: { uz: 'On/Off', ru: 'Вкл/Выкл', en: 'Switch' }, icon: 'ToggleLeft' },
  { type: 'checkbox', label: { uz: 'Checkbox', ru: 'Чекбокс', en: 'Checkbox' }, icon: 'CheckSquare' },
  { type: 'dropdown', label: { uz: 'Dropdown', ru: 'Выпадающий список', en: 'Dropdown' }, icon: 'List' },
];