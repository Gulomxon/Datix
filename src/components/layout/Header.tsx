import React, { useState } from 'react';
import {
  Bell,
  ChevronDown,
  User,
  LogOut,
  Settings,
  Check,
  Shield,
} from 'lucide-react';
import LanguageSwitcher from '../common/LanguageSwitcher.tsx';
import { useTranslation } from '../../hooks/useTranslation.ts';
import type { User as UserType, Role } from '../../types/user.ts';

interface HeaderProps {
  user: UserType | null;
  onLogout?: () => void;
  onRoleChange?: (role: Role) => void;
}

const Header: React.FC<HeaderProps> = ({
  user,
  onLogout,
  onRoleChange,
}) => {
  const { t, language, setLanguage } = useTranslation();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);

  // Rol nomini tarjima qilish
  const getTranslatedRole = (role: string) => {
    return t(`roles.${role}`);
  };

  // Rol rangini olish
  const getRoleColor = (role: string) => {
    const colors: Record<string, string> = {
      super_admin: 'bg-red-100 text-red-700',
      admin: 'bg-orange-100 text-orange-700',
      security: 'bg-yellow-100 text-yellow-700',
      db_admin: 'bg-purple-100 text-purple-700',
      analyst: 'bg-blue-100 text-blue-700',
      support: 'bg-green-100 text-green-700',
      user: 'bg-gray-100 text-gray-700',
    };
    return colors[role] || colors.user;
  };

  const handleRoleChange = (role: Role) => {
    if (onRoleChange) {
      onRoleChange(role);
    }
    setShowRoleDropdown(false);
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      {/* Logo va nom */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
          <svg
            className="w-6 h-6 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        </div>
        <span className="text-xl font-bold text-gray-900">{t('common.appName')}</span>
        <span className="text-gray-400 ml-4">{t('common.appDescription')}</span>
      </div>

      {/* O'ng tomon - til, bildirishnoma, role switch, user */}
      <div className="flex items-center gap-4">
        {/* Bildirishnoma */}
        <button className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* Til tanlash */}
        <LanguageSwitcher
          currentLanguage={language}
          onLanguageChange={setLanguage}
        />

        {/* Role Switch - faqat bir nechta rol bo'lsa */}
        {user && user.roles && user.roles.length > 1 && (
          <div className="relative">
            <button
              onClick={() => setShowRoleDropdown(!showRoleDropdown)}
              className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Shield size={18} className="text-gray-500" />
              <div className="text-left">
                <p className="text-xs text-gray-500">{t('users.activeRole')}</p>
                <p className={`text-sm font-medium px-2 py-0.5 rounded ${getRoleColor(user.activeRole)}`}>
                  {getTranslatedRole(user.activeRole)}
                </p>
              </div>
              <ChevronDown size={16} className="text-gray-400" />
            </button>

            {showRoleDropdown && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowRoleDropdown(false)}
                />
                <div className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1 min-w-[200px]">
                  <div className="px-3 py-2 border-b border-gray-100">
                    <p className="text-xs font-medium text-gray-500 uppercase">{t('users.switchRole')}</p>
                  </div>
                  {user.roles.map((role) => (
                    <button
                      key={role}
                      onClick={() => handleRoleChange(role)}
                      className={`w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-gray-50 ${
                        role === user.activeRole ? 'bg-indigo-50' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getRoleColor(role)}`}>
                          {getTranslatedRole(role)}
                        </span>
                      </div>
                      {role === user.activeRole && (
                        <Check size={16} className="text-indigo-600" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* User info */}
        <div className="relative">
          <button
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center gap-3 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <div className="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center">
              <User size={18} className="text-indigo-600" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-medium text-gray-900">{user?.fullName || 'Guest'}</p>
              <p className="text-xs text-gray-500">{user ? getTranslatedRole(user.activeRole) : ''}</p>
            </div>
            <ChevronDown size={16} className="text-gray-400" />
          </button>

          {showUserDropdown && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowUserDropdown(false)}
              />
              <div className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1 min-w-[200px]">
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-medium text-gray-900">{user?.fullName}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
                
                {/* Agar bitta rol bo'lsa, shu yerda ko'rsatamiz */}
                {user && user.roles && user.roles.length === 1 && (
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-xs text-gray-500">{t('users.role')}</p>
                    <p className={`text-sm font-medium mt-1 inline-block px-2 py-0.5 rounded ${getRoleColor(user.activeRole)}`}>
                      {getTranslatedRole(user.activeRole)}
                    </p>
                  </div>
                )}

                <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  <Settings size={16} />
                  <span>{t('nav.settings')}</span>
                </button>
                <button
                  onClick={onLogout}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut size={16} />
                  <span>{t('auth.logout')}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;