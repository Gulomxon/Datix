import { 
  BarChart, LineChart, PieChart, Activity, Table, List, Users, Info, 
  AlertCircle, Layout, TrendingUp, UserCircle, Type, Calendar, Hash, 
  ListFilter, CheckSquare, ToggleLeft, Circle, Layers
} from 'lucide-react';

import { WidgetRegistryItem } from '../../types/dashboard';

// Barcha komponentlar Layout.tsx dan olinadi
import { 
  BarChartSimple, BarChartStacked, BarChartHorizontal, 
  LineChartSmooth, LineChartMulti, AreaChartGradient,
  PieChartDonut, PieChartSimple, RadialChart,
  
  TableSimple, TableStatus, TableUsers,
  
  MockKPI, CardInfo, CardAlert, CardContainer, MockProfile,
  
  FilterText, FilterDate, FilterNumber, FilterSwitch, FilterDropdown, FilterCheckbox
} from './widgets/Layout';

export const WIDGET_REGISTRY: Record<string, WidgetRegistryItem> = {
  // --- CHARTS ---
  'bar-simple': {
    type: 'bar-simple',
    labelKey: 'builder.widgetTypes.barSimple',
    icon: BarChart,
    defaultW: 6,
    defaultH: 4,
    component: BarChartSimple
  },
  'bar-stacked': {
    type: 'bar-stacked',
    labelKey: 'builder.widgetTypes.barStacked',
    icon: Layers,
    defaultW: 6,
    defaultH: 4,
    component: BarChartStacked
  },
  'bar-horizontal': {
    type: 'bar-horizontal',
    labelKey: 'builder.widgetTypes.barHorizontal',
    icon: BarChart,
    defaultW: 6,
    defaultH: 4,
    component: BarChartHorizontal
  },
  'line-smooth': {
    type: 'line-smooth',
    labelKey: 'builder.widgetTypes.lineSmooth',
    icon: LineChart,
    defaultW: 6,
    defaultH: 4,
    component: LineChartSmooth
  },
  'area-gradient': {
    type: 'area-gradient',
    labelKey: 'builder.widgetTypes.areaGradient',
    icon: Activity,
    defaultW: 6,
    defaultH: 4,
    component: AreaChartGradient
  },
  'line-multi': {
    type: 'line-multi',
    labelKey: 'builder.widgetTypes.lineMulti',
    icon: LineChart,
    defaultW: 6,
    defaultH: 4,
    component: LineChartMulti
  },
  'pie-donut': {
    type: 'pie-donut',
    labelKey: 'builder.widgetTypes.pieDonut',
    icon: PieChart,
    defaultW: 4,
    defaultH: 4,
    component: PieChartDonut
  },
  'pie-simple': {
    type: 'pie-simple',
    labelKey: 'builder.widgetTypes.pieSimple',
    icon: Circle,
    defaultW: 4,
    defaultH: 4,
    component: PieChartSimple
  },
  'radial-bar': {
    type: 'radial-bar',
    labelKey: 'builder.widgetTypes.radialBar',
    icon: Activity,
    defaultW: 3,
    defaultH: 3,
    component: RadialChart
  },

  // --- TABLES ---
  'table-simple': {
    type: 'table-simple',
    labelKey: 'builder.widgetTypes.tableSimple',
    icon: Table,
    defaultW: 6,
    defaultH: 5,
    component: TableSimple
  },
  'table-status': {
    type: 'table-status',
    labelKey: 'builder.widgetTypes.tableStatus',
    icon: List,
    defaultW: 6,
    defaultH: 5,
    component: TableStatus
  },
  'table-users': {
    type: 'table-users',
    labelKey: 'builder.widgetTypes.tableUsers',
    icon: Users,
    defaultW: 6,
    defaultH: 5,
    component: TableUsers
  },

  // --- CARDS & KPI ---
  'card-info': {
    type: 'card-info',
    labelKey: 'builder.widgetTypes.cardInfo',
    icon: Info,
    defaultW: 3,
    defaultH: 2,
    component: CardInfo
  },
  'card-alert': {
    type: 'card-alert',
    labelKey: 'builder.widgetTypes.cardAlert',
    icon: AlertCircle,
    defaultW: 3,
    defaultH: 2,
    component: CardAlert
  },
  'card-container': {
    type: 'card-container',
    labelKey: 'builder.widgetTypes.cardContainer',
    icon: Layout,
    defaultW: 4,
    defaultH: 4,
    component: CardContainer
  },
  'kpi-card': {
    type: 'kpi-card',
    labelKey: 'builder.widgetTypes.kpi',
    icon: TrendingUp,
    defaultW: 3,
    defaultH: 2,
    component: MockKPI
  },
  'profile': {
    type: 'profile',
    labelKey: 'builder.widgetTypes.profile',
    icon: UserCircle,
    defaultW: 4,
    defaultH: 2,
    component: MockProfile
  },

  // --- FILTERS ---
  'dropdown': {
    type: 'dropdown',
    labelKey: 'builder.widgetTypes.dropdown',
    icon: ListFilter,
    defaultW: 3,
    defaultH: 1,
    component: FilterDropdown
  },
  'checkbox': {
    type: 'checkbox',
    labelKey: 'builder.widgetTypes.checkbox',
    icon: CheckSquare,
    defaultW: 3,
    defaultH: 2,
    component: FilterCheckbox
  },
  'switcher': {
    type: 'switcher',
    labelKey: 'builder.widgetTypes.switcher',
    icon: ToggleLeft,
    defaultW: 2,
    defaultH: 1,
    component: FilterSwitch
  },
  'text-filter': {
    type: 'text-filter',
    labelKey: 'builder.widgetTypes.textFilter',
    icon: Type,
    defaultW: 3,
    defaultH: 1,
    component: FilterText
  },
  'date-filter': {
    type: 'date-filter',
    labelKey: 'builder.widgetTypes.dateFilter',
    icon: Calendar,
    defaultW: 3,
    defaultH: 1,
    component: FilterDate
  },
  'number-filter': {
    type: 'number-filter',
    labelKey: 'builder.widgetTypes.numberFilter',
    icon: Hash,
    defaultW: 3,
    defaultH: 1,
    component: FilterNumber
  }
};