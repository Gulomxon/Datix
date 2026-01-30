import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { DashboardWidget, WidgetType } from '../../../types/dashboard';
import { WIDGET_REGISTRY } from '../registry';
import WidgetWrapper from './WidgetWrapper';
import { useContainerWidth } from '../../../hooks/useContainerWidth';
import { useTranslation } from '../../../hooks/useTranslation';

// IKKALA MODALNI IMPORT QILAMIZ
import WidgetConfigModal from '../settings/WidgetConfigModal';
import QueryBuilderModal from '../query-builder/QueryBuilderModal';

const RGL = require('react-grid-layout');
const ResponsiveGridLayout = RGL.Responsive || RGL.default?.Responsive || RGL;

interface DashboardCanvasProps {
  widgets: DashboardWidget[];
  setWidgets: (widgets: DashboardWidget[]) => void;
  isPreview: boolean;
}

const DashboardCanvas: React.FC<DashboardCanvasProps> = ({ widgets, setWidgets, isPreview }) => {
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  
  // IKKITA ALOHIDA STATE
  const [uiWidget, setUiWidget] = useState<DashboardWidget | null>(null);     // UI uchun
  const [dataWidget, setDataWidget] = useState<DashboardWidget | null>(null); // UX/Data uchun
  
  const { containerRef, width } = useContainerWidth();
  const { t } = useTranslation();

  // ... (handleNativeDrop, handleDragOver funksiyalari o'zgarishsiz qoladi) ...
  const handleNativeDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    const type = e.dataTransfer.getData('widgetType') as WidgetType;
    if (!type) return;
    const registryItem = WIDGET_REGISTRY[type];
    if (registryItem) {
      const containerRect = containerRef.current?.getBoundingClientRect();
      const xPos = e.clientX - (containerRect?.left || 0);
      const colWidth = width / 12;
      const gridX = Math.floor(xPos / colWidth);
      const newWidget: DashboardWidget = {
        id: uuidv4(), type, title: registryItem.labelKey,
        layout: { i: 'temp', x: Math.max(0, Math.min(11, gridX)), y: Infinity, w: registryItem.defaultW, h: registryItem.defaultH }
      };
      setWidgets([...widgets, { ...newWidget, layout: { ...newWidget.layout, i: newWidget.id } }]);
    }
  };
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; };

  // --- ACTIONS ---
  const removeWidget = (id: string) => {
    setWidgets(widgets.filter(w => w.id !== id));
  };

  const handleUpdateWidget = (updatedWidget: DashboardWidget) => {
    const newWidgets = widgets.map(w => w.id === updatedWidget.id ? updatedWidget : w);
    setWidgets(newWidgets);
    // Ikkalasini ham yopamiz
    setUiWidget(null);
    setDataWidget(null);
  };

  return (
    <div className={`flex-1 h-full overflow-y-auto ${isPreview ? 'bg-gray-100 p-0' : 'bg-gray-50 p-4'}`}>
      <div 
        ref={containerRef}
        className={`min-h-[1000px] relative transition-all ${
           isPreview ? 'bg-transparent border-none' : 'bg-white shadow-sm border border-gray-200'
        }`}
        style={!isPreview ? {
          backgroundImage: `linear-gradient(to right, #f0f0f0 1px, transparent 1px), linear-gradient(to bottom, #f0f0f0 1px, transparent 1px)`,
          backgroundSize: '20px 20px', borderRadius: '8px'
        } : {}}
        onDrop={!isPreview ? handleNativeDrop : undefined}
        onDragOver={!isPreview ? handleDragOver : undefined}
      >
        <ResponsiveGridLayout
          className="layout"
          layouts={{ lg: widgets.map(w => w.layout) }}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
          rowHeight={60}
          width={width}
          margin={[20, 20]}
          draggableHandle=".handle-drag"
          isDraggable={!isPreview}
          isResizable={!isPreview}
          onLayoutChange={(_: any, all: any) => {
             const currentLayout = all.lg || [];
             const updatedWidgets = widgets.map(widget => {
               const layoutItem = currentLayout.find((l:any) => l.i === widget.id);
               if (layoutItem) return { ...widget, layout: { ...widget.layout, x: layoutItem.x, y: layoutItem.y, w: layoutItem.w, h: layoutItem.h }};
               return widget;
             });
             if(!isPreview) setWidgets(updatedWidgets);
          }}
        >
          {widgets.map((widget) => {
            const RegistryItem = WIDGET_REGISTRY[widget.type];
            const Component = RegistryItem?.component || (() => <div>Unknown</div>);
            const wrapperTitle = widget.config?.hideTitle ? "" : widget.title;

            return (
              <div key={widget.id}>
                <WidgetWrapper
                  title={wrapperTitle}
                  isSelected={!isPreview && selectedWidgetId === widget.id}
                  // IKKITA ALOHIDA FUNKSIYA
                  onEditUI={() => setUiWidget(widget)}     // Bo'yoqchi bosilganda
                  onEditData={() => setDataWidget(widget)} // Baza bosilganda
                  onRemove={() => removeWidget(widget.id)}
                  onClick={() => !isPreview && setSelectedWidgetId(widget.id)}
                  className={`h-full bg-white shadow-sm border border-gray-200 ${isPreview ? '!border-transparent !shadow-none' : ''}`}
                  isPreview={isPreview}
                >
                  <Component widget={widget} />
                </WidgetWrapper>
              </div>
            );
          })}
        </ResponsiveGridLayout>

        {!isPreview && widgets.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center text-gray-400">
              <p className="text-xl font-medium">{t('builder.empty')}</p>
              <p className="text-sm">{t('builder.emptyDesc')}</p>
            </div>
          </div>
        )}
      </div>

      {/* 1. UI SETTINGS MODAL */}
      {uiWidget && (
        <WidgetConfigModal
          isOpen={!!uiWidget}
          widget={uiWidget}
          onClose={() => setUiWidget(null)}
          onSave={handleUpdateWidget}
        />
      )}

      {/* 2. UX / DATA LOGIC MODAL */}
      {dataWidget && (
        <QueryBuilderModal
          isOpen={!!dataWidget}
          widget={dataWidget}
          onClose={() => setDataWidget(null)}
          onSave={(newConfig) => {
             // Query Builder dan kelgan configlarni saqlaymiz
             handleUpdateWidget({ 
               ...dataWidget, 
               config: { ...dataWidget.config, dataSettings: newConfig } 
             });
          }}
        />
      )}
    </div>
  );
};

export default DashboardCanvas;