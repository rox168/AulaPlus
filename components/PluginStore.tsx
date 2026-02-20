
import React, { useState } from 'react';
import { Plugin, IntegrationType, PluginCategory, DocumentFile, CalendarEvent } from '../types';
import { Check, Plus, ExternalLink, Download, Video, RefreshCw, FileText, X, Search, Settings, ToggleRight, Loader2, Play } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const CATEGORIES: PluginCategory[] = ['Todas', 'Comunicación', 'Productividad', 'Recursos', 'Utilidades'];

const PluginStore: React.FC = () => {
  const { plugins, togglePlugin, addDocument, addEvent, activeCourseId } = useAppContext();
  
  // State for Marketplace UI
  const [activeAction, setActiveAction] = useState<{ plugin: Plugin, action: 'import' | 'schedule' | 'sync' } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PluginCategory>('Todas');
  const [installingId, setInstallingId] = useState<string | null>(null);
  
  // Simulated Activity Log
  const [recentLogs, setRecentLogs] = useState<string[]>([
      "Microsoft 365: Sincronización completada (hace 5m)",
      "Notion: Página 'Horario' importada (hace 2h)",
  ]);

  // Derived Data
  const filteredPlugins = plugins.filter(plugin => {
      const matchesSearch = plugin.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            plugin.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'Todas' || plugin.category === selectedCategory;
      return matchesSearch && matchesCategory;
  });

  // Mock data for external providers
  const mockDriveFiles = [
    { name: 'Proyecto_Ciencias_Final.pdf', size: '3.2 MB', type: 'pdf' as const },
    { name: 'Notas_Reunion_Padres.docx', size: '0.5 MB', type: 'doc' as const },
    { name: 'Plantilla_Evaluacion.xlsx', size: '1.2 MB', type: 'doc' as const },
    { name: 'Fotos_Excursion.zip', size: '15 MB', type: 'other' as const },
  ];

  // --- Handlers ---

  const handleInstallClick = (id: string, name: string) => {
      setInstallingId(id);
      setTimeout(() => {
          togglePlugin(id);
          setInstallingId(null);
          addLog(`${name}: Instalación finalizada`);
      }, 1500);
  };

  const handleDisconnectClick = (id: string, name: string) => {
      if(window.confirm(`¿Desconectar ${name}? Perderás las funciones automáticas.`)) {
          togglePlugin(id);
          addLog(`${name}: Servicio desconectado`);
      }
  };

  const handleActionClick = (plugin: Plugin, action: 'import' | 'schedule' | 'sync') => {
    setActiveAction({ plugin, action });
  };

  const addLog = (text: string) => {
      setRecentLogs(prev => [text, ...prev].slice(0, 5));
  };

  const handleImportFile = (file: { name: string, size: string, type: 'pdf' | 'doc' | 'other' }) => {
    setProcessing(true);
    setTimeout(() => {
      const newDoc: DocumentFile = {
        id: Date.now().toString(),
        courseId: activeCourseId,
        name: file.name,
        size: file.size,
        type: file.type,
        uploadDate: new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }),
        author: activeAction?.plugin.name 
      };
      addDocument(newDoc);
      setProcessing(false);
      setActiveAction(null);
      addLog(`${activeAction?.plugin.name}: Archivo importado`);
      alert(`Archivo "${file.name}" importado correctamente al Aula Virtual.`);
    }, 1000);
  };

  const handleScheduleZoom = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    const form = e.target as HTMLFormElement;
    const title = (form.elements.namedItem('topic') as HTMLInputElement).value;
    const dateStr = (form.elements.namedItem('date') as HTMLInputElement).value;
    const timeStr = (form.elements.namedItem('time') as HTMLInputElement).value;
    
    const date = new Date(dateStr);

    setTimeout(() => {
      const newEvent: CalendarEvent = {
        id: Date.now().toString(),
        title: `Zoom: ${title}`,
        date: date,
        time: timeStr,
        type: 'class',
        description: 'Enlace generado automáticamente por integración Zoom.'
      };
      addEvent(newEvent);
      setProcessing(false);
      setActiveAction(null);
      addLog(`Zoom: Reunión '${title}' creada`);
      alert(`Clase "${title}" programada y añadida al Calendario.`);
    }, 1000);
  };

  const handleSync = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setActiveAction(null);
      addLog(`${activeAction?.plugin.name}: Sincronización exitosa`);
      alert(`Sincronización con ${activeAction?.plugin.name} completada con éxito.`);
    }, 1500);
  };

  const renderPluginActions = (plugin: Plugin) => {
    // Determine default action based on plugin type
    let actionType: 'import' | 'schedule' | 'sync' | null = null;
    let buttonLabel = 'Configurar';
    let buttonIcon = <Settings size={16} />;

    if (plugin.name === IntegrationType.GOOGLE || plugin.name === IntegrationType.MICROSOFT) {
        actionType = 'import';
        buttonLabel = 'Importar';
        buttonIcon = <Download size={16} />;
    } else if (plugin.name === IntegrationType.ZOOM) {
        actionType = 'schedule';
        buttonLabel = 'Programar';
        buttonIcon = <Video size={16} />;
    } else if (plugin.name === IntegrationType.NOTION || plugin.name === IntegrationType.SLACK) {
        actionType = 'sync';
        buttonLabel = 'Sincronizar';
        buttonIcon = <RefreshCw size={16} />;
    }

    return (
        <div className="flex items-center gap-2 mt-auto pt-4 border-t border-slate-100">
            {plugin.connected ? (
                <>
                    <button 
                        onClick={() => actionType && handleActionClick(plugin, actionType)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
                    >
                        {buttonIcon} {buttonLabel}
                    </button>
                    
                    {/* Toggle Switch Simulation */}
                    <button 
                        onClick={() => handleDisconnectClick(plugin.id, plugin.name)}
                        className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-red-50 hover:text-red-500 transition-colors"
                        title="Desconectar"
                    >
                        <ToggleRight size={24} className="fill-current" />
                    </button>
                </>
            ) : (
                <button
                    onClick={() => handleInstallClick(plugin.id, plugin.name)}
                    disabled={installingId === plugin.id}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white font-bold text-sm rounded-lg hover:bg-slate-700 transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {installingId === plugin.id ? (
                        <>
                            <Loader2 size={16} className="animate-spin" /> Instalando...
                        </>
                    ) : (
                        <>
                            <Plus size={16} /> Conectar
                        </>
                    )}
                </button>
            )}
        </div>
    );
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-fade-in relative">
      
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Marketplace de Integraciones</h1>
          <p className="text-slate-500">Conecta AulaPlus con tus herramientas favoritas.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Buscar apps..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
            </div>
            
            {/* System Status Widget */}
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-xl text-xs font-bold text-emerald-700 whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Sistemas Operativos
            </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden">
          
          {/* Main Grid Area */}
          <div className="flex-1 flex flex-col gap-6 overflow-hidden">
              
              {/* Category Pills */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 shrink-0">
                  {CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
                            selectedCategory === cat 
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                          {cat}
                      </button>
                  ))}
              </div>

              {/* Cards Grid */}
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 pb-10">
                    {filteredPlugins.map((plugin) => (
                      <div 
                        key={plugin.id} 
                        className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 p-6 flex flex-col h-full group"
                      >
                        <div className="flex justify-between items-start mb-4">
                             <div className="w-14 h-14 bg-slate-50 rounded-2xl p-2.5 flex items-center justify-center border border-slate-100 group-hover:border-indigo-100 transition-colors">
                                <img src={plugin.icon} alt={plugin.name} className="w-full h-full object-contain" />
                             </div>
                             {plugin.connected && (
                                <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
                                    <Check size={12} strokeWidth={3} /> Instalado
                                </span>
                             )}
                        </div>
                        
                        <div className="flex-1 mb-4">
                            <h3 className="text-lg font-bold text-slate-800 mb-1">{plugin.name}</h3>
                            <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 mb-3">
                                {plugin.description}
                            </p>
                            
                            <div className="flex flex-wrap gap-2">
                                {plugin.tags?.map(tag => (
                                    <span key={tag} className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                                        tag === 'Premium' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                                        tag === 'Popular' ? 'bg-purple-50 text-purple-600 border-purple-100' :
                                        'bg-slate-50 text-slate-500 border-slate-100'
                                    }`}>
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {renderPluginActions(plugin)}
                      </div>
                    ))}
                    {filteredPlugins.length === 0 && (
                        <div className="col-span-full py-20 text-center text-slate-400">
                            <p>No se encontraron aplicaciones en esta categoría.</p>
                        </div>
                    )}
                  </div>
              </div>
          </div>

          {/* Activity Feed Sidebar */}
          <div className="w-full lg:w-80 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col h-fit lg:h-auto overflow-hidden">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <RefreshCw size={18} className="text-slate-400" /> Actividad Reciente
              </h3>
              <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar lg:max-h-none max-h-40">
                  {recentLogs.map((log, idx) => (
                      <div key={idx} className="flex gap-3 text-sm p-3 bg-slate-50 rounded-xl border border-slate-100 animate-fade-in">
                          <div className="mt-0.5">
                              <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                          </div>
                          <p className="text-slate-600 leading-snug">{log}</p>
                      </div>
                  ))}
                  {recentLogs.length === 0 && (
                      <p className="text-xs text-slate-400 italic text-center">Sin actividad reciente.</p>
                  )}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100">
                  <button className="w-full text-xs font-bold text-slate-500 hover:text-primary hover:bg-slate-50 py-2 rounded-lg transition-colors">
                      Ver historial completo
                  </button>
              </div>
          </div>
      </div>

      {/* ACTION MODALS */}
      {activeAction && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-fade-in-up overflow-hidden border border-white/20">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-3">
                <div className="w-8 h-8 p-1 bg-white rounded-lg border border-slate-200 flex items-center justify-center">
                    <img src={activeAction.plugin.icon} className="w-full h-full object-contain" alt="" />
                </div>
                {activeAction.plugin.name}
              </h3>
              <button onClick={() => setActiveAction(null)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-200 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              {/* IMPORT MODAL */}
              {activeAction.action === 'import' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600 mb-4 bg-blue-50 p-3 rounded-lg border border-blue-100 text-blue-800">
                      Selecciona un archivo de tu nube para añadirlo a los recursos del curso actual.
                  </p>
                  {processing ? (
                     <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                        <Loader2 className="animate-spin mb-3 text-primary" size={32} />
                        <span className="text-sm font-medium">Descargando archivo...</span>
                     </div>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-1">
                        {mockDriveFiles.map((file, idx) => (
                        <button 
                            key={idx}
                            onClick={() => handleImportFile(file)}
                            className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-primary hover:bg-slate-50 transition-all text-left group"
                        >
                            <div className="p-2 bg-white border border-slate-100 rounded-lg text-slate-500 group-hover:text-primary">
                                <FileText size={20} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-slate-700 truncate">{file.name}</p>
                                <p className="text-xs text-slate-400">{file.size} • {file.type.toUpperCase()}</p>
                            </div>
                            <Download size={16} className="text-slate-300 group-hover:text-primary" />
                        </button>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {/* SCHEDULE MODAL */}
              {activeAction.action === 'schedule' && (
                  <form onSubmit={handleScheduleZoom} className="space-y-5">
                      <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100 flex items-start gap-3">
                          <Video className="text-indigo-600 mt-0.5 shrink-0" size={18} />
                          <p className="text-xs text-indigo-800 leading-relaxed">
                              Se generará un enlace único y se enviará por correo a todos los alumnos matriculados.
                          </p>
                      </div>
                      
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Tema de la Clase</label>
                          <input name="topic" type="text" required placeholder="Ej: Repaso Trimestral" className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Fecha</label>
                            <input name="date" type="date" required className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" defaultValue={new Date().toISOString().split('T')[0]} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Hora</label>
                            <input name="time" type="time" required className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" defaultValue="10:00" />
                        </div>
                      </div>

                      <div className="pt-2">
                          <button 
                            type="submit" 
                            disabled={processing}
                            className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 font-bold shadow-lg shadow-blue-200"
                          >
                             {processing ? <Loader2 size={18} className="animate-spin" /> : <Video size={18} />}
                             {processing ? 'Generando...' : 'Crear Reunión'}
                          </button>
                      </div>
                  </form>
              )}

              {/* SYNC MODAL */}
              {activeAction.action === 'sync' && (
                 <div className="text-center py-6">
                    {processing ? (
                        <div className="flex flex-col items-center">
                            <RefreshCw className="animate-spin text-primary mb-4" size={40} />
                            <p className="text-slate-800 font-bold text-lg">Sincronizando datos...</p>
                            <p className="text-sm text-slate-500">Esto puede tardar unos segundos.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-400 border border-slate-100">
                                <RefreshCw size={32} />
                            </div>
                            <p className="text-slate-600 text-sm px-4">
                                Se enviará un resumen de las tareas pendientes y eventos del calendario a <strong>{activeAction.plugin.name}</strong>.
                            </p>
                            <button 
                                onClick={handleSync}
                                className="w-full bg-slate-800 text-white py-3 rounded-xl hover:bg-slate-700 transition-colors font-bold shadow-lg"
                            >
                                Iniciar Sincronización
                            </button>
                        </div>
                    )}
                 </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PluginStore;
