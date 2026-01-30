import React, { useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  LayoutGrid,
  ShoppingBag,
  Target,
  Settings,
  Bell,
  ChevronDown,
  ChevronRight,
  Shield,
  FolderKey,
  Database,
} from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation.ts';
import { Layers, Boxes } from 'lucide-react';

interface MenuItem {
  id: string;
  labelKey: string;
  icon?: React.ReactNode;
  path?: string;
  children?: MenuItem[];
  roles?: string[]; // Qaysi rollar ko'rishi mumkin
}

interface SidebarProps {
  activePath: string;
  onNavigate: (path: string) => void;
  userRole?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ activePath, onNavigate, userRole = 'user' }) => {
  const { t } = useTranslation();
  const [expandedItems, setExpandedItems] = useState<string[]>(['admin-panel', 'access']);

  // Admin menu
  const adminMenuItems: MenuItem[] = [
    {
      id: 'admin-panel',
      labelKey: 'nav.admin',
      icon: <Shield size={20} />,
      children: [
        { id: 'overview', labelKey: 'nav.overview', path: '/admin/overview' },
        { id: 'users', labelKey: 'nav.users', path: '/admin/users' },
        {
          id: 'access',
          labelKey: 'nav.access',
          icon: <FolderKey size={20} />,
          children: [
            { id: 'users-access', labelKey: 'nav.users', path: '/admin/access/users' },
            { id: 'groups', labelKey: 'access.groupsAccess', path: '/admin/access/groups' },
            { id: 'reports-access', labelKey: 'nav.reports', path: '/admin/access/reports' },
            { id: 'dashboards-access', labelKey: 'nav.dashboards', path: '/admin/access/dashboards' },
            { id: 'vitrinas-access', labelKey: 'nav.vitrinas', path: '/admin/access/vitrinas' },
          ],
        },
        { id: 'settings', labelKey: 'nav.settings', path: '/admin/settings' },
        { id: 'notifications', labelKey: 'settings.notifications', path: '/admin/notifications' },
      ],
    },
  ];

  // Main menu
  const mainMenuItems: MenuItem[] = [
    { id: 'dashboard', labelKey: 'nav.dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
    { id: 'reports', labelKey: 'nav.reports', icon: <FileText size={20} />, path: '/reports' },
    { id: 'dashboards', labelKey: 'nav.dashboards', icon: <LayoutGrid size={20} />, path: '/dashboards' },
    { id: 'vitrinas', labelKey: 'nav.vitrinas', icon: <ShoppingBag size={20} />, path: '/vitrinas' },
    { 
      id: 'databases', 
      labelKey: 'nav.databases', 
      icon: <Database size={20} />, 
      path: '/databases',
      roles: ['super_admin', 'db_admin'], // Faqat shu rollar ko'radi
    },
    { 
    id: 'metadata', 
    labelKey: 'nav.metadata', 
    icon: <Layers size={20} />, 
    path: '/metadata',
    roles: ['super_admin', 'support'], // Faqat super_admin va support ko'radi
  },
  {
    id: 'semantic',
    labelKey: 'nav.semantic',
    icon: <Boxes size={20} />,
    path: '/semantic',
    roles: ['super_admin', 'support'],
  },
    { id: 'kpis', labelKey: 'nav.kpis', icon: <Target size={20} />, path: '/kpis' },
  ];

  const toggleExpand = (itemId: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const isActive = (path?: string) => path === activePath;
  const isExpanded = (itemId: string) => expandedItems.includes(itemId);

  const isAdmin = ['admin', 'super_admin', 'security', 'db_admin'].includes(userRole);

  // Menu item ko'rinishi kerakmi tekshirish
  const canView = (item: MenuItem): boolean => {
    if (!item.roles) return true;
    return item.roles.includes(userRole);
  };

  const renderMenuItem = (item: MenuItem, level: number = 0) => {
    if (!canView(item)) return null;

    const hasChildren = item.children && item.children.length > 0;
    const expanded = isExpanded(item.id);
    const active = isActive(item.path);

    const paddingLeft = level === 0 ? 'pl-4' : level === 1 ? 'pl-8' : 'pl-12';

    return (
      <div key={item.id}>
        <button
          onClick={() => {
            if (hasChildren) {
              toggleExpand(item.id);
            } else if (item.path) {
              onNavigate(item.path);
            }
          }}
          className={`
            w-full flex items-center justify-between py-2.5 px-3 ${paddingLeft}
            text-sm font-medium rounded-lg transition-all duration-200
            ${active 
              ? 'bg-indigo-600 text-white' 
              : 'text-gray-700 hover:bg-gray-100'
            }
          `}
        >
          <div className="flex items-center gap-3">
            {item.icon && (
              <span className={active ? 'text-white' : 'text-gray-500'}>
                {item.icon}
              </span>
            )}
            <span>{t(item.labelKey)}</span>
          </div>
          {hasChildren && (
            <span className={active ? 'text-white' : 'text-gray-400'}>
              {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </span>
          )}
        </button>
        
        {hasChildren && expanded && (
          <div className="mt-1">
            {item.children!.map((child) => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-full flex flex-col">
      {isAdmin && (
        <div className="p-3 border-b border-gray-100">
          {adminMenuItems.map((item) => renderMenuItem(item))}
        </div>
      )}

      <nav className="flex-1 p-3 space-y-1">
        {mainMenuItems.map((item) => renderMenuItem(item))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="text-xs text-gray-400 text-center">
          Datix v0.1.0
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;