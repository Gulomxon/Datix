import React from 'react';
import { 
  User, ArrowUpRight, AlertCircle, Info, Layout, 
  Calendar, Search, Hash, ChevronDown 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, 
  PieChart, Pie, Cell, RadialBarChart, RadialBar, Legend 
} from 'recharts';
import { useLanguage } from '../../../contexts/LanguageContext';
import { DashboardWidget } from '../../../types/dashboard';

// --- MOCK DATA FOR CHARTS ---
const monthlyData = [
  { name: 'Jan', revenue: 4000, profit: 2400, orders: 2400 },
  { name: 'Feb', revenue: 3000, profit: 1398, orders: 2210 },
  { name: 'Mar', revenue: 2000, profit: 9800, orders: 2290 },
  { name: 'Apr', revenue: 2780, profit: 3908, orders: 2000 },
  { name: 'May', revenue: 1890, profit: 4800, orders: 2181 },
  { name: 'Jun', revenue: 2390, profit: 3800, orders: 2500 },
];

const pieData = [
  { name: 'Mobile', value: 400 },
  { name: 'Desktop', value: 300 },
  { name: 'Tablet', value: 300 },
  { name: 'Other', value: 200 },
];

const COLORS = ['#4f46e5', '#06b6d4', '#f59e0b', '#ef4444'];

interface WidgetProps {
  widget?: DashboardWidget;
}

// =================================================================================
// 1. PROFILE CARD (Siz bergan kod asosida)
// =================================================================================
export const MockProfile: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  
  const count = config?.profileFieldCount || 3;
  const items = config?.items || [];
  const defaultLabels = ["Photo", "Name", "Job", "Level", "KPI"];

  return (
    <div className="flex flex-col h-full">
      {!config?.hideTitle && config?.title?.[language] && (
        <h4 className="text-xs font-semibold text-gray-500 mb-2 px-2">{config.title[language]}</h4>
      )}

      <div className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-lg h-full shadow-sm">
        <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 border-2 border-white shadow-sm shrink-0">
          <User size={24} />
        </div>

        <div className="flex-1 min-w-0 space-y-0.5">
          {Array.from({ length: count - 1 }).map((_, i) => {
             const itemIdx = i + 1;
             const label = items[itemIdx]?.name?.[language] || defaultLabels[itemIdx] || `Field ${itemIdx}`;
             
             if (i === 0) return <p key={i} className="text-sm font-bold text-gray-900 truncate">Alisher Valiyev</p>;
             if (i === 1) return <p key={i} className="text-xs text-gray-500 truncate">Senior Risk Manager</p>;
             
             return (
               <div key={i} className="inline-block mr-1 mt-1">
                 <span className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-[10px] rounded font-medium border border-gray-200">
                    {label}: 95%
                 </span>
               </div>
             );
          })}
        </div>
      </div>
    </div>
  );
};

// =================================================================================
// 2. FILTERS (CONTROLS) - Siz bergan kod asosida
// =================================================================================

export const FilterText: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  const label = config?.title?.[language] || 'Search';
  const placeholder = config?.placeholder?.[language] || 'Enter keywords...';
  
  return (
    <div className="h-full flex flex-col justify-center">
      {!config?.hideTitle && <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>}
      <div className="relative">
        <input 
          type="text" 
          placeholder={placeholder}
          maxLength={config?.maxLength}
          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
        />
        <Search size={14} className="absolute left-2.5 top-2.5 text-gray-400" />
      </div>
    </div>
  );
};

export const FilterDate: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  const label = config?.title?.[language] || 'Date Range';
  const isSingle = config?.dateMode === 'single';

  return (
    <div className="h-full flex flex-col justify-center">
      {!config?.hideTitle && <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>}
      <div className="w-full flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 shadow-sm cursor-pointer hover:border-indigo-500 transition-colors">
        <Calendar size={16} className="text-gray-400" />
        <span>{isSingle ? '2026-01-23' : '2026-01-01 — 2026-01-31'}</span>
      </div>
    </div>
  );
};

export const FilterNumber: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  const label = config?.title?.[language] || 'Amount';

  return (
    <div className="h-full flex flex-col justify-center">
      {!config?.hideTitle && <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>}
      <div className="relative">
        <input 
          type="number" 
          placeholder="0.00" 
          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
        />
        <Hash size={14} className="absolute left-2.5 top-2.5 text-gray-400" />
      </div>
    </div>
  );
};

export const FilterSwitch: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  const label = config?.title?.[language] || 'Toggle';

  return (
    <div className="flex items-center justify-between h-full px-2">
      {!config?.hideTitle && <span className="text-sm font-medium text-gray-700">{label}</span>}
      <div className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${config?.defaultState ? 'bg-indigo-600' : 'bg-gray-200'}`}>
        <span className={`translate-x-${config?.defaultState ? '5' : '0'} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}></span>
      </div>
    </div>
  );
};

export const FilterDropdown: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  const label = config?.title?.[language] || 'Select Option';

  return (
    <div className="h-full flex flex-col justify-center">
      {!config?.hideTitle && <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>}
      <div className="w-full flex items-center justify-between px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 shadow-sm cursor-pointer">
        <span>{config?.simpleOptions?.[0]?.name?.[language] || 'Select...'}</span>
        <ChevronDown size={16} className="text-gray-400" />
      </div>
    </div>
  );
};

export const FilterCheckbox: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  const label = config?.title?.[language] || 'Options';
  const options = config?.simpleOptions || [{ id: '1', name: { uz: 'Variant 1', ru: 'Var 1', en: 'Opt 1' } }];

  return (
    <div className="h-full flex flex-col p-1 overflow-auto">
      {!config?.hideTitle && <label className="block text-xs font-medium text-gray-500 mb-2 sticky top-0 bg-white">{label}</label>}
      <div className="space-y-2">
        {options.map((item, idx) => (
          <label key={idx} className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500" defaultChecked={item.isDefault} />
            <span className="text-sm text-gray-700">{item.name?.[language] || 'Option'}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

// =================================================================================
// 3. CHARTS (RECHARTS) - Siz bergan kod asosida moslashtirildi
// =================================================================================

// Helper wrapper to render Titles
const ChartWrapper: React.FC<{ widget?: DashboardWidget, children: React.ReactNode }> = ({ widget, children }) => {
  const { language } = useLanguage();
  const title = widget?.config?.title?.[language];
  const hideTitle = widget?.config?.hideTitle;

  return (
    <div className="w-full h-full flex flex-col">
       {!hideTitle && title && (
         <h4 className="text-xs font-semibold text-gray-500 mb-2 px-1 shrink-0">{title}</h4>
       )}
       <div className="flex-1 min-h-0">
          {children}
       </div>
    </div>
  );
};

export const BarChartSimple: React.FC<WidgetProps> = ({ widget }) => (
  <ChartWrapper widget={widget}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={monthlyData}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
        <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
        <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
        <Bar dataKey="revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={30} />
      </BarChart>
    </ResponsiveContainer>
  </ChartWrapper>
);

export const BarChartStacked: React.FC<WidgetProps> = ({ widget }) => (
  <ChartWrapper widget={widget}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={monthlyData}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
        <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
        <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
        <Legend iconType="circle" wrapperStyle={{fontSize: '10px'}} />
        <Bar dataKey="revenue" stackId="a" fill="#4f46e5" radius={[0, 0, 4, 4]} />
        <Bar dataKey="profit" stackId="a" fill="#06b6d4" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </ChartWrapper>
);

export const BarChartHorizontal: React.FC<WidgetProps> = ({ widget }) => (
  <ChartWrapper widget={widget}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={monthlyData} layout="vertical" margin={{left: 0}}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
        <XAxis type="number" axisLine={false} tickLine={false} hide />
        <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} width={30} />
        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
        <Bar dataKey="orders" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={20} background={{ fill: '#f3f4f6' }} />
      </BarChart>
    </ResponsiveContainer>
  </ChartWrapper>
);

export const LineChartSmooth: React.FC<WidgetProps> = ({ widget }) => (
  <ChartWrapper widget={widget}>
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={monthlyData}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
        <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
        <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
        <Line type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={3} dot={{r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
      </LineChart>
    </ResponsiveContainer>
  </ChartWrapper>
);

export const AreaChartGradient: React.FC<WidgetProps> = ({ widget }) => (
  <ChartWrapper widget={widget}>
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={monthlyData}>
        <defs>
          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
        <Tooltip contentStyle={{borderRadius: '8px', border: 'none'}} />
        <Area type="monotone" dataKey="revenue" stroke="#4f46e5" fillOpacity={1} fill="url(#colorRevenue)" />
      </AreaChart>
    </ResponsiveContainer>
  </ChartWrapper>
);

export const LineChartMulti: React.FC<WidgetProps> = ({ widget }) => (
  <ChartWrapper widget={widget}>
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={monthlyData}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
        <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
        <Tooltip contentStyle={{borderRadius: '8px'}} />
        <Legend iconType="plainline" wrapperStyle={{fontSize: '10px'}} />
        <Line type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="profit" stroke="#06b6d4" strokeWidth={2} dot={false} strokeDasharray="5 5" />
      </LineChart>
    </ResponsiveContainer>
  </ChartWrapper>
);

export const PieChartDonut: React.FC<WidgetProps> = ({ widget }) => (
  <ChartWrapper widget={widget}>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
          {pieData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
        </Pie>
        <Tooltip contentStyle={{borderRadius: '8px'}} />
        <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{fontSize: '10px'}} />
      </PieChart>
    </ResponsiveContainer>
  </ChartWrapper>
);

export const PieChartSimple: React.FC<WidgetProps> = ({ widget }) => (
  <ChartWrapper widget={widget}>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie 
          data={pieData} cx="50%" cy="50%" outerRadius={80} fill="#8884d8" dataKey="value"
          label={({percent}) => `${((percent || 0) * 100).toFixed(0)}%`}
          labelLine={false}
        >
          {pieData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  </ChartWrapper>
);

export const RadialChart: React.FC<WidgetProps> = ({ widget }) => (
  <ChartWrapper widget={widget}>
    <ResponsiveContainer width="100%" height="100%">
      <RadialBarChart cx="50%" cy="50%" innerRadius="10%" outerRadius="80%" barSize={10} data={pieData}>
        <RadialBar background dataKey="value" cornerRadius={10} label={{ position: 'insideStart', fill: '#fff', fontSize: 10 }} />
        <Legend iconSize={10} layout="vertical" verticalAlign="middle" wrapperStyle={{fontSize: '10px', right: 0}} />
      </RadialBarChart>
    </ResponsiveContainer>
  </ChartWrapper>
);

// =================================================================================
// 4. KPI & CARDS & TABLES (Others)
// =================================================================================

export const MockKPI: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  
  return (
    <div className="h-full flex flex-col justify-between p-1">
      {!config?.hideTitle && (
        <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">{config?.title?.[language] || 'Revenue'}</h4>
      )}
      <div className="flex items-end gap-2 mt-1">
        <span className="text-2xl font-bold text-gray-900">2,543</span>
        <div className="flex items-center text-xs font-medium text-green-600 mb-1">
          <ArrowUpRight size={14} />
          <span>12.5%</span>
        </div>
      </div>
      <div className="mt-2 h-1 w-full bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-indigo-500 w-[70%] rounded-full"></div>
      </div>
    </div>
  );
};

export const TableSimple: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  const config = widget?.config;
  const showGrid = config?.showGrid !== false;
  const zebra = config?.zebraStriping?.enabled;
  const zebraColor = config?.zebraStriping?.color || '#f9fafb';
  const columns = config?.items || [
    { id: '1', name: { uz: 'ID', ru: 'ID', en: 'ID' } },
    { id: '2', name: { uz: 'Nomi', ru: 'Название', en: 'Name' } },
    { id: '3', name: { uz: 'Status', ru: 'Статус', en: 'Status' } }
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {!config?.hideTitle && config?.title?.[language] && (
        <h4 className="text-sm font-semibold text-gray-800 mb-2 px-1">{config.title[language]}</h4>
      )}
      <div className="flex-1 overflow-auto border border-gray-200 rounded-lg bg-white">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 sticky top-0 z-10">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className={`px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200 ${showGrid ? 'border-r last:border-r-0' : ''}`}>
                  {col.name?.[language] || `Col ${idx+1}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-gray-100">
            {[1, 2, 3].map((row, rowIdx) => (
              <tr key={row} style={zebra && rowIdx % 2 !== 0 ? { backgroundColor: zebraColor } : {}} className="hover:bg-indigo-50/50 transition-colors">
                {columns.map((_, colIdx) => (
                  <td key={colIdx} className={`px-3 py-2 text-gray-700 ${showGrid ? 'border-r border-gray-100 last:border-r-0' : ''}`}>
                    {config?.defaultEmptyText?.[language] || (colIdx === 0 ? row : 'Data...')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Aliases
export const TableStatus = TableSimple;
export const TableUsers = TableSimple;

export const CardInfo: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  return (
    <div className="flex items-start gap-3 p-1 h-full">
      <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shrink-0"><Info size={20} /></div>
      <div>
        <h5 className="font-medium text-gray-900 text-sm">{widget?.config?.title?.[language] || 'Info'}</h5>
        <p className="text-xs text-gray-500 mt-1">{widget?.config?.description?.[language] || 'Details...'}</p>
      </div>
    </div>
  );
};

export const CardAlert: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  return (
    <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-100 rounded-lg h-full">
      <AlertCircle size={20} className="text-red-600 shrink-0" />
      <div>
        <h5 className="font-medium text-red-900 text-sm">{widget?.config?.title?.[language] || 'Alert'}</h5>
        <p className="text-xs text-red-700 mt-1">{widget?.config?.description?.[language] || 'Warning...'}</p>
      </div>
    </div>
  );
};

export const CardContainer: React.FC<WidgetProps> = ({ widget }) => {
  const { language } = useLanguage();
  return (
    <div className="h-full border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center text-gray-400 p-4">
      <Layout size={24} className="mb-2" />
      <span className="text-xs font-medium">{widget?.title || 'Container'}</span>
    </div>
  );
};