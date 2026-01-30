export const APP_NAME = 'Datix';
export const APP_DESCRIPTION = 'Enterprise Analytics Platform';

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  
  // User routes
  DASHBOARD: '/dashboard',
  REPORTS: '/reports',
  DASHBOARDS: '/dashboards',
  VITRINAS: '/vitrinas',
  KPIS: '/kpis',
  
  // Admin routes
  ADMIN: '/admin',
  ADMIN_OVERVIEW: '/admin/overview',
  ADMIN_USERS: '/admin/users',
  ADMIN_ACCESS_USERS: '/admin/access/users',
  ADMIN_ACCESS_GROUPS: '/admin/access/groups',
  ADMIN_ACCESS_REPORTS: '/admin/access/reports',
  ADMIN_ACCESS_DASHBOARDS: '/admin/access/dashboards',
  ADMIN_ACCESS_VITRINAS: '/admin/access/vitrinas',
  ADMIN_SETTINGS_PERMISSIONS: '/admin/settings/permissions',
  ADMIN_SETTINGS_NOTIFICATIONS: '/admin/settings/notifications'
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  LANGUAGE: 'datix_language',
  THEME: 'datix_theme',
  USER: 'datix_user'
} as const;

// Pagination
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

// Date Formats
export const DATE_FORMAT = 'YYYY-MM-DD';
export const DATETIME_FORMAT = 'YYYY-MM-DD HH:mm:ss';
export const TIME_FORMAT = 'HH:mm';

// Status Colors
export const STATUS_COLORS = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
  blocked: 'bg-red-100 text-red-800',
  pending: 'bg-yellow-100 text-yellow-800'
} as const;