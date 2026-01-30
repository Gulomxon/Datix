import React from 'react';

export interface LocalizedText {
  uz: string;
  ru: string;
  en: string;
}

export interface WidgetItemConfig {
  id: string;
  name: LocalizedText;
  color?: string;
  isDefault?: boolean;
  value?: string;
}

export interface AxisConfig {
  min?: number;
  step?: number;
}

// YANGI: Query Builder va Data uchun sozlamalar
export interface DataSettings {
  folderId?: number;
  selectedFieldIds?: number[]; // Table uchun
  dimensionId?: number;        // Chart uchun
  metricId?: number;           // Chart uchun
  // Query Builder grafigi uchun joy:
  queryGraph?: any; 
}

export interface SimpleOption {
  id: string;
  label: LocalizedText;
  value: string;
}

export interface WidgetConfig {
  title?: LocalizedText;
  hideTitle?: boolean;

  // Table
  zebraStriping?: { enabled: boolean; color: string };
  showGrid?: boolean;
  defaultEmptyText?: LocalizedText;

  // Filters
  placeholder?: LocalizedText;
  minLength?: number;
  maxLength?: number;
  minDate?: string;
  maxDate?: string;
  useSysDate?: boolean;
  dateMode?: 'period' | 'single';
  
  // Options
  isBackendConnected?: boolean;
  simpleOptions?: WidgetItemConfig[];
  defaultState?: boolean;

  // Alert
  description?: LocalizedText;

  // Items (Series, Columns, Profile fields)
  items?: WidgetItemConfig[]; 
  
  // Profile
  profileFieldCount?: number; 
  
  // Axis
  axisY?: AxisConfig;
  axisX?: AxisConfig;
  
  // Chart
  showLegend?: boolean;

  // YANGI: Data Settings (Qaytarildi)
  dataSettings?: DataSettings;
}

export type WidgetType = 
  | 'bar-simple' | 'bar-stacked' | 'bar-horizontal'
  | 'line-smooth' | 'area-gradient' | 'line-multi'
  | 'pie-donut' | 'pie-simple' | 'radial-bar'
  | 'table-simple' | 'table-status' | 'table-users' // <--- QAYTARILDI
  | 'card-info' | 'card-alert' | 'card-container'
  | 'kpi-card' | 'dropdown' | 'checkbox' | 'switcher'
  | 'text-filter' | 'date-filter' | 'number-filter' | 'profile';

export interface DashboardWidget {
  id: string;
  type: WidgetType;
  title: string;
  layout: {
    i: string;
    x: number;
    y: number;
    w: number;
    h: number;
    minW?: number;
    minH?: number;
  };
  config?: WidgetConfig;
}

// MUHIM: Export qo'shildi
export interface WidgetRegistryItem {
  type: WidgetType;
  labelKey: string;
  icon: React.ElementType;
  defaultW: number;
  defaultH: number;
  component: React.FC<any>;
}

export interface Dashboard {
  id: string;
  title: LocalizedText;       // Dashboard nomi (3 tilda)
  description?: LocalizedText; // Dashboard haqida (3 tilda)
  icon?: string;              // Menu uchun icon nomi
  isFavorite?: boolean;       // Sevimlilarga qo'shish uchun
  createdAt: string;
  updatedAt: string;
  widgets: DashboardWidget[]; // Siz yozgan Widgetlar shu yerda turadi
}


export interface CanvasNode {
  id: string;
  type: 'widget-source' | 'semantic-field' | 'database-sink' | 'manual-option';
  x: number;
  y: number;
  data: any;
}

export interface Connection {
  id: string;
  fromNode: string;
  fromPort: string;
  toNode: string;
  toPort: string;
}

export interface QueryCanvasProps {
  widget: DashboardWidget;
}

export interface ViewState {
  x: number;
  y: number;
  scale: number;
}