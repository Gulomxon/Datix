import React from 'react';
import { Type, Calendar, Hash, CheckSquare, ToggleLeft, ListFilter } from 'lucide-react';

const Toolbar: React.FC = () => {
  const tools = [
    { id: 'text-filter', icon: Type, label: 'Text Filter' },
    { id: 'date-filter', icon: Calendar, label: 'Date Filter' },
    { id: 'number-filter', icon: Hash, label: 'Number Filter' },
    { id: 'dropdown', icon: ListFilter, label: 'Dropdown' },
    { id: 'checkbox', icon: CheckSquare, label: 'Checkbox' },
    { id: 'switch', icon: ToggleLeft, label: 'Switch' },
  ];

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-white rounded-xl shadow-lg border border-gray-200 p-1.5 flex gap-1 z-10">
      {tools.map((tool) => (
        <button 
          key={tool.id}
          className="flex flex-col items-center gap-1 p-2 min-w-[70px] rounded-lg hover:bg-gray-50 text-gray-600 hover:text-indigo-600 transition-colors"
          title={tool.label}
        >
          <tool.icon size={20} />
          <span className="text-[10px] font-medium">{tool.label}</span>
        </button>
      ))}
    </div>
  );
};

export default Toolbar;