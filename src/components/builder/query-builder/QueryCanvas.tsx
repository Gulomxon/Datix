import React, { useState, useRef, useEffect } from 'react';
import { 
  Database, Filter, Calendar as CalendarIcon, Table as TableIcon, X, GripVertical, 
  Hash, Type, CheckSquare, ChevronDownCircle, UserCircle, Image as ImageIcon,
  Plus, Minus, Maximize, List, ArrowRight, Mail, Phone, MapPin 
} from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';
import { DashboardWidget, WidgetItemConfig } from '../../../types/dashboard';

// --- TYPES ---
interface CanvasNode {
  id: string;
  type: 'widget-source' | 'semantic-field' | 'database-sink' | 'manual-option' | 'portfolio-field';
  x: number;
  y: number;
  data: any;
}

interface Connection {
  id: string;
  fromNode: string;
  fromPort: string;
  toNode: string;
  toPort: string;
}

interface QueryCanvasProps {
  widget: DashboardWidget;
}

interface ViewState {
  x: number;
  y: number;
  scale: number;
}

const QueryCanvas: React.FC<QueryCanvasProps> = ({ widget }) => {
  const { language } = useLanguage();
  const canvasRef = useRef<HTMLDivElement>(null);

  // --- STATE ---
  const [nodes, setNodes] = useState<CanvasNode[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [view, setView] = useState<ViewState>({ x: 0, y: 0, scale: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [drawingLine, setDrawingLine] = useState<{ startX: number, startY: number, currX: number, currY: number, startNodeId: string, startPortId: string } | null>(null);

  // --- INITIALIZATION ---
  useEffect(() => {
    const initialNodes: CanvasNode[] = [];
    const initialConnections: Connection[] = [];
    
    const config = widget.config || {};
    const isBackend = config.isBackendConnected;
    const widgetType = widget.type as string;

    // 1. DATABASE SINK (Eng O'ngda)
    initialNodes.push({
      id: 'db_sink',
      type: 'database-sink',
      x: 950, 
      y: 250,
      data: {}
    });

    // === PORTFOLIO (PROFILE) CARD LOGIC ===
    if (widgetType === 'profile' || widgetType === 'card-info') {
      
      // 1. Asosiy Widget (O'rtada)
      const mainWidgetId = 'profile_main';
      initialNodes.push({
        id: mainWidgetId,
        type: 'widget-source',
        x: 600, 
        y: 200,
        data: { 
          type: 'profile-main', 
          label: 'Portfolio Card' 
        }
      });

      // 2. Fieldlar (Default yoki Configdan)
      const fields: WidgetItemConfig[] = config.items || [
        { id: 'f_img', name: { uz: 'Rasm URL', ru: 'Фото URL', en: 'Image URL' }, value: 'img' },
        { id: 'f_name', name: { uz: 'F.I.O', ru: 'Ф.И.О', en: 'Full Name' }, value: 'name' },
        { id: 'f_role', name: { uz: 'Lavozim', ru: 'Должность', en: 'Position' }, value: 'role' },
        { id: 'f_phone', name: { uz: 'Telefon', ru: 'Телефон', en: 'Phone' }, value: 'phone' },
        { id: 'f_email', name: { uz: 'Email', ru: 'Email', en: 'Email' }, value: 'email' },
      ];

      fields.forEach((field, index) => {
        const fieldNodeId = `field_${field.id}`;
        
        // Icon tanlash (shunchaki vizual uchun)
        let iconType = 'text';
        if (field.value?.includes('img')) iconType = 'image';
        if (field.value?.includes('phone')) iconType = 'phone';
        if (field.value?.includes('email')) iconType = 'email';

        // Node yaratish (Chap tomonda)
        initialNodes.push({
          id: fieldNodeId,
          type: 'portfolio-field', // Yangi tip
          x: 100, 
          y: 50 + (index * 100),
          data: { 
            label: field.name, 
            value: field.value,
            iconType 
          }
        });

        // AVTO ULANISH: Field -> Main Widget (Chapiga kiradi)
        initialConnections.push({
          id: `auto_conn_profile_${index}`,
          fromNode: fieldNodeId,
          fromPort: 'out_field', 
          toNode: mainWidgetId,
          toPort: 'in_profile'      
        });
      });

    } 
    // === CHECKBOX & DROPDOWN LOGIC (Eski kod) ===
    else if (widgetType === 'checkbox' || widgetType === 'dropdown') {
      const isDropdown = widgetType === 'dropdown';

      if (isBackend) {
        initialNodes.push({
          id: 'widget_backend_main',
          type: 'widget-source',
          x: 100, y: 250,
          data: { type: isDropdown ? 'dropdown-backend' : 'checkbox-backend', label: isDropdown ? 'Dropdown (DB)' : 'Checkbox (DB)' }
        });
      } else {
        const groupId = 'widget_group_main';
        initialNodes.push({
          id: groupId, type: 'widget-source', x: 100, y: 200,
          data: { type: isDropdown ? 'dropdown-group' : 'checkbox-group', label: isDropdown ? 'Dropdown Group' : 'Checkbox Group' }
        });

        const options = config.simpleOptions || [
          { id: 'opt_1', name: { uz: 'Var A', ru: 'Вариант A', en: 'Opt A' }, value: '1' },
          { id: 'opt_2', name: { uz: 'Var B', ru: 'Вариант B', en: 'Opt B' }, value: '2' },
        ];

        options.forEach((opt, index) => {
          const optId = `opt_${opt.id}`;
          initialNodes.push({
            id: optId, type: 'manual-option', x: 550, y: 50 + (index * 120),
            data: { label: opt.name, value: opt.value }
          });
          initialConnections.push({
            id: `conn_${index}`, fromNode: groupId, fromPort: 'out_group', toNode: optId, toPort: 'in_opt'
          });
        });
      }
    } 
    // === DEFAULT ===
    else {
      initialNodes.push({
        id: 'main_widget', type: 'widget-source', x: 100, y: 250,
        data: { type: widgetType === 'date-filter' ? 'date-filter' : 'table' }
      });
    }

    setNodes(initialNodes);
    setConnections(initialConnections);
    setView({ x: 0, y: 0, scale: 1 });
  }, [widget]);

  // --- HANDLERS (O'zgarmagan) ---
  const screenToCanvas = (screenX: number, screenY: number) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: (screenX - rect.left - view.x) / view.scale, y: (screenY - rect.top - view.y) / view.scale };
  };
  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) < 50) { e.preventDefault(); setView(p => ({ ...p, scale: Math.min(Math.max(0.2, p.scale - e.deltaY * 0.001), 3) })); } 
    else { setView(p => ({ ...p, x: p.x - e.deltaX, y: p.y - e.deltaY })); }
  };
  const handleMouseDown = (e: React.MouseEvent) => { if (e.button === 0 || e.button === 1) { setIsPanning(true); setLastMousePos({ x: e.clientX, y: e.clientY }); } };
  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => { e.stopPropagation(); if (e.button === 0) { setDraggingNodeId(nodeId); setIsPanning(false); } };
  const handleMouseUp = () => { setIsPanning(false); setDraggingNodeId(null); if (drawingLine) setDrawingLine(null); };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggingNodeId) { const dx = e.movementX / view.scale; const dy = e.movementY / view.scale; setNodes(p => p.map(n => n.id === draggingNodeId ? { ...n, x: n.x + dx, y: n.y + dy } : n)); } 
    else if (isPanning) { const dx = e.clientX - lastMousePos.x; const dy = e.clientY - lastMousePos.y; setView(p => ({ ...p, x: p.x + dx, y: p.y + dy })); setLastMousePos({ x: e.clientX, y: e.clientY }); }
    if (drawingLine) { const c = screenToCanvas(e.clientX, e.clientY); setDrawingLine(p => p ? { ...p, currX: c.x, currY: c.y } : null); }
  };
  const handleDrop = (e: React.DragEvent) => { e.preventDefault(); const raw = e.dataTransfer.getData('application/json'); if (!raw) return; const { item } = JSON.parse(raw); const c = screenToCanvas(e.clientX, e.clientY); setNodes(p => [...p, { id: `field_${Date.now()}`, type: 'semantic-field', x: c.x, y: c.y, data: item }]); };
  const startDrawing = (e: React.MouseEvent, nodeId: string, portId: string) => { e.stopPropagation(); e.preventDefault(); const c = screenToCanvas(e.clientX, e.clientY); setDrawingLine({ startX: c.x, startY: c.y, currX: c.x, currY: c.y, startNodeId: nodeId, startPortId: portId }); };
  const finishDrawing = (e: React.MouseEvent, tId: string, tPort: string) => { e.stopPropagation(); if (!drawingLine || drawingLine.startNodeId === tId) return; setConnections(p => [...p, { id: `conn_${Date.now()}`, fromNode: drawingLine.startNodeId, fromPort: drawingLine.startPortId, toNode: tId, toPort: tPort }]); setDrawingLine(null); };
  const deleteConnection = (e: React.MouseEvent, id: string) => { e.stopPropagation(); setConnections(prev => prev.filter(c => c.id !== id)); };
  const deleteNode = (e: React.MouseEvent, id: string) => { e.stopPropagation(); setNodes(p => p.filter(n => n.id !== id)); setConnections(p => p.filter(c => c.fromNode !== id && c.toNode !== id)); };

  // --- RENDERERS ---

  const renderNode = (node: CanvasNode) => {
    
    // 1. PORTFOLIO FIELD (Yangi)
    if (node.type === 'portfolio-field') {
      const label = node.data.label?.[language] || node.data.label?.['en'] || 'Field';
      let Icon = Type;
      if (node.data.iconType === 'image') Icon = ImageIcon;
      if (node.data.iconType === 'phone') Icon = Phone;
      if (node.data.iconType === 'email') Icon = Mail;
      
      return (
         <div key={node.id} style={{ transform: `translate(${node.x}px, ${node.y}px)` }} className="absolute z-20 cursor-move" onMouseDown={(e) => handleNodeMouseDown(e, node.id)}>
            <div className="bg-white border-2 border-indigo-200 rounded-xl shadow-sm w-48 flex items-center justify-between p-3 hover:shadow-md hover:border-indigo-500 transition-all group">
               {/* INPUT PORT (Semantic Data uchun) */}
               <div className="w-3 h-3 bg-gray-400 rounded-full border border-white -ml-3.5 cursor-crosshair hover:bg-green-500" onMouseUp={(e) => finishDrawing(e, node.id, 'in_field')} title="Bind Data"></div>

               <div className="flex items-center gap-3 overflow-hidden">
                  <div className="bg-indigo-50 p-1.5 rounded-md text-indigo-500 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <Icon size={16} />
                  </div>
                  <span className="text-sm font-medium text-gray-700 truncate">{label}</span>
               </div>

               {/* OUTPUT PORT (Profile Main ga) */}
               <div className="w-4 h-4 bg-indigo-500 rounded-full border-2 border-white -mr-5 cursor-crosshair hover:scale-125 shadow-sm flex items-center justify-center" onMouseDown={(e) => startDrawing(e, node.id, 'out_field')}>
                 <ArrowRight size={8} className="text-white" />
               </div>
            </div>
         </div>
      );
    }

    // 2. MANUAL OPTION (Checkbox/Dropdown uchun)
    if (node.type === 'manual-option') {
       const label = node.data.label?.[language] || node.data.label?.['en'] || 'Option';
       return (
         <div key={node.id} style={{ transform: `translate(${node.x}px, ${node.y}px)` }} className="absolute z-20 cursor-move" onMouseDown={(e) => handleNodeMouseDown(e, node.id)}>
            <div className="bg-white border-2 border-gray-200 rounded-xl shadow-sm w-48 flex items-center justify-between p-3 hover:shadow-md hover:border-indigo-400 transition-all group">
               <div className="w-3 h-3 bg-indigo-200 rounded-full border border-white -ml-3.5" onMouseUp={(e) => finishDrawing(e, node.id, 'in_opt')}></div>
               <div className="flex items-center gap-3 overflow-hidden">
                  <div className="bg-gray-100 p-1.5 rounded-md text-gray-500 group-hover:text-indigo-600 group-hover:bg-indigo-50 transition-colors"><List size={16} /></div>
                  <span className="text-sm font-medium text-gray-700 truncate">{label}</span>
               </div>
               <div className="w-4 h-4 bg-indigo-500 rounded-full border-2 border-white -mr-5 cursor-crosshair hover:scale-125 shadow-sm flex items-center justify-center" onMouseDown={(e) => startDrawing(e, node.id, 'out_opt')}>
                 <ArrowRight size={8} className="text-white" />
               </div>
            </div>
         </div>
       );
    }

    // 3. WIDGET SOURCE (Main Nodes)
    if (node.type === 'widget-source') {
      const type = node.data.type;
      
      let title = 'Table';
      let icon = <TableIcon size={18}/>;
      let bodyText = 'Config';
      
      const isProfileMain = type === 'profile-main';
      const isManualGroup = type === 'checkbox-group' || type === 'dropdown-group';
      const isBackend = type.includes('backend');
      const isDateFilter = type === 'date-filter';

      if (isProfileMain) {
        title = 'Portfolio Card';
        icon = <UserCircle size={18}/>;
        bodyText = 'Fields Collection';
      } else if (isBackend) {
        title = type.includes('dropdown') ? 'Dropdown (DB)' : 'Checkbox (DB)';
        icon = type.includes('dropdown') ? <ChevronDownCircle size={18}/> : <CheckSquare size={18}/>;
        bodyText = 'Direct DB Connection';
      } else if (isManualGroup) {
        title = type.includes('dropdown') ? 'Dropdown Group' : 'Checkbox Group';
        icon = type.includes('dropdown') ? <ChevronDownCircle size={18}/> : <CheckSquare size={18}/>;
        bodyText = 'Options Source';
      } else if (isDateFilter) {
        title = 'Date Filter';
        icon = <CalendarIcon size={18}/>;
        bodyText = 'Date Logic';
      }

      // Input Port faqat Group yoki Profile uchun kerak
      const hasInput = isManualGroup || isProfileMain;

      return (
        <div key={node.id} style={{ transform: `translate(${node.x}px, ${node.y}px)` }} className="absolute z-20 cursor-move" onMouseDown={(e) => handleNodeMouseDown(e, node.id)}>
          <div className={`bg-white border-2 ${isManualGroup ? 'border-indigo-600' : (isProfileMain ? 'border-blue-500' : 'border-indigo-500')} rounded-xl shadow-lg w-64 overflow-hidden`}>
             <div className="bg-gray-50 p-3 border-b border-gray-100 flex items-center gap-2">
                <div className="text-indigo-600">{icon}</div>
                <span className="font-bold text-gray-900 text-sm">{title}</span>
             </div>
             
             <div className="p-4 relative bg-white flex flex-col gap-2">
                <div className="flex items-center gap-3 text-gray-700 bg-gray-50 p-2 rounded border border-gray-200">
                   <div className="text-indigo-500"><List size={16}/></div>
                   <span className="text-xs font-medium">{bodyText}</span>
                </div>

                {/* INPUT PORT (Chap) */}
                {hasInput && (
                   <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-5 h-5 bg-orange-500 rounded-full border-2 border-white cursor-pointer hover:scale-125 transition-transform shadow-sm flex items-center justify-center" onMouseUp={(e) => finishDrawing(e, node.id, isProfileMain ? 'in_profile' : 'in_group')}>
                      <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                   </div>
                )}

                {/* OUTPUT PORT (O'ng) */}
                <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-5 h-5 bg-indigo-500 rounded-full border-2 border-white cursor-crosshair hover:scale-125 transition-transform shadow-sm flex items-center justify-center" onMouseDown={(e) => startDrawing(e, node.id, isManualGroup ? 'out_group' : 'out_main')}>
                   <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                </div>
             </div>
          </div>
        </div>
      );
    }

    // 4. DATABASE & SEMANTIC (Standard)
    if (node.type === 'database-sink') {
       return (
         <div key={node.id} style={{ transform: `translate(${node.x}px, ${node.y}px)` }} className="absolute z-10 cursor-move" onMouseDown={(e) => handleNodeMouseDown(e, node.id)}>
            <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/80 w-32 relative hover:border-indigo-300 transition-colors">
               <Database size={24} className="text-gray-600 mb-1" />
               <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-5 h-5 bg-green-500 rounded-full border-2 border-white cursor-pointer flex items-center justify-center shadow-sm" onMouseUp={(e) => finishDrawing(e, node.id, 'in_db')}>
                  <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
               </div>
               <span className="text-xs font-bold text-gray-500">Database</span>
            </div>
         </div>
       );
    }
    if (node.type === 'semantic-field') {
      const Icon = node.data.type === 'metric' ? Hash : (node.data.dataType === 'date' ? CalendarIcon : Type);
      return (
        <div key={node.id} style={{ transform: `translate(${node.x}px, ${node.y}px)` }} className="absolute z-20 cursor-move" onMouseDown={(e) => handleNodeMouseDown(e, node.id)}>
           <div className="bg-white border border-blue-200 rounded-lg shadow-md min-w-[180px]">
              <div className="flex justify-between p-2 border-b border-blue-50 bg-blue-50/50 rounded-t-lg">
                 <div className="flex gap-2"><GripVertical size={14} className="text-gray-400"/><span className="text-xs font-bold truncate max-w-[120px]">{node.data.name}</span></div>
                 <button onClick={(e) => deleteNode(e, node.id)}><X size={14} className="text-gray-400 hover:text-red-500"/></button>
              </div>
              <div className="p-2 flex justify-between items-center relative">
                 <div className="w-4 h-4 bg-gray-400 rounded-full -ml-4 border-2 border-white shadow-sm" onMouseUp={(e) => finishDrawing(e, node.id, 'in_field')}></div>
                 <div className="flex gap-1 text-[10px] text-gray-400"><Icon size={12}/> {node.data.dataType || 'Text'}</div>
                 <div className="w-4 h-4 bg-blue-500 rounded-full -mr-4 border-2 border-white cursor-crosshair shadow-sm" onMouseDown={(e) => startDrawing(e, node.id, 'out_field')}></div>
              </div>
           </div>
        </div>
      );
    }
    return null;
  };

  const renderLines = () => {
     return (
        <svg className="absolute left-0 top-0 w-full h-full pointer-events-none z-0 overflow-visible">
           {connections.map(conn => {
              const fromNode = nodes.find(n => n.id === conn.fromNode);
              const toNode = nodes.find(n => n.id === conn.toNode);
              if(!fromNode || !toNode) return null;

              const getOffset = (n: CanvasNode) => {
                 if (n.type === 'widget-source') return { x: 256, y: 50 };
                 if (n.type === 'manual-option' || n.type === 'portfolio-field') return { x: 192, y: 30 };
                 if (n.type === 'semantic-field') return { x: 180, y: 40 };
                 return { x: 0, y: 40 }; 
              };

              const startOff = getOffset(fromNode);
              const startX = fromNode.x + startOff.x; 
              const startY = fromNode.y + startOff.y;
              
              let endX = toNode.x;
              let endY = toNode.y + 40;

              // Maxsus holatlar uchun kirish porti joylashuvi
              if (toNode.type === 'manual-option' || toNode.type === 'portfolio-field') {
                 endX = toNode.x; endY = toNode.y + 30;
              } else if (toNode.type === 'widget-source' && (toNode.data.type === 'checkbox-group' || toNode.data.type === 'profile-main')) {
                 endX = toNode.x; endY = toNode.y + 50;
              }

              const path = `M ${startX} ${startY} C ${startX + 50} ${startY}, ${endX - 50} ${endY}, ${endX} ${endY}`;

              return (
                 <g key={conn.id} className="group pointer-events-auto">
                    <path d={path} stroke="transparent" strokeWidth="20" fill="none" className="cursor-pointer" />
                    <path d={path} stroke="#6366f1" strokeWidth="2" fill="none" />
                    <g className="opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" onClick={(e) => deleteConnection(e, conn.id)}>
                       <circle cx={(startX+endX)/2} cy={(startY+endY)/2} r="9" fill="white" stroke="#ef4444" strokeWidth="1.5" />
                       <text x={(startX+endX)/2} y={(startY+endY)/2} dy="3" textAnchor="middle" fontSize="10" fill="#ef4444" fontWeight="bold">×</text>
                    </g>
                 </g>
              );
           })}
           {drawingLine && (
              <path d={`M ${drawingLine.startX} ${drawingLine.startY} L ${drawingLine.currX} ${drawingLine.currY}`} stroke="#9ca3af" strokeWidth="2" strokeDasharray="5,5" fill="none" />
           )}
        </svg>
     );
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-gray-100">
      <div 
        ref={canvasRef}
        className={`w-full h-full ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        <div 
           style={{ 
             transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
             transformOrigin: '0 0',
             width: '100%', height: '100%',
             backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
             backgroundSize: '24px 24px'
           }}
           className="w-full h-full relative will-change-transform"
        >
           {renderLines()}
           {nodes.map(renderNode)}
        </div>
      </div>
      <div className="absolute bottom-4 left-4 z-50 flex flex-col gap-2 bg-white p-1 rounded-lg shadow-md border border-gray-200">
         <button onClick={() => setView(p => ({...p, scale: p.scale + 0.1}))} className="p-2 hover:bg-gray-100 rounded text-gray-600"><Plus size={16}/></button>
         <button onClick={() => setView({x:0, y:0, scale:1})} className="p-2 hover:bg-gray-100 rounded text-gray-600"><Maximize size={16}/></button>
         <button onClick={() => setView(p => ({...p, scale: Math.max(0.1, p.scale - 0.1)}))} className="p-2 hover:bg-gray-100 rounded text-gray-600"><Minus size={16}/></button>
      </div>
    </div>
  );
};

export default QueryCanvas;