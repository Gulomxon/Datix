import React, { useState, useEffect } from 'react';
import { X, Palette } from 'lucide-react';
import { DashboardWidget, WidgetConfig, WidgetItemConfig, LocalizedText } from '../../../types/dashboard';
import { v4 as uuidv4 } from 'uuid';
import { useTranslation } from '../../../hooks/useTranslation';

interface WidgetConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  widget: DashboardWidget | null;
  onSave: (updatedWidget: DashboardWidget) => void;
}

const defaultLocalized: LocalizedText = { uz: '', ru: '', en: '' };

const WidgetConfigModal: React.FC<WidgetConfigModalProps> = ({ isOpen, onClose, widget, onSave }) => {
  const { t } = useTranslation();
  const [config, setConfig] = useState<WidgetConfig>({});
  
  // MODAL ICHIDAGI ACTIVE TIL (Inputlar shunga qarab o'zgaradi)
  const [activeLang, setActiveLang] = useState<'uz' | 'ru' | 'en'>('uz'); 

  // Dynamic Item count
  const [itemCount, setItemCount] = useState(0);

  useEffect(() => {
    if (widget) {
      const init = widget.config || {};
      setConfig({
        ...init,
        title: init.title || { ...defaultLocalized },
        items: init.items || [],
        zebraStriping: init.zebraStriping || { enabled: false, color: '#f9fafb' },
        showGrid: init.showGrid !== false,
        profileFieldCount: init.profileFieldCount || 3,
        simpleOptions: init.simpleOptions || [],
        axisY: init.axisY || { min: 0, step: 10 },
        axisX: init.axisX || { min: 0, step: 10 },
        placeholder: init.placeholder || { ...defaultLocalized },
        description: init.description || { ...defaultLocalized },
        defaultEmptyText: init.defaultEmptyText || { ...defaultLocalized },
      });
      
      if (['dropdown', 'checkbox'].includes(widget.type)) {
        setItemCount(init.simpleOptions?.length || 0);
      } else {
        setItemCount(init.items?.length || 0);
      }
    }
  }, [widget]);

  if (!isOpen || !widget) return null;

  const handleSave = () => {
    onSave({ ...widget, config });
    onClose();
  };

  // --- HELPER: UPDATE LOCALIZED TEXT ---
  const updateLocalized = (currentValue: LocalizedText | undefined, newValue: string): LocalizedText => {
    return { ...(currentValue || defaultLocalized), [activeLang]: newValue };
  };

  const handleItemCountChange = (count: number, target: 'items' | 'simpleOptions' = 'items') => {
    const val = Math.max(0, Math.min(20, count)); 
    setItemCount(val);
    
    const currentList = target === 'items' ? (config.items || []) : (config.simpleOptions || []);
    let newList = [...currentList];

    if (val > currentList.length) {
      for (let i = currentList.length; i < val; i++) {
        newList.push({ 
          id: uuidv4(), 
          name: { uz: `Element ${i+1}`, ru: `Элемент ${i+1}`, en: `Item ${i+1}` },
          color: '#4f46e5',
          isDefault: false
        });
      }
    } else {
      newList = newList.slice(0, val);
    }

    if (target === 'items') setConfig({ ...config, items: newList });
    else setConfig({ ...config, simpleOptions: newList });
  };

  const updateList = (index: number, field: keyof WidgetItemConfig, value: any, target: 'items' | 'simpleOptions' = 'items') => {
    const list = target === 'items' ? [...(config.items || [])] : [...(config.simpleOptions || [])];
    
    if (field === 'name') {
      list[index] = { 
        ...list[index], 
        name: { ...(list[index].name || defaultLocalized), [activeLang]: value } 
      };
    } else {
      list[index] = { ...list[index], [field]: value };
    }

    if (target === 'items') setConfig({ ...config, items: list });
    else setConfig({ ...config, simpleOptions: list });
  };

  // --- RENDER SECTIONS ---

  // Headerdagi Til Switcher
  const renderLanguageSwitcher = () => (
    <div className="flex items-center bg-gray-100 p-1 rounded-lg border border-gray-200">
      {(['uz', 'ru', 'en'] as const).map((lang) => (
        <button
          key={lang}
          onClick={() => setActiveLang(lang)}
          className={`px-3 py-1 text-xs font-bold rounded uppercase transition-all ${
            activeLang === lang 
              ? 'bg-white text-indigo-600 shadow-sm' 
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {t(`common.languages.${lang}`)}
        </button>
      ))}
    </div>
  );

  const renderCommonSettings = () => (
    <div className="mb-6 pb-4 border-b border-gray-100">
      <div className="flex justify-between items-center mb-3">
         <h4 className="font-medium text-gray-900">{t('builder.config.ui.general')}</h4>
         <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase">
            {t('builder.config.ui.editing')}: {t(`common.languages.${activeLang}`)}
         </span>
      </div>
      
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
             {t('builder.config.ui.widgetTitle')} ({t(`common.languages.${activeLang}`)})
          </label>
          <input 
            type="text"
            value={config.title?.[activeLang] || ''}
            onChange={(e) => setConfig({...config, title: updateLocalized(config.title, e.target.value)})}
            placeholder="..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          />
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input 
            type="checkbox" 
            checked={config.hideTitle || false}
            onChange={(e) => setConfig({...config, hideTitle: e.target.checked})}
            className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 border-gray-300"
          />
          <span className="text-sm text-gray-600">{t('builder.config.ui.hideMainTitle')}</span>
        </label>
      </div>
    </div>
  );

  // 2. Profile Card
  const renderProfileSettings = () => (
    <div className="space-y-4">
      {renderCommonSettings()}
      <h4 className="font-medium text-gray-900 border-b pb-2">{t('builder.config.ui.profileConfig')}</h4>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{t('builder.config.ui.fieldCount')}</label>
        <input 
          type="number" min="1" max="5"
          value={config.profileFieldCount}
          onChange={(e) => setConfig({...config, profileFieldCount: Math.min(5, Math.max(1, Number(e.target.value)))})}
          className="w-full border rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
        />
        <p className="text-[10px] text-gray-500 mt-1">{t('builder.config.ui.photoNote')}</p>
      </div>

      <div className="space-y-3 pt-2">
         {Array.from({ length: (config.profileFieldCount || 1) }).map((_, idx) => (
            <div key={idx} className="p-3 bg-gray-50 rounded border">
               <span className="text-xs font-bold text-gray-400 uppercase block mb-1">
                 {idx === 0 
                    ? t('builder.config.ui.field1') 
                    : `${t('builder.config.ui.field')} ${idx + 1} (${t(`common.languages.${activeLang}`)})`}
               </span>
               {idx > 0 && (
                 <input 
                   type="text"
                   value={config.items?.[idx]?.name?.[activeLang] || ''} 
                   onChange={(e) => {
                      const items = [...(config.items || [])];
                      if(!items[idx]) items[idx] = { id: uuidv4(), name: { ...defaultLocalized } };
                      items[idx] = {
                        ...items[idx],
                        name: { ...items[idx].name, [activeLang]: e.target.value }
                      };
                      setConfig({...config, items});
                   }} 
                   className="w-full border rounded px-2 py-1.5 text-sm outline-none focus:border-indigo-500"
                   placeholder={t('builder.config.ui.field')}
                 />
               )}
            </div>
         ))}
      </div>
    </div>
  );

  // 3. Number Filter
  const renderNumberFilterSettings = () => (
    <div className="space-y-4">
      {renderCommonSettings()}
      <h4 className="font-medium text-gray-900 border-b pb-2">{t('builder.config.ui.filterLogic')}</h4>
      <div className="grid grid-cols-2 gap-3">
         <div>
            <label className="text-xs font-medium text-gray-700">{t('builder.config.ui.minNum')}</label>
            <input type="number" placeholder="Default: 0" className="w-full border rounded px-2 py-1.5 text-sm" />
         </div>
         <div>
            <label className="text-xs font-medium text-gray-700">{t('builder.config.ui.maxNum')}</label>
            <input type="number" placeholder="Default: Unlimited" className="w-full border rounded px-2 py-1.5 text-sm" />
         </div>
      </div>
    </div>
  );

  // 4. Date Filter
  const renderDateFilterSettings = () => (
    <div className="space-y-4">
      {renderCommonSettings()}
      <h4 className="font-medium text-gray-900 border-b pb-2">{t('builder.config.ui.dateConfig')}</h4>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{t('builder.config.ui.mode')}</label>
        <select 
           value={config.dateMode || 'period'}
           onChange={(e) => setConfig({...config, dateMode: e.target.value as any})}
           className="w-full border rounded-lg px-3 py-2 text-sm"
        >
           <option value="period">{t('builder.config.ui.period')}</option>
           <option value="single">{t('builder.config.ui.single')}</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
         <div>
            <label className="text-xs font-medium text-gray-700">{t('builder.config.ui.minDate')}</label>
            <input type="date" value={config.minDate || ''} onChange={e => setConfig({...config, minDate: e.target.value})} className="w-full border rounded px-2 py-1.5 text-sm" />
         </div>
         <div>
            <label className="text-xs font-medium text-gray-700">{t('builder.config.ui.maxDate')}</label>
            <input 
              type="date" value={config.maxDate || ''} disabled={config.useSysDate} onChange={e => setConfig({...config, maxDate: e.target.value})} 
              className="w-full border rounded px-2 py-1.5 text-sm disabled:bg-gray-100" 
            />
            <label className="flex items-center gap-2 mt-1 cursor-pointer">
               <input 
                 type="checkbox" checked={config.useSysDate || false} onChange={(e) => setConfig({...config, useSysDate: e.target.checked})} className="rounded text-indigo-600 w-3 h-3"
               />
               <span className="text-[10px] text-gray-600">{t('builder.config.ui.sysdate')}</span>
            </label>
         </div>
      </div>
    </div>
  );

  // 5. Text Filter
  const renderTextFilterSettings = () => (
    <div className="space-y-4">
      {renderCommonSettings()}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
           {t('builder.config.ui.placeholder')} ({t(`common.languages.${activeLang}`)})
        </label>
        <input 
           type="text"
           value={config.placeholder?.[activeLang] || ''}
           onChange={(e) => setConfig({...config, placeholder: updateLocalized(config.placeholder, e.target.value)})}
           className="w-full border rounded px-2 py-1.5 text-sm outline-none focus:border-indigo-500"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
         <div>
            <label className="text-xs font-medium text-gray-700">{t('builder.config.ui.minLength')}</label>
            <input type="number" value={config.minLength} onChange={e => setConfig({...config, minLength: Number(e.target.value)})} className="w-full border rounded px-2 py-1.5 text-sm" />
         </div>
         <div>
            <label className="text-xs font-medium text-gray-700">{t('builder.config.ui.maxLength')}</label>
            <input type="number" value={config.maxLength} onChange={e => setConfig({...config, maxLength: Number(e.target.value)})} className="w-full border rounded px-2 py-1.5 text-sm" />
         </div>
      </div>
    </div>
  );

  // 6. Switcher
  const renderSwitcherSettings = () => (
    <div className="space-y-4">
      {renderCommonSettings()}
      <div className="p-3 bg-gray-50 rounded border">
         <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm font-medium text-gray-700">{t('builder.config.ui.defaultState')}</span>
            <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.defaultState ? 'bg-indigo-600' : 'bg-gray-200'}`}>
               <input type="checkbox" checked={config.defaultState || false} onChange={e => setConfig({...config, defaultState: e.target.checked})} className="sr-only" />
               <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${config.defaultState ? 'translate-x-6' : 'translate-x-1'}`} />
            </div>
         </label>
         <p className="text-xs text-gray-500 mt-1">{config.defaultState ? t('builder.config.ui.on') : t('builder.config.ui.off')}</p>
      </div>
    </div>
  );

  // 7. Checkbox & Dropdown
  const renderOptionInputSettings = (type: 'checkbox' | 'dropdown') => (
    <div className="space-y-4">
      {renderCommonSettings()}
      
      <div className="flex bg-gray-100 p-1 rounded-lg">
         <button 
           className={`flex-1 py-1 text-xs font-medium rounded ${!config.isBackendConnected ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}
           onClick={() => setConfig({...config, isBackendConnected: false})}
         >
           {t('builder.config.ui.simple')}
         </button>
         <button 
           className={`flex-1 py-1 text-xs font-medium rounded ${config.isBackendConnected ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}
           onClick={() => setConfig({...config, isBackendConnected: true})}
         >
           {t('builder.config.ui.backend')}
         </button>
      </div>

      {config.isBackendConnected ? (
         <div className="text-center py-6 text-gray-500 text-sm border border-dashed rounded-lg bg-gray-50">
            <p>{t('builder.config.ui.backendMsg')}</p>
         </div>
      ) : (
         <div className="space-y-4">
            <div>
               <label className="block text-sm font-medium text-gray-700 mb-2">{t('builder.config.ui.numOptions')}</label>
               <input 
                  type="number" min="1" max="20"
                  value={itemCount}
                  onChange={(e) => handleItemCountChange(Number(e.target.value), 'simpleOptions')}
                  className="w-full border rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
               />
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
               {config.simpleOptions?.map((opt, idx) => (
                  <div key={opt.id} className="p-2 border rounded bg-gray-50">
                     <div className="mb-2">
                        <span className="text-[10px] text-gray-400 uppercase font-bold">{t('builder.config.ui.optionLabel')} {idx + 1}</span>
                        <input 
                           type="text"
                           value={opt.name?.[activeLang] || ''}
                           onChange={(e) => updateList(idx, 'name', e.target.value, 'simpleOptions')}
                           className="w-full border rounded px-2 py-1 text-sm outline-none focus:border-indigo-500"
                           placeholder={`(${t(`common.languages.${activeLang}`)})`}
                        />
                     </div>
                     {type === 'checkbox' && (
                        <label className="flex items-center gap-2">
                           <input type="checkbox" checked={opt.isDefault || false} onChange={(e) => updateList(idx, 'isDefault', e.target.checked, 'simpleOptions')} />
                           <span className="text-xs text-gray-600">{t('builder.config.ui.default')}</span>
                        </label>
                     )}
                  </div>
               ))}
            </div>
         </div>
      )}
    </div>
  );

  // 8. KPI Metric
  const renderKPISettings = () => (
    <div className="space-y-4">
       {renderCommonSettings()}
       <p className="text-sm text-gray-500 italic">{t('builder.config.ui.kpiMsg')}</p>
    </div>
  );

  // 9. Alert Card
  const renderAlertSettings = () => (
    <div className="space-y-4">
       {renderCommonSettings()}
       <div>
         <label className="block text-xs font-medium text-gray-700 mb-1">{t('builder.config.ui.desc')} ({t(`common.languages.${activeLang}`)})</label>
         <textarea 
           value={config.description?.[activeLang] || ''}
           onChange={(val) => setConfig({...config, description: updateLocalized(config.description, val.target.value)})}
           className="w-full border rounded px-2 py-1.5 text-sm outline-none focus:border-indigo-500 h-20 resize-none"
         />
       </div>
    </div>
  );

  // 10. TABLE SETTINGS
  const renderTableSettings = () => (
    <div className="space-y-6">
      {renderCommonSettings()}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">{t('builder.config.ui.numCols')}</label>
        <input 
          type="number" min="1" max="15" value={itemCount} onChange={(e) => handleItemCountChange(Number(e.target.value), 'items')}
          className="w-full border rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
        />
      </div>
      <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar border-b pb-4">
        {config.items?.map((item, idx) => (
          <div key={item.id} className="p-2 bg-gray-50 rounded border">
            <span className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">
               {t('builder.config.ui.colHeader')} {idx + 1}
            </span>
            <input 
              type="text"
              value={item.name?.[activeLang] || ''}
              onChange={(e) => updateList(idx, 'name', e.target.value)}
              className="w-full border rounded px-2 py-1 text-sm outline-none focus:border-indigo-500"
              placeholder={`(${t(`common.languages.${activeLang}`)})`}
            />
          </div>
        ))}
      </div>
      <div className="space-y-3">
         <h5 className="font-medium text-sm text-gray-900">{t('builder.config.ui.styling')}</h5>
         <div className="flex items-center justify-between p-2 border rounded">
            <label className="flex items-center gap-2 cursor-pointer">
               <input type="checkbox" checked={config.zebraStriping?.enabled || false} onChange={(e) => setConfig({...config, zebraStriping: { ...(config.zebraStriping || {color: '#f9fafb'}), enabled: e.target.checked }})} />
               <span className="text-sm text-gray-700">{t('builder.config.ui.zebra')}</span>
            </label>
            {config.zebraStriping?.enabled && (
               <input type="color" value={config.zebraStriping.color} onChange={(e) => setConfig({...config, zebraStriping: { enabled: true, color: e.target.value }})} className="w-6 h-6 rounded border-none p-0 cursor-pointer" />
            )}
         </div>
         <div className="flex items-center justify-between p-2 border rounded">
            <label className="flex items-center gap-2 cursor-pointer">
               <input type="checkbox" checked={config.showGrid !== false} onChange={(e) => setConfig({...config, showGrid: e.target.checked})} />
               <span className="text-sm text-gray-700">{t('builder.config.ui.grid')}</span>
            </label>
         </div>
         <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
               {t('builder.config.ui.noDataText')} ({t(`common.languages.${activeLang}`)})
            </label>
            <input 
               type="text" value={config.defaultEmptyText?.[activeLang] || ''} onChange={(e) => setConfig({...config, defaultEmptyText: updateLocalized(config.defaultEmptyText, e.target.value)})}
               className="w-full border rounded px-2 py-1.5 text-sm outline-none focus:border-indigo-500"
            />
         </div>
      </div>
    </div>
  );

  // 11. CHARTS
  const renderChartSettings = (type: string) => {
     const isCircular = ['pie-donut', 'pie-simple', 'radial-bar'].includes(type);
     const isHorizontal = type === 'bar-horizontal';
     const hasAxis = !isCircular;
     const maxElements = isCircular ? 8 : (type.includes('area') ? 5 : 10);

     return (
       <div className="space-y-6">
          {renderCommonSettings()}

          <div>
             <label className="block text-sm font-medium text-gray-700 mb-2">
                {isCircular ? t('builder.config.ui.segCount') : t('builder.config.ui.seriesCount')} (Max {maxElements})
             </label>
             <input 
               type="number" min="1" max={maxElements} value={itemCount} onChange={(e) => handleItemCountChange(Number(e.target.value), 'items')}
               className="w-full border rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
             />
          </div>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
             {config.items?.map((item, idx) => (
                <div key={item.id} className="p-2 bg-gray-50 rounded border flex flex-col gap-2">
                   <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">
                         {isCircular ? t('builder.config.ui.segment') : t('builder.config.ui.series')} {idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                         <input type="color" value={item.color} onChange={(e) => updateList(idx, 'color', e.target.value)} className="w-5 h-5 rounded cursor-pointer border-none p-0" />
                      </div>
                   </div>
                   <input 
                      type="text"
                      value={item.name?.[activeLang] || ''}
                      onChange={(e) => updateList(idx, 'name', e.target.value)}
                      className="w-full border rounded px-2 py-1 text-sm outline-none focus:border-indigo-500"
                      placeholder={`(${t(`common.languages.${activeLang}`)})`}
                   />
                </div>
             ))}
          </div>
          
          {hasAxis && (
             <div className="pt-4 border-t border-gray-100">
                <h5 className="font-medium text-sm text-gray-900 mb-3">
                   {isHorizontal ? t('builder.config.ui.xAxis') : t('builder.config.ui.yAxis')}
                </h5>
                <div className="grid grid-cols-2 gap-3">
                   <div>
                      <label className="text-xs text-gray-500 mb-1 block">{t('builder.config.ui.minValue')}</label>
                      <input 
                        type="number" 
                        value={isHorizontal ? config.axisX?.min : config.axisY?.min} 
                        onChange={(e) => {
                           const val = Number(e.target.value);
                           if(isHorizontal) setConfig({...config, axisX: {...config.axisX, min: val}});
                           else setConfig({...config, axisY: {...config.axisY, min: val}});
                        }}
                        className="w-full border rounded px-2 py-1.5 text-sm"
                      />
                   </div>
                   <div>
                      <label className="text-xs text-gray-500 mb-1 block">{t('builder.config.ui.step')}</label>
                      <input 
                        type="number" 
                        value={isHorizontal ? config.axisX?.step : config.axisY?.step} 
                        onChange={(e) => {
                           const val = Number(e.target.value);
                           if(isHorizontal) setConfig({...config, axisX: {...config.axisX, step: val}});
                           else setConfig({...config, axisY: {...config.axisY, step: val}});
                        }}
                        className="w-full border rounded px-2 py-1.5 text-sm"
                      />
                   </div>
                </div>
             </div>
          )}
       </div>
     );
  };

  // --- MAIN SWITCH ---
  const renderContent = () => {
    switch (widget.type) {
      case 'profile': return renderProfileSettings();
      case 'number-filter': return renderNumberFilterSettings();
      case 'date-filter': return renderDateFilterSettings();
      case 'text-filter': return renderTextFilterSettings();
      case 'switcher': return renderSwitcherSettings();
      case 'checkbox': 
      case 'dropdown': return renderOptionInputSettings(widget.type);
      case 'kpi-card': return renderKPISettings();
      case 'card-alert': return renderAlertSettings();
      
      case 'table-simple': 
      case 'table-status': 
      case 'table-users': return renderTableSettings();

      case 'pie-donut': 
      case 'pie-simple': 
      case 'radial-bar': 
      case 'area-gradient':
      case 'line-multi':
      case 'line-smooth':
      case 'bar-simple':
      case 'bar-stacked':
      case 'bar-horizontal': return renderChartSettings(widget.type);

      default: return (
         <div className="space-y-4">
            {renderCommonSettings()}
            <p className="text-gray-500 text-sm">No specific UI settings for this widget.</p>
         </div>
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-3">
             <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                <Palette size={20} />
             </div>
             <div>
                <h3 className="font-semibold text-lg text-gray-900">{t('builder.config.ui.modalTitle')}</h3>
                <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">{widget.type.replace(/-/g, ' ')}</p>
             </div>
          </div>
          <div className="flex items-center gap-4">
             {renderLanguageSwitcher()}
             <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-200 rounded"><X size={20} /></button>
          </div>
        </div>

        <div className="flex-1 p-6 overflow-y-auto bg-white">
            {renderContent()}
        </div>

        <div className="p-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-white border border-transparent hover:border-gray-300 rounded-lg transition-all">{t('builder.config.ui.cancel')}</button>
          <button onClick={handleSave} className="px-6 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm transition-all flex items-center gap-2">{t('builder.config.ui.apply')}</button>
        </div>
      </div>
    </div>
  );
};

export default WidgetConfigModal;