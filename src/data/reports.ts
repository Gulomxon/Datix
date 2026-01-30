import type { Report } from '../types/report.js';

export const mockReports: Report[] = [
  {
    id: 'r1',
    name: 'Monthly Sales Report',
    description: 'Comprehensive monthly sales analysis',
    category: 'Sales',
    createdBy: 'analyst',
    createdAt: '2024-01-15T10:00:00Z',
    lastModified: '2026-01-10T15:30:00Z',
    isActive: true,
    accessLevel: 'public',
    tags: ['sales', 'monthly', 'analytics']
  },
  {
    id: 'r2',
    name: 'Customer Behavior Analysis',
    description: 'Analysis of customer purchasing patterns',
    category: 'Analytics',
    createdBy: 'analyst',
    createdAt: '2024-02-20T10:00:00Z',
    lastModified: '2026-01-08T12:00:00Z',
    isActive: true,
    accessLevel: 'restricted',
    tags: ['customers', 'behavior', 'analytics']
  },
  {
    id: 'r3',
    name: 'Financial Overview Q4',
    description: 'Quarterly financial performance report',
    category: 'Finance',
    createdBy: 'admin',
    createdAt: '2024-12-01T10:00:00Z',
    lastModified: '2026-01-05T09:00:00Z',
    isActive: true,
    accessLevel: 'private',
    tags: ['finance', 'quarterly', 'executive']
  },
  {
    id: 'r4',
    name: 'System Performance Metrics',
    description: 'Daily system performance and uptime report',
    category: 'Technical',
    createdBy: 'dbadmin',
    createdAt: '2024-03-10T10:00:00Z',
    lastModified: '2026-01-18T08:00:00Z',
    isActive: true,
    accessLevel: 'restricted',
    tags: ['technical', 'performance', 'daily']
  },
  {
    id: 'r5',
    name: 'User Activity Report',
    description: 'Weekly user activity and engagement metrics',
    category: 'User Analytics',
    createdBy: 'analyst',
    createdAt: '2024-04-05T10:00:00Z',
    lastModified: '2026-01-15T14:00:00Z',
    isActive: true,
    accessLevel: 'public',
    tags: ['users', 'activity', 'weekly']
  },
  {
    id: 'r6',
    name: 'Security Audit Log',
    description: 'Security events and access log analysis',
    category: 'Security',
    createdBy: 'security',
    createdAt: '2024-01-25T10:00:00Z',
    lastModified: '2026-01-18T07:00:00Z',
    isActive: true,
    accessLevel: 'private',
    tags: ['security', 'audit', 'access']
  }
];