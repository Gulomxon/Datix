import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, 
  PieChart, Pie, Cell, RadialBarChart, RadialBar, Legend
} from 'recharts';

// --- DATA MOCKS ---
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

// ================= BAR CHARTS =================

// 1. Standard Bar (Rounded)
export const BarChartSimple = () => (
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={monthlyData}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
      <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
      <Tooltip 
        cursor={{fill: '#f3f4f6'}}
        contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
      />
      <Bar dataKey="revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={30} />
    </BarChart>
  </ResponsiveContainer>
);

// 2. Stacked Bar (Ustma-ust)
export const BarChartStacked = () => (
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
);

// 3. Horizontal Bar (Yotiq)
export const BarChartHorizontal = () => (
  <ResponsiveContainer width="100%" height="100%">
    <BarChart data={monthlyData} layout="vertical" margin={{left: 0}}>
      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
      <XAxis type="number" axisLine={false} tickLine={false} hide />
      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} width={30} />
      <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px'}} />
      <Bar dataKey="orders" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={20} background={{ fill: '#f3f4f6' }} />
    </BarChart>
  </ResponsiveContainer>
);

// ================= LINE / AREA CHARTS =================

// 1. Smooth Line (Egri chiziq)
export const LineChartSmooth = () => (
  <ResponsiveContainer width="100%" height="100%">
    <LineChart data={monthlyData}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
      <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 10}} />
      <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
      <Line type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={3} dot={{r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
    </LineChart>
  </ResponsiveContainer>
);

// 2. Area Gradient (Bo'yalgan soha) - Juda mashhur "SaaS" stili
export const AreaChartGradient = () => (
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
);

// 3. Multi Line (Taqqoslash)
export const LineChartMulti = () => (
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
);

// ================= PIE CHARTS =================

// 1. Donut Chart (O'rtasi ochiq)
export const PieChartDonut = () => (
  <ResponsiveContainer width="100%" height="100%">
    <PieChart>
      <Pie
        data={pieData}
        cx="50%"
        cy="50%"
        innerRadius={50}
        outerRadius={80}
        paddingAngle={5}
        dataKey="value"
      >
        {pieData.map((_, index) => (
          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
        ))}
      </Pie>
      <Tooltip contentStyle={{borderRadius: '8px'}} />
      <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{fontSize: '10px'}} />
    </PieChart>
  </ResponsiveContainer>
);

// 2. Simple Pie
export const PieChartSimple = () => (
  <ResponsiveContainer width="100%" height="100%">
    <PieChart>
      <Pie
        data={pieData}
        cx="50%"
        cy="50%"
        outerRadius={80}
        fill="#8884d8"
        dataKey="value"
        label={({cx, cy, midAngle, innerRadius, outerRadius, percent}) => {
          return `${((percent || 0) * 100).toFixed(0)}%`;
        }}
        labelLine={false}
      >
        {pieData.map((_, index) => (
          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
        ))}
      </Pie>
      <Tooltip />
    </PieChart>
  </ResponsiveContainer>
);

// 3. Radial Bar (Gauge/Spidometr stilida)
export const RadialChart = () => (
  <ResponsiveContainer width="100%" height="100%">
    <RadialBarChart cx="50%" cy="50%" innerRadius="10%" outerRadius="80%" barSize={10} data={pieData}>
      <RadialBar
        background
        dataKey="value"
        cornerRadius={10}
        label={{ position: 'insideStart', fill: '#fff', fontSize: 10 }}
      />
      <Legend iconSize={10} layout="vertical" verticalAlign="middle" wrapperStyle={{fontSize: '10px', right: 0}} />
    </RadialBarChart>
  </ResponsiveContainer>
);