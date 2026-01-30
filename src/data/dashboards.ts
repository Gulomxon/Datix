import type { Dashboard, Vitrina, KPI } from '../types/report.js';

export const mockDashboards: Dashboard[] = [
  {
    id: 'd1',
    name: 'Executive Dashboard',
    description: 'High-level overview for executives',
    reports: ['r1', 'r3', 'r5'],
    createdBy: 'admin',
    createdAt: '2024-01-10T10:00:00Z',
    lastModified: '2026-01-12T14:00:00Z',
    isActive: true
  },
  {
    id: 'd2',
    name: 'Sales Performance',
    description: 'Real-time sales metrics and trends',
    reports: ['r1', 'r2'],
    createdBy: 'analyst',
    createdAt: '2024-02-15T10:00:00Z',
    lastModified: '2026-01-10T16:30:00Z',
    isActive: true
  },
  {
    id: 'd3',
    name: 'Technical Operations',
    description: 'System health and performance monitoring',
    reports: ['r4', 'r6'],
    createdBy: 'dbadmin',
    createdAt: '2024-03-20T10:00:00Z',
    lastModified: '2026-01-18T09:00:00Z',
    isActive: true
  }
];

export const mockVitrinas: Vitrina[] = [
  {
    id: 'v1',
    name: 'Sales Data Mart',
    description: 'Centralized sales data warehouse',
    dataSource: 'PostgreSQL - Sales DB',
    createdBy: 'dbadmin',
    createdAt: '2024-01-05T10:00:00Z',
    lastModified: '2026-01-15T11:00:00Z',
    isActive: true
  },
  {
    id: 'v2',
    name: 'Customer Analytics Vitrina',
    description: 'Customer behavior and segmentation data',
    dataSource: 'MongoDB - Customer DB',
    createdBy: 'analyst',
    createdAt: '2024-02-10T10:00:00Z',
    lastModified: '2026-01-12T13:00:00Z',
    isActive: true
  },
  {
    id: 'v3',
    name: 'Financial Data Warehouse',
    description: 'Financial transactions and reporting',
    dataSource: 'Oracle - Finance DB',
    createdBy: 'admin',
    createdAt: '2024-01-15T10:00:00Z',
    lastModified: '2026-01-10T10:00:00Z',
    isActive: true
  }
];

export const mockKPIs: KPI[] = [
  {
    id: 'k1',
    name: 'Monthly Revenue',
    description: 'Total revenue for current month',
    value: 1250000,
    target: 1500000,
    unit: 'USD',
    trend: 'up',
    category: 'Financial',
    lastUpdated: '2026-01-18T09:00:00Z'
  },
  {
    id: 'k2',
    name: 'Customer Satisfaction',
    description: 'Average customer satisfaction score',
    value: 4.5,
    target: 4.8,
    unit: 'score',
    trend: 'up',
    category: 'Customer',
    lastUpdated: '2026-01-18T08:30:00Z'
  },
  {
    id: 'k3',
    name: 'System Uptime',
    description: 'System availability percentage',
    value: 99.8,
    target: 99.9,
    unit: '%',
    trend: 'stable',
    category: 'Technical',
    lastUpdated: '2026-01-18T09:15:00Z'
  },
  {
    id: 'k4',
    name: 'Active Users',
    description: 'Number of active users today',
    value: 1850,
    target: 2000,
    unit: 'users',
    trend: 'up',
    category: 'User Engagement',
    lastUpdated: '2026-01-18T09:30:00Z'
  },
  {
    id: 'k5',
    name: 'Response Time',
    description: 'Average system response time',
    value: 250,
    target: 200,
    unit: 'ms',
    trend: 'down',
    category: 'Performance',
    lastUpdated: '2026-01-18T09:20:00Z'
  }
];