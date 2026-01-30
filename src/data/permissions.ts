import type { Permission, RolePermissions } from '../types/role.js';
import { PermissionCategories } from '../types/role.js';

export const mockPermissions: Permission[] = [
  // Dashboard permissions
  { id: 'p1', name: 'View Dashboard', key: 'dashboard.view', category: PermissionCategories.DASHBOARD },
  { id: 'p2', name: 'Edit Dashboard', key: 'dashboard.edit', category: PermissionCategories.DASHBOARD },
  
  // Reports permissions
  { id: 'p3', name: 'View Reports', key: 'reports.view', category: PermissionCategories.REPORTS },
  { id: 'p4', name: 'Create Reports', key: 'reports.create', category: PermissionCategories.REPORTS },
  { id: 'p5', name: 'Edit Reports', key: 'reports.edit', category: PermissionCategories.REPORTS },
  { id: 'p6', name: 'Delete Reports', key: 'reports.delete', category: PermissionCategories.REPORTS },
  
  // Dashboards permissions
  { id: 'p7', name: 'View Dashboards', key: 'dashboards.view', category: PermissionCategories.DASHBOARDS },
  { id: 'p8', name: 'Create Dashboards', key: 'dashboards.create', category: PermissionCategories.DASHBOARDS },
  { id: 'p9', name: 'Edit Dashboards', key: 'dashboards.edit', category: PermissionCategories.DASHBOARDS },
  { id: 'p10', name: 'Delete Dashboards', key: 'dashboards.delete', category: PermissionCategories.DASHBOARDS },
  
  // Vitrinas permissions
  { id: 'p11', name: 'View Vitrinas', key: 'vitrinas.view', category: PermissionCategories.VITRINAS },
  { id: 'p12', name: 'Create Vitrinas', key: 'vitrinas.create', category: PermissionCategories.VITRINAS },
  { id: 'p13', name: 'Edit Vitrinas', key: 'vitrinas.edit', category: PermissionCategories.VITRINAS },
  { id: 'p14', name: 'Delete Vitrinas', key: 'vitrinas.delete', category: PermissionCategories.VITRINAS },
  
  // KPIs permissions
  { id: 'p15', name: 'View KPIs', key: 'kpis.view', category: PermissionCategories.KPIS },
  { id: 'p16', name: 'Create KPIs', key: 'kpis.create', category: PermissionCategories.KPIS },
  { id: 'p17', name: 'Edit KPIs', key: 'kpis.edit', category: PermissionCategories.KPIS },
  
  // Users permissions
  { id: 'p18', name: 'View Users', key: 'users.view', category: PermissionCategories.USERS },
  { id: 'p19', name: 'Create Users', key: 'users.create', category: PermissionCategories.USERS },
  { id: 'p20', name: 'Edit Users', key: 'users.edit', category: PermissionCategories.USERS },
  { id: 'p21', name: 'Delete Users', key: 'users.delete', category: PermissionCategories.USERS },
  
  // Access permissions
  { id: 'p22', name: 'View Access', key: 'access.view', category: PermissionCategories.ACCESS },
  { id: 'p23', name: 'Manage Access', key: 'access.manage', category: PermissionCategories.ACCESS },
  
  // Settings permissions
  { id: 'p24', name: 'View Settings', key: 'settings.view', category: PermissionCategories.SETTINGS },
  { id: 'p25', name: 'Edit Settings', key: 'settings.edit', category: PermissionCategories.SETTINGS },
  { id: 'p26', name: 'Manage Permissions', key: 'settings.permissions', category: PermissionCategories.SETTINGS },
  
  // Notifications permissions
  { id: 'p27', name: 'View Notifications', key: 'notifications.view', category: PermissionCategories.NOTIFICATIONS },
  { id: 'p28', name: 'Create Notifications', key: 'notifications.create', category: PermissionCategories.NOTIFICATIONS },
  { id: 'p29', name: 'Edit Notifications', key: 'notifications.edit', category: PermissionCategories.NOTIFICATIONS },
  { id: 'p30', name: 'Delete Notifications', key: 'notifications.delete', category: PermissionCategories.NOTIFICATIONS }
];

export const mockRolePermissions: RolePermissions[] = [
  {
    role: 'user',
    permissions: ['p1', 'p3', 'p7', 'p11', 'p15']
  },
  {
    role: 'analyst',
    permissions: ['p1', 'p2', 'p3', 'p4', 'p5', 'p7', 'p8', 'p9', 'p11', 'p15', 'p16', 'p17']
  },
  {
    role: 'support',
    permissions: ['p1', 'p3', 'p7', 'p11', 'p15', 'p18']
  },
  {
    role: 'admin',
    permissions: [
      'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10',
      'p11', 'p12', 'p13', 'p14', 'p15', 'p16', 'p17',
      'p18', 'p19', 'p20', 'p21', 'p22', 'p23', 'p24', 'p25',
      'p27', 'p28', 'p29', 'p30'
    ]
  },
  {
    role: 'security',
    permissions: ['p1', 'p3', 'p7', 'p18', 'p22', 'p23', 'p24']
  },
  {
    role: 'db_admin',
    permissions: ['p1', 'p3', 'p7', 'p11', 'p12', 'p13', 'p14', 'p15', 'p24']
  },
  {
    role: 'super_admin',
    permissions: mockPermissions.map(p => p.id)
  }
];