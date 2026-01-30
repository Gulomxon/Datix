import React from 'react';
import Header from './Header.tsx';
import Sidebar from './Sidebar.tsx';
import { useAuth } from '../../contexts/AuthContext.tsx';

interface LayoutProps {
  children: React.ReactNode;
  activePath: string;
  onNavigate: (path: string) => void;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  activePath,
  onNavigate,
}) => {
  const { user, logout, setActiveRole } = useAuth();

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <Header
        user={user}
        onLogout={logout}
        onRoleChange={setActiveRole}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          activePath={activePath}
          onNavigate={onNavigate}
          userRole={user?.activeRole}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;