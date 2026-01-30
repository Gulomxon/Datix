import React from 'react';
import { useTranslation } from '../../../hooks/useTranslation';
import { WIDGET_REGISTRY } from '../registry';

const WidgetPalette: React.FC = () => {
  const { t } = useTranslation();

  const handleDragStart = (e: React.DragEvent, type: string) => {
    // 1. Ma'lumotni set qilamiz
    e.dataTransfer.setData('widgetType', type);
    // 2. Bu juda muhim: Brauzerga bu "ko'chirish" ekanligini aytamiz
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-full flex-shrink-0">
      <div className="p-4 border-b border-gray-100">
        <h3 className="font-semibold text-gray-900">{t('builder.widgets')}</h3>
        <p className="text-xs text-gray-500 mt-1">{t('builder.dragDrop')}</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {Object.values(WIDGET_REGISTRY).map((widget) => (
          <div
            key={widget.type}
            draggable={true} // True bo'lishi shart
            onDragStart={(e) => handleDragStart(e, widget.type)}
            className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-grab hover:border-indigo-500 hover:shadow-md transition-all active:cursor-grabbing select-none group"
          >
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-md group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <widget.icon size={20} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{t(widget.labelKey)}</p>
              <p className="text-xs text-gray-500">{widget.defaultW}x{widget.defaultH}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WidgetPalette;