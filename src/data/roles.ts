import type { Role } from '../types/user.js';

export interface RoleInfo {
  value: Role;
  label: string;
  description: string;
  color: string;
}

export const rolesList: RoleInfo[] = [
  {
    value: 'user',
    label: 'User',
    description: 'Basic user with read access',
    color: 'bg-gray-100 text-gray-800'
  },
  {
    value: 'analyst',
    label: 'Analyst',
    description: 'Can create and manage reports',
    color: 'bg-blue-100 text-blue-800'
  },
  {
    value: 'support',
    label: 'Support',
    description: 'Technical support specialist',
    color: 'bg-green-100 text-green-800'
  },
  {
    value: 'admin',
    label: 'Administrator',
    description: 'Full access to system management',
    color: 'bg-purple-100 text-purple-800'
  },
  {
    value: 'security',
    label: 'Security',
    description: 'Security and access management',
    color: 'bg-orange-100 text-orange-800'
  },
  {
    value: 'db_admin',
    label: 'Database Admin',
    description: 'Database administration',
    color: 'bg-red-100 text-red-800'
  },
  {
    value: 'super_admin',
    label: 'Super Administrator',
    description: 'Highest level access',
    color: 'bg-indigo-100 text-indigo-800'
  }
];