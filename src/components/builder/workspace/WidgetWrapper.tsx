import React from 'react';
import { Trash2, Palette, Database, GripHorizontal } from 'lucide-react'; // Ikonkalar o'zgardi
import { useTranslation } from '../../../hooks/useTranslation';

interface WidgetWrapperProps {
  children: React.ReactNode;
  title: string;
  isSelected?: boolean;
  onRemove: () => void;
  onEditUI: () => void;   // <--- YANGI: UI uchun
  onEditData: () => void; // <--- YANGI: Data uchun
  onClick?: () => void;
  isPreview?: boolean;
  style?: React.CSSProperties;
  className?: string;
  onMouseDown?: React.MouseEventHandler;
  onMouseUp?: React.MouseEventHandler;
  onTouchEnd?: React.TouchEventHandler;
  [key: string]: any;
}

const WidgetWrapper = React.forwardRef<HTMLDivElement, WidgetWrapperProps>(({
  children,
  title,
  isSelected,
  onRemove,
  onEditUI,   // <---
  onEditData, // <---
  onClick,
  isPreview,
  style,
  className,
  onMouseDown,
  onMouseUp,
  onTouchEnd,
  ...props
}, ref) => {
  const { t } = useTranslation();
  const shouldShowHeader = !isPreview || (title && title.trim() !== "");

  return (
    <div
      ref={ref}
      style={style}
      className={`bg-white rounded-xl flex flex-col group transition-all duration-200 ${
        !isPreview ? 'shadow-sm border border-gray-200 hover:border-indigo-300' : ''
      } ${isSelected && !isPreview ? 'border-indigo-500 ring-2 ring-indigo-500/20 z-10' : ''} ${className}`}
      onMouseDown={(e) => {
        if (!isPreview && onClick) onClick();
        if (!isPreview && onMouseDown) onMouseDown(e);
      }}
      onMouseUp={onMouseUp}
      onTouchEnd={onTouchEnd}
      {...props}
    >
      {shouldShowHeader && (
        <div 
          className={`flex items-center justify-between px-3 py-2 border-b border-gray-100 select-none bg-gray-50 rounded-t-xl h-10 
            ${!isPreview ? 'cursor-grab active:cursor-grabbing handle-drag' : ''}`}
        >
          <div className="flex items-center gap-2 overflow-hidden pointer-events-none">
            {!isPreview && <GripHorizontal size={14} className="text-gray-400 flex-shrink-0" />}
            <span className="text-xs font-semibold text-gray-700 truncate uppercase tracking-wider">
              {title && title.trim() !== "" 
                ? (title.includes('.') ? t(title) : title) 
                : (!isPreview ? <span className="text-gray-400 italic font-normal">({t('builder.hidden')})</span> : "")
              }
            </span>
          </div>
          
          {/* ACTIONS (Faqat Builder rejimida) */}
          {!isPreview && (
            <div 
              className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
              onMouseDown={(e) => e.stopPropagation()} 
            >
              {/* 1. DATA / LOGIC BUTTON */}
              <button 
                onClick={(e) => { e.stopPropagation(); onEditData(); }}
                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-white rounded transition-colors"
                title={t('builder.icons.database')}
              >
                <Database size={14} />
              </button>

              {/* 2. UI / APPEARANCE BUTTON */}
              <button 
                onClick={(e) => { e.stopPropagation(); onEditUI(); }}
                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-white rounded transition-colors"
                title={t('builder.icons.settings')}
              >
                <Palette size={14} />
              </button>
              
              <div className="w-px h-3 bg-gray-300 mx-1"></div>

              {/* 3. DELETE BUTTON */}
              <button 
                onClick={(e) => { e.stopPropagation(); onRemove(); }}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-white rounded transition-colors"
                title={t('builder.icons.trush')}
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-hidden relative p-2 cursor-default" onMouseDown={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
});

export default WidgetWrapper;