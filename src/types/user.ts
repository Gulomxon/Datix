export type Role = 'user' | 'analyst' | 'support' | 'admin' | 'security' | 'db_admin' | 'super_admin';

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  roles: Role[];
  activeRole: Role;
  avatar?: string;
  department?: string;
  position?: string;
  phone?: string;
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
  isBlocked: boolean;
}

export interface UserFormData {
  username: string;
  email: string;
  fullName: string;
  roles: Role[];
  department?: string;
  position?: string;
  phone?: string;
  password?: string;
}