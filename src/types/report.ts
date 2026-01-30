export interface Report {
  id: string;
  name: string;
  description?: string;
  category: string;
  createdBy: string;
  createdAt: string;
  lastModified: string;
  isActive: boolean;
  accessLevel: 'public' | 'private' | 'restricted';
  tags?: string[];
}

export interface Dashboard {
  id: string;
  name: string;
  description?: string;
  reports: string[];
  createdBy: string;
  createdAt: string;
  lastModified: string;
  isActive: boolean;
}

export interface Vitrina {
  id: string;
  name: string;
  description?: string;
  dataSource: string;
  createdBy: string;
  createdAt: string;
  lastModified: string;
  isActive: boolean;
}

export interface KPI {
  id: string;
  name: string;
  description?: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  category: string;
  lastUpdated: string;
}