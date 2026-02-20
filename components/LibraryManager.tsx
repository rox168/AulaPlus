
import React, { useState, useRef, useMemo } from 'react';
import { 
  Folder, FileText, Image, Film, File, MoreVertical, 
  Search, UploadCloud, ChevronRight, Home, Eye, EyeOff, 
  Trash2, Download, Tag, Plus, Filter, CornerLeftUp
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { LibraryItem, FileType } from '../types';

const LibraryManager: React.FC = () => {
  const { library, addLibraryItem, removeLibraryItem, toggleLibraryItemVisibility } = useAppContext();
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Navigation Logic ---
  const getCurrentFolder = () => library.find(item => item.id === currentFolderId);
  
  const getBreadcrumbs = () => {
    const crumbs = [];
    let current = getCurrentFolder();
    while (current) {
      crumbs.unshift(current);
      current = library.find(item => item.id === current?.parentId);
    }
    return [{ id: null, name: 'Raíz', type: 'folder' } as any, ...crumbs];
  };

  const handleFolderClick = (id: string) => {
    setCurrentFolderId(id);
    setSelectedTag(null); // Clear tag filter when navigating folders
    setSearchTerm('');
  };

  const navigateUp = () => {
    const current = getCurrentFolder();
    setCurrentFolderId(current?.parentId || null);
  };

  // --- Drag & Drop Handlers ---
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFileUpload(e.dataTransfer.files[0]);
    }
  };

  // --- Filtering & Data ---
  
  // Extract all unique tags
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    library.forEach(item => item.tags?.forEach(tag => tags.add(tag)));
    return Array.from(tags).sort();
  }, [library]);

  const currentItems = library.filter(item => {
    // 1. Tag Filter (Overrides Folder View)
    if (selectedTag) {
        return item.tags?.includes(selectedTag);
    }

    // 2. Search Filter (Overrides Folder View)
    if (searchTerm) {
      const matchesName = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesTags = item.tags?.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesName || matchesTags;
    }

    // 3. Default Folder View
    return item.parentId === currentFolderId;
  });

  const sortedItems = [...currentItems].sort((a, b) => {
    // Folders first
    if (a.type === 'folder' && b.type !== 'folder') return -1;
    if (a.type !== 'folder' && b.type === 'folder') return 1;
    return a.name.localeCompare(b.name);
  });

  // --- Actions ---
  
  const processFileUpload = (file: File) => {
      setIsUploading(true);
      
      // Simulating network delay
      setTimeout(() => {
        const newItem: LibraryItem = {
          id: Date.now().toString(),
          parentId: currentFolderId,
          name: file.name,
          type: mapMimeType(file.type),
          size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
          uploadDate: new Date(),
          isPublic: false,
          tags: []
        };
        addLibraryItem(newItem);
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }, 1500);
  };

  const handleUploadClick = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFileUpload(e.target.files[0]);
    }
  };

  const handleCreateFolder = () => {
    const name = prompt("Nombre de la nueva carpeta:");
    if (name) {
      const newFolder: LibraryItem = {
        id: Date.now().toString(),
        parentId: currentFolderId,
        name,
        type: 'folder',
        uploadDate: new Date(),
        isPublic: false, // Default private
        tags: []
      };
      addLibraryItem(newFolder);
    }
  };

  const mapMimeType = (mime: string): FileType => {
    if (mime.includes('pdf')) return 'pdf';
    if (mime.includes('image')) return 'img';
    if (mime.includes('video')) return 'video';
    if (mime.includes('presentation') || mime.includes('powerpoint')) return 'ppt';
    if (mime.includes('word') || mime.includes('document')) return 'doc';
    return 'other';
  };

  const getFileIcon = (type: FileType) => {
    switch (type) {
      case 'folder': return <Folder className="text-yellow-400 fill-yellow-100" size={24} />;
      case 'pdf': return <FileText className="text-red-500" size={24} />;
      case 'doc': return <FileText className="text-blue-500" size={24} />;
      case 'ppt': return <FileText className="text-orange-500" size={24} />;
      case 'img': return <Image className="text-purple-500" size={24} />;
      case 'video': return <Film className="text-pink-500" size={24} />;
      default: return <File className="text-slate-400" size={24} />;
    }
  };

  return (
    <div className="h-full flex flex-col md:flex-row gap-6 animate-fade-in" onDragEnter={handleDrag}>
      
      {/* Sidebar Filters */}
      <div className="w-full md:w-64 flex-shrink-0 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Folder size={20} className="text-primary"/> Estructura
              </h2>
              <div className="space-y-1">
                  <button 
                    onClick={() => { setCurrentFolderId(null); setSelectedTag(null); setSearchTerm(''); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${currentFolderId === null && !selectedTag && !searchTerm ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
                  >
                      <Home size={16} /> Biblioteca Raíz
                  </button>
              </div>

              <div className="mt-6">
                  <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider mb-3 px-2">Etiquetas</h3>
                  <div className="flex flex-wrap gap-2">
                      {allTags.map(tag => (
                          <button
                            key={tag}
                            onClick={() => { setSelectedTag(selectedTag === tag ? null : tag); setSearchTerm(''); }}
                            className={`text-xs px-2.5 py-1 rounded-full border transition-all ${selectedTag === tag ? 'bg-indigo-100 text-indigo-700 border-indigo-200 font-bold' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}
                          >
                              {tag}
                          </button>
                      ))}
                      {allTags.length === 0 && <span className="text-xs text-slate-400 italic px-2">Sin etiquetas</span>}
                  </div>
              </div>
          </div>

          {/* Quick Upload Stats or Info */}
          <div className="bg-indigo-600 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
              <div className="relative z-10">
                  <h3 className="font-bold mb-1">Almacenamiento</h3>
                  <p className="text-indigo-100 text-xs mb-3">Uso estimado del drive</p>
                  <div className="w-full bg-indigo-900/30 rounded-full h-1.5 mb-2">
                      <div className="bg-white/80 h-1.5 rounded-full" style={{width: '35%'}}></div>
                  </div>
                  <p className="text-xs text-indigo-200 text-right">3.5 GB / 10 GB</p>
              </div>
              <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
          </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col space-y-4">
          
          {/* Top Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex-1 w-full sm:w-auto relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                      type="text" 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar por nombre o etiqueta..." 
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-white transition-colors"
                  />
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                  <button 
                      onClick={handleCreateFolder}
                      className="flex-1 sm:flex-none justify-center px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl flex items-center gap-2 font-bold text-sm transition-colors"
                  >
                      <Folder size={18} /> <span className="hidden sm:inline">Nueva Carpeta</span>
                  </button>
                  <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 sm:flex-none justify-center px-4 py-2.5 bg-primary hover:bg-indigo-700 text-white rounded-xl flex items-center gap-2 font-bold text-sm transition-colors shadow-lg shadow-indigo-200"
                  >
                      <UploadCloud size={18} /> <span className="hidden sm:inline">Subir Archivo</span>
                  </button>
                  <input type="file" ref={fileInputRef} className="hidden" onChange={handleUploadClick} />
              </div>
          </div>

          {/* Explorer Area with Drop Zone */}
          <div 
            className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden relative"
            onDragEnter={handleDrag} 
            onDragLeave={handleDrag} 
            onDragOver={handleDrag} 
            onDrop={handleDrop}
          >
             {/* Drag Overlay */}
             {dragActive && (
                 <div className="absolute inset-0 bg-indigo-50/90 z-50 border-4 border-dashed border-primary flex flex-col items-center justify-center pointer-events-none animate-fade-in">
                     <UploadCloud size={64} className="text-primary mb-4 animate-bounce" />
                     <h3 className="text-2xl font-bold text-slate-700">Sueltalo aquí para subir</h3>
                 </div>
             )}

             {isUploading && (
               <div className="absolute top-0 left-0 w-full h-1 bg-slate-100 z-20">
                  <div className="h-full bg-primary animate-pulse w-1/3"></div>
               </div>
             )}

             {/* Breadcrumbs */}
             <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2 text-sm overflow-x-auto no-scrollbar">
                {getBreadcrumbs().map((crumb, idx, arr) => (
                   <React.Fragment key={crumb.id || 'root'}>
                      <button 
                        onClick={() => handleFolderClick(crumb.id)}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-100 whitespace-nowrap transition-colors ${
                           idx === arr.length - 1 ? 'font-bold text-slate-800' : 'text-slate-500'
                        }`}
                      >
                         {idx === 0 && <Home size={14} />}
                         {crumb.name}
                      </button>
                      {idx < arr.length - 1 && <ChevronRight size={14} className="text-slate-300 flex-shrink-0" />}
                   </React.Fragment>
                ))}
             </div>

             {/* File Grid */}
             <div className="flex-1 overflow-y-auto p-2">
                {sortedItems.length === 0 ? (
                   <div className="flex flex-col items-center justify-center h-full text-slate-400 pb-20">
                       <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-4 border-2 border-dashed border-slate-200">
                          <Folder size={40} className="opacity-20" />
                       </div>
                       <p className="font-medium">Carpeta vacía</p>
                       <p className="text-xs mt-1">Arrastra archivos aquí o usa el botón subir</p>
                   </div>
                ) : (
                   <div className="grid grid-cols-1">
                      {/* Header Row */}
                      <div className="grid grid-cols-12 gap-4 px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50">
                          <div className="col-span-6">Nombre</div>
                          <div className="col-span-3 hidden md:block">Etiquetas</div>
                          <div className="col-span-2 hidden sm:block">Fecha</div>
                          <div className="col-span-3 sm:col-span-1 text-right">Acciones</div>
                      </div>

                      {/* Items */}
                      {sortedItems.map(item => (
                         <div 
                            key={item.id} 
                            className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-slate-50 transition-colors group cursor-default border-b border-slate-50 last:border-0"
                         >
                            <div 
                               className="col-span-6 flex items-center gap-4 cursor-pointer"
                               onClick={() => item.type === 'folder' && handleFolderClick(item.id)}
                            >
                               <div className="flex-shrink-0 transition-transform group-hover:scale-110">{getFileIcon(item.type)}</div>
                               <div className="min-w-0">
                                  <p className="font-bold text-slate-700 truncate text-sm">{item.name}</p>
                                  <div className="flex gap-2 text-[10px] text-slate-400 sm:hidden">
                                     <span>{item.size || '--'}</span>
                                  </div>
                               </div>
                            </div>
                            
                            <div className="col-span-3 hidden md:flex items-center gap-1 flex-wrap">
                               {item.tags && item.tags.length > 0 ? (
                                   item.tags.map(tag => (
                                     <span key={tag} className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full border border-slate-200 font-medium">
                                         {tag}
                                     </span>
                                   ))
                               ) : (
                                   <span className="text-[10px] text-slate-300 italic opacity-0 group-hover:opacity-100 transition-opacity">Sin etiquetas</span>
                               )}
                            </div>

                            <div className="col-span-2 hidden sm:block text-sm text-slate-500">
                               {item.uploadDate.toLocaleDateString()}
                            </div>
                            
                            <div className="col-span-3 sm:col-span-1 flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                               <button 
                                  onClick={() => toggleLibraryItemVisibility(item.id)}
                                  title={item.isPublic ? "Hacer Privado" : "Hacer Público"}
                                  className={`p-2 rounded-lg transition-colors ${item.isPublic ? 'text-emerald-500 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-200'}`}
                               >
                                  {item.isPublic ? <Eye size={16} /> : <EyeOff size={16} />}
                               </button>
                               <button 
                                  title="Descargar"
                                  className="p-2 text-slate-400 hover:text-primary hover:bg-indigo-50 rounded-lg"
                               >
                                  <Download size={16} />
                               </button>
                               <button 
                                  onClick={() => removeLibraryItem(item.id)} 
                                  title="Eliminar"
                                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                               >
                                  <Trash2 size={16} />
                               </button>
                            </div>
                         </div>
                      ))}
                   </div>
                )}
             </div>
          </div>
      </div>
    </div>
  );
};

export default LibraryManager;
