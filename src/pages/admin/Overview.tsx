import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  UserCog,
  FileText,
  Activity,
  LayoutGrid,
  AlertTriangle,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useTranslation } from '../../hooks/useTranslation.ts';

// Statistika kartochka komponenti
interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  iconBgColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, iconBgColor }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between">
    <div>
      <p className="text-sm text-gray-500 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${iconBgColor}`}>
      {icon}
    </div>
  </div>
);

// Mock data - System Activity grafik uchun
const activityData = [
  { day: 'Mon', logins: 890, reports: 456, queries: 234 },
  { day: 'Tue', logins: 980, reports: 567, queries: 289 },
  { day: 'Wed', logins: 1100, reports: 678, queries: 345 },
  { day: 'Thu', logins: 1050, reports: 623, queries: 312 },
  { day: 'Fri', logins: 1200, reports: 734, queries: 398 },
];

// Mock data - Top Reports
const topReportsData = [
  { name: 'Daily Transactions', value: 687 },
  { name: 'Client Portfolio', value: 511 },
  { name: 'Risk Summary', value: 423 },
];

// Mock data - Top Dashboards
const topDashboardsData = [
  { name: 'Executive Overview', value: 256 },
  { name: 'Branch Performance', value: 198 },
  { name: 'Sales KPIs', value: 167 },
];

// Mock data - Top Active Users
const topUsersData = [
  { name: 'j.smith', value: 534 },
  { name: 'karimov', value: 421 },
  { name: 'n.ivanov', value: 312 },
];

// Mock data - Users by Role (Pie chart)
const usersByRoleData = [
  { name: 'User', value: 845, color: '#6366f1' },
  { name: 'Analyst', value: 234, color: '#22c55e' },
  { name: 'Support', value: 89, color: '#eab308' },
  { name: 'Admin', value: 45, color: '#f97316' },
  { name: 'Other', value: 35, color: '#06b6d4' },
];

const Overview: React.FC = () => {
  const { t } = useTranslation();
  const [timeRange, setTimeRange] = useState<'today' | '7days' | '30days'>('7days');

  // Mock statistikalar
  const stats = {
    totalUsers: 1248,
    activeUsers: 1032,
    adminUsers: 18,
    reports: 342,
  };

  return (
    <div className="p-6">
      {/* Sarlavha */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('overview.title')}</h1>
        <p className="text-gray-500">{t('overview.subtitle')}</p>
      </div>

      {/* Statistika kartochkalari */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title={t('overview.totalUsers')}
          value={stats.totalUsers.toLocaleString()}
          icon={<Users size={24} className="text-indigo-600" />}
          iconBgColor="bg-indigo-50"
        />
        <StatCard
          title={t('overview.activeUsers')}
          value={stats.activeUsers.toLocaleString()}
          icon={<UserCheck size={24} className="text-indigo-600" />}
          iconBgColor="bg-indigo-50"
        />
        <StatCard
          title={t('overview.adminUsers')}
          value={stats.adminUsers}
          icon={<UserCog size={24} className="text-indigo-600" />}
          iconBgColor="bg-indigo-50"
        />
        <StatCard
          title={t('overview.reports')}
          value={stats.reports}
          icon={<FileText size={24} className="text-indigo-600" />}
          iconBgColor="bg-indigo-50"
        />
      </div>

      {/* System Activity grafik */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
              <Activity size={20} className="text-indigo-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">{t('overview.systemActivity')}</h2>
          </div>
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['today', '7days', '30days'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  timeRange === range
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {t(`overview.${range}`)}
              </button>
            ))}
          </div>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
              <Line type="monotone" dataKey="logins" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e', strokeWidth: 2, r: 4 }} />
              <Line type="monotone" dataKey="reports" stroke="#eab308" strokeWidth={2} dot={{ fill: '#eab308', strokeWidth: 2, r: 4 }} />
              <Line type="monotone" dataKey="queries" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center justify-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-sm text-gray-600">{t('overview.logins')}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-sm text-gray-600">{t('overview.reportsLabel')}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-sm text-gray-600">{t('overview.queries')}</span>
          </div>
        </div>
      </div>

      {/* Top Reports & Top Dashboards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Reports */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
              <FileText size={20} className="text-indigo-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">{t('overview.topReports')}</h2>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topReportsData} layout="vertical">
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} width={100} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="value" fill="#818cf8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Dashboards */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
              <LayoutGrid size={20} className="text-indigo-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">{t('overview.topDashboards')}</h2>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topDashboardsData} layout="vertical">
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} width={100} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="value" fill="#818cf8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Active Users & Users by Role */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Active Users */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
              <Users size={20} className="text-indigo-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">{t('overview.topActiveUsers')}</h2>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topUsersData} layout="vertical">
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} width={80} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="value" fill="#818cf8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Users by Role */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
              <UserCog size={20} className="text-indigo-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">{t('overview.usersByRole')}</h2>
          </div>
          <div className="h-48 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={usersByRoleData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="value"
                  stroke="none"
                >
                  {usersByRoleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Security Snapshot */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-yellow-50 flex items-center justify-center">
            <AlertTriangle size={20} className="text-yellow-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">{t('overview.securitySnapshot')}</h2>
        </div>
        <div className="grid grid-cols-2 gap-8">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">{t('overview.failedLogins')}</span>
            <span className="text-xl font-bold text-red-500">7</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">{t('overview.lockedUsers')}</span>
            <span className="text-xl font-bold text-red-500">2</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;