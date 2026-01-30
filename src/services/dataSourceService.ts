import dataSourcesData from '../data/dataSources.json';
import type { DataSource, DataSourceFormData } from '../types/dataSource.ts';

const STORAGE_KEY = 'datix_data_sources';

// LocalStorage dan o'qish
const getFromStorage = (): DataSource[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return JSON.parse(stored);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dataSourcesData.data_sources));
  return dataSourcesData.data_sources as DataSource[];
};

// LocalStorage ga yozish
const saveToStorage = (data: DataSource[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

// Barcha data sources olish
export const getAllDataSources = (): DataSource[] => {
  return getFromStorage();
};

// Bitta data source olish
export const getDataSourceById = (id: number): DataSource | null => {
  const sources = getFromStorage();
  return sources.find(s => s.id === id) || null;
};

// Yangi data source qo'shish
export const addDataSource = (data: DataSourceFormData): DataSource => {
  const sources = getFromStorage();
  const maxId = sources.reduce((max, s) => s.id > max ? s.id : max, 0);
  const now = new Date().toISOString();

  const newSource: DataSource = {
    id: maxId + 1,
    code: data.code,
    name: data.name,
    db_type: data.db_type,
    connection_type: data.connection_type,
    is_active: data.is_active,
    connection: {
      host: data.host,
      port: data.port,
      service_name: data.service_name,
      sid: data.sid,
      tns_name: data.tns_name,
      username: data.username,
      password_encrypted: data.password ? '********' : '',
    },
    options: data.options.filter(o => o.key && o.value),
    created_at: now,
    updated_at: now,
    updated_by: 1,
  };

  sources.push(newSource);
  saveToStorage(sources);
  return newSource;
};

// Data source yangilash
export const updateDataSource = (id: number, data: DataSourceFormData): DataSource | null => {
  const sources = getFromStorage();
  const index = sources.findIndex(s => s.id === id);
  if (index === -1) return null;

  const now = new Date().toISOString();

  sources[index] = {
    ...sources[index],
    code: data.code,
    name: data.name,
    db_type: data.db_type,
    connection_type: data.connection_type,
    is_active: data.is_active,
    connection: {
      host: data.host,
      port: data.port,
      service_name: data.service_name,
      sid: data.sid,
      tns_name: data.tns_name,
      username: data.username,
      password_encrypted: data.password ? '********' : sources[index].connection.password_encrypted,
    },
    options: data.options.filter(o => o.key && o.value),
    updated_at: now,
    updated_by: 1,
  };

  saveToStorage(sources);
  return sources[index];
};

// Data source o'chirish
export const deleteDataSource = (id: number): boolean => {
  const sources = getFromStorage();
  const filtered = sources.filter(s => s.id !== id);
  if (filtered.length === sources.length) return false;
  saveToStorage(filtered);
  return true;
};

// Reset
export const resetDataSources = (): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dataSourcesData.data_sources));
};