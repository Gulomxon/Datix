import type { Role } from './user.js';

export interface Permission {
  id: string;
  name: string;
  key: string;
  category: string;
  description?: string;
}

export interface RolePermissions {
  role: Role;
  permissions: string[];
}

export const PermissionCategories = {
  DASHBOARD: 'dashboard',
  REPORTS: 'reports',
  DASHBOARDS: 'dashboards',
  VITRINAS: 'vitrinas',
  KPIS: 'kpis',
  USERS: 'users',
  ACCESS: 'access',
  SETTINGS: 'settings',
  NOTIFICATIONS: 'notifications'
} as const;

export type PermissionCategory = typeof PermissionCategories[keyof typeof PermissionCategories];