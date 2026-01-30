import React, { createContext, useState, useContext } from 'react';
import type { ReactNode } from 'react';
import type { User, Role } from '../types/index.js';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string, demoRole?: Role) => Promise<void>;
  logout: () => void;
  setActiveRole: (role: Role) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = async (username: string, password: string, demoRole?: Role) => {
    // Mock login - в реальном приложении здесь будет API запрос
    const mockUser: User = {
      id: '1',
      username: username,
      email: `${username}@datix.com`,
      fullName: 'Demo User',
      roles: demoRole ? [demoRole] : ['user'],
      activeRole: demoRole || 'user',
      department: 'IT Department',
      position: 'Analyst',
      createdAt: new Date().toISOString(),
      isActive: true,
      isBlocked: false
    };

    setUser(mockUser);
  };

  const logout = () => {
    setUser(null);
  };

  const setActiveRole = (role: Role) => {
    if (user && user.roles.includes(role)) {
      setUser({ ...user, activeRole: role });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        setActiveRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};