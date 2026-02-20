
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, Filter, MoreVertical, Mail, Sparkles, X, FileText, TrendingUp, TrendingDown, Calendar, GraduationCap, Save, UserPlus, Trash2, Edit, Book, Phone, Clock, PlusCircle, Table, LayoutGrid, Upload, Users, Check, ChevronDown, Loader2, BarChart3 } from 'lucide-react';
import { Student } from '../types';
import { useAppContext } from '../context/AppContext';
import StudentProfile from './StudentProfile';
import { generateAIResponse } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

const StudentList: React.FC = () => {
  const { students, addStudent, importStudents, removeStudent, updateStudent } = useAppContext();
  const { studentId } = useParams(); // Deep linking support
  const navigate = useNavigate();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [quickEditMode, setQuickEditMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Filter States
  const [selectedGrade, setSelectedGrade] = useState<string>('Todas');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  // Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Student>>({
    name: '', email: '', grade: '', parentContact: '', groups: []
  });

  // Handle Deep Linking - If URL has studentId, show profile
  const selectedStudentProfile = useMemo(() => 
    studentId ? students.find(s => s.id === studentId) : null
  , [studentId, students]);

  const handleCloseProfile = () => {
    navigate('/students'); // Remove ID from URL to close
  };

  const handleOpenProfile = (student: Student) => {
    navigate(`/students/${student.id}`);
  };

  // Extract unique grades from students - Memoized
  const uniqueGrades = useMemo(() => 
    ['Todas', ...Array.from(new Set(students.map(s => s.grade))).sort()]
  , [students]);

  // Optimized Filtering
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchesText = 
          s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.grade.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.groups?.some(g => g.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesGrade = selectedGrade === 'Todas' || s.grade === selectedGrade;

      return matchesText && matchesGrade;
    });
  }, [students, searchTerm, selectedGrade]);

  const getPerformanceColor = (score: number) => {
    if (score >= 90) return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    if (score >= 70) return 'text-blue-600 bg-blue-50 border-blue-100';
    if (score >= 50) return 'text-yellow-600 bg-yellow-50 border-yellow-100';
    return 'text-red-600 bg-red-50 border-red-100';
  };

  // --- Handlers ---

  const handleAnalyzePerformance = async () => {
    setIsAnalyzing(true);
    
    // Prepare concise data for AI context
    const studentData = students.map(s => ({
        n: s.name,
        g: s.grade,
        p: s.performance,
        a: s.attendance
    }));

    const prompt = `Actúa como un analista de datos educativos senior.
    Analiza la siguiente lista de alumnos (Formato: n=nombre, g=grado, p=rendimiento(0-100), a=asistencia(%)).
    Datos: ${JSON.stringify(studentData)}

    Genera un informe ejecutivo en Markdown que incluya:
    1. **Resumen General**: Estado de salud académica global.
    2. **Patrones Detectados**: ¿Hay correlación entre asistencia y notas? ¿Qué clase tiene peor rendimiento?
    3. **Alerta de Riesgo**: Lista bullet-point de alumnos críticos (Rendimiento < 60 O Asistencia < 75) con la razón.
    4. **Recomendaciones Estratégicas**: 3 acciones concretas para el profesor.
    
    Sé directo, profesional y empático.`;

    try {
        const result = await generateAIResponse(prompt);
        setAnalysisResult(result);
    } catch (error) {
        setAnalysisResult("Error al generar el análisis. Por favor, verifica tu conexión.");
    } finally {
        setIsAnalyzing(false);
    }
  };

  const handleOpenAddModal = () => {
      setFormData({ name: '', email: '', grade: '', parentContact: '', groups: [] });
      setIsEditing(false);
      setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (student: Student) => {
      setFormData({ 
          id: student.id,
          name: student.name, 
          email: student.email, 
          grade: student.grade, 
          parentContact: student.parentContact,
          groups: student.groups || []
      });
      setIsEditing(true);
      setIsFormModalOpen(true);
  };

  const handleBulkImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        // Simulating parsing delay
        const file = e.target.files[0];
        if (confirm(`¿Importar alumnos desde "${file.name}"? Esto añadirá datos de ejemplo.`)) {
            const mockImported: Student[] = [
                { id: `imp_${Date.now()}_1`, name: 'Javier Sola', grade: '3º ESO A', attendance: 95, performance: 88, email: 'javier@edu.com', parentContact: '600123123', avatar: 'https://ui-avatars.com/api/?name=Javier+Sola', groups: ['Debate'] },
                { id: `imp_${Date.now()}_2`, name: 'Marina Valls', grade: '3º ESO A', attendance: 82, performance: 65, email: 'marina@edu.com', parentContact: '600123124', avatar: 'https://ui-avatars.com/api/?name=Marina+Valls', groups: ['Teatro'] },
            ];
            importStudents(mockImported);
        }
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.grade) return;

    if (isEditing && formData.id) {
        updateStudent(formData.id, formData);
    } else {
        const newStudent: Student = {
            id: Date.now().toString(),
            name: formData.name,
            email: formData.email || `${formData.name.toLowerCase().replace(' ', '.')}@edu.com`,
            grade: formData.grade,
            parentContact: formData.parentContact || 'No registrado',
            attendance: 100,
            performance: 100,
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=random`,
            strengths: [],
            weaknesses: [],
            notes: [],
            groups: formData.groups
        };
        addStudent(newStudent);
    }
    setIsFormModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar a este alumno? Esta acción no se puede deshacer.')) {
        removeStudent(id);
    }
  };

  return (
    <div className="space-y-6 relative pb-10">
      {/* Header Section */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Mis Alumnos</h1>
          <p className="text-slate-500">Gestión de {students.length} alumnos matriculados</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full xl:w-auto">
            <button 
                onClick={handleAnalyzePerformance}
                disabled={isAnalyzing}
                className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold py-2 px-4 rounded-lg transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
                {isAnalyzing ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                <span className="hidden sm:inline">{isAnalyzing ? 'Analizando...' : 'Analizar Rendimiento IA'}</span>
            </button>

            <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium py-2 px-4 rounded-lg transition-colors shadow-sm flex items-center gap-2"
            >
                <Upload size={18} />
                <span className="hidden sm:inline">Importar CSV</span>
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept=".csv,.xlsx" onChange={handleBulkImport} />

            <button 
                onClick={(e) => { e.stopPropagation(); handleOpenAddModal(); }}
                className="bg-white border border-indigo-100 text-indigo-600 hover:bg-indigo-50 font-medium py-2 px-4 rounded-lg transition-colors shadow-sm flex items-center gap-2"
            >
                <UserPlus size={18} />
                <span className="hidden sm:inline">Nuevo Alumno</span>
            </button>
        </div>
      </div>

      {/* Filters & View Toggle */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 flex flex-col sm:flex-row gap-4 justify-between items-center z-10 relative">
        <div className="flex gap-4 w-full sm:max-w-2xl">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Buscar por nombre, email o grupo..." 
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            
            {/* Filter Dropdown */}
            <div className="relative">
                <button 
                    onClick={() => setIsFilterOpen(!isFilterOpen)}
                    className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm transition-colors font-medium whitespace-nowrap ${selectedGrade !== 'Todas' || isFilterOpen ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                    <Filter size={18} />
                    {selectedGrade === 'Todas' ? 'Filtrar por Clase' : selectedGrade}
                    <ChevronDown size={14} className={`ml-1 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
                </button>

                {isFilterOpen && (
                    <>
                        <div className="fixed inset-0 z-10" onClick={() => setIsFilterOpen(false)}></div>
                        <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 p-2 z-20 animate-fade-in-up">
                            <h4 className="font-bold text-slate-400 text-[10px] uppercase tracking-wider px-3 py-2">Seleccionar Clase</h4>
                            <div className="space-y-1 max-h-60 overflow-y-auto custom-scrollbar">
                                {uniqueGrades.map(grade => (
                                    <button 
                                        key={grade}
                                        onClick={() => { setSelectedGrade(grade); setIsFilterOpen(false); }}
                                        className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between group transition-colors ${selectedGrade === grade ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
                                    >
                                        {grade}
                                        {selectedGrade === grade && <Check size={14} />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
        
        <div className="flex items-center gap-3">
             {viewMode === 'table' && (
                 <button 
                    onClick={() => setQuickEditMode(!quickEditMode)}
                    className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full transition-colors ${quickEditMode ? 'bg-amber-100 text-amber-700 ring-1 ring-amber-200' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                 >
                    {quickEditMode ? <Check size={14} /> : <Edit size={14} />}
                    {quickEditMode ? 'Terminar' : 'Editar'}
                 </button>
             )}
            <div className="flex bg-slate-100 p-1 rounded-lg">
                <button 
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                    title="Vista Cuadrícula"
                >
                    <LayoutGrid size={18} />
                </button>
                <button 
                    onClick={() => setViewMode('table')}
                    className={`p-1.5 rounded-md transition-all ${viewMode === 'table' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                    title="Vista Lista"
                >
                    <Table size={18} />
                </button>
            </div>
        </div>
      </div>

      {/* RESULTS SUMMARY */}
      <div className="flex items-center gap-2 text-xs text-slate-500 px-1">
         <span>Mostrando {filteredStudents.length} alumnos</span>
         {selectedGrade !== 'Todas' && (
             <span className="flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                 Filtro: {selectedGrade} 
                 <button onClick={() => setSelectedGrade('Todas')} className="hover:text-indigo-900"><X size={10}/></button>
             </span>
         )}
      </div>

      {/* TABLE VIEW */}
      {viewMode === 'table' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                      <tr>
                          <th className="px-6 py-4">Alumno</th>
                          <th className="px-6 py-4">Grupo/Clase</th>
                          <th className="px-6 py-4 text-center w-32">Rendimiento</th>
                          <th className="px-6 py-4 text-center w-32">Asistencia</th>
                          <th className="px-6 py-4 text-right">Acciones</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                      {filteredStudents.length === 0 ? (
                          <tr>
                              <td colSpan={5} className="px-6 py-10 text-center text-slate-400">
                                  No se encontraron alumnos con los filtros actuales.
                              </td>
                          </tr>
                      ) : (
                        filteredStudents.map(student => (
                          <tr key={student.id} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => !quickEditMode && handleOpenProfile(student)}>
                              <td className="px-6 py-3">
                                  <div className="flex items-center gap-3">
                                      <img src={student.avatar} alt="" className="w-8 h-8 rounded-full" />
                                      <div>
                                          <p className="font-bold text-slate-800 hover:text-primary transition-colors">{student.name}</p>
                                          <p className="text-xs text-slate-500">{student.email}</p>
                                      </div>
                                  </div>
                              </td>
                              <td className="px-6 py-3">
                                  <span className="block text-slate-700">{student.grade}</span>
                                  {student.groups?.length ? (
                                      <div className="flex gap-1 mt-1 flex-wrap">
                                          {student.groups.map(g => (
                                              <span key={g} className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[10px] border border-indigo-100 whitespace-nowrap">{g}</span>
                                          ))}
                                      </div>
                                  ) : null}
                              </td>
                              <td className="px-6 py-3 text-center">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold border ${getPerformanceColor(student.performance)}`}>
                                        {student.performance}%
                                    </span>
                              </td>
                              <td className="px-6 py-3 text-center">
                                    <span className="text-slate-600 font-medium">{student.attendance}%</span>
                              </td>
                              <td className="px-6 py-3 text-right">
                                  <div className="flex justify-end gap-1">
                                    <button onClick={(e) => { e.stopPropagation(); handleOpenEditModal(student); }} className="p-1.5 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-600">
                                        <Edit size={16} />
                                    </button>
                                    <button onClick={(e) => { e.stopPropagation(); handleDelete(student.id); }} className="p-1.5 hover:bg-red-50 rounded text-slate-400 hover:text-red-500">
                                        <Trash2 size={16} />
                                    </button>
                                  </div>
                              </td>
                          </tr>
                        ))
                      )}
                  </tbody>
              </table>
              </div>
          </div>
      )}

      {/* GRID VIEW */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredStudents.map((student) => (
            <div key={student.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 group flex flex-col relative" onClick={() => handleOpenProfile(student)}>
                <div className="p-5 flex items-start justify-between cursor-pointer">
                    <div className="flex items-center gap-4">
                        <img src={student.avatar} alt={student.name} className="w-14 h-14 rounded-full border-2 border-white shadow-sm object-cover" />
                        <div>
                        <h3 className="font-bold text-slate-800 text-lg leading-tight group-hover:text-primary transition-colors">{student.name}</h3>
                        <p className="text-sm text-slate-500">{student.grade}</p>
                        </div>
                    </div>
                </div>
                {/* Stats Row */}
                <div className="px-5 py-3 border-t border-b border-slate-50 grid grid-cols-2 divide-x divide-slate-50 bg-slate-50/30">
                    <div className="pr-4">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-slate-500 flex items-center gap-1"><GraduationCap size={14} /> Nota</span>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${getPerformanceColor(student.performance)}`}>{student.performance}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                        <div className={`h-1.5 rounded-full ${student.performance >= 70 ? 'bg-emerald-500' : 'bg-yellow-500'}`} style={{ width: `${student.performance}%` }}></div>
                        </div>
                    </div>
                    <div className="pl-4">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-slate-500 flex items-center gap-1"><Calendar size={14} /> Asistencia</span>
                            <span className="text-xs font-bold text-slate-700">{student.attendance}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                            <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${student.attendance}%` }}></div>
                        </div>
                    </div>
                </div>
            </div>
            ))}
            {filteredStudents.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-400">
                    <Users size={48} className="mx-auto mb-3 opacity-20" />
                    <p>No se encontraron alumnos.</p>
                </div>
            )}
        </div>
      )}

      {/* Analysis Modal */}
      {analysisResult && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col animate-fade-in-up border border-white/20">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-violet-50 to-indigo-50 rounded-t-3xl">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-200">
                            <BarChart3 size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 text-lg">Análisis de Rendimiento IA</h3>
                            <p className="text-xs text-slate-500">Reporte generado por AulaPlus Copilot</p>
                        </div>
                    </div>
                    <button onClick={() => setAnalysisResult(null)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-white rounded-xl transition-colors">
                        <X size={20} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-white">
                    <div className="prose prose-slate prose-sm max-w-none prose-headings:text-indigo-800 prose-strong:text-slate-700">
                        <ReactMarkdown>{analysisResult}</ReactMarkdown>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-3xl text-right">
                    <button onClick={() => setAnalysisResult(null)} className="px-6 py-2 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-700 transition-colors text-sm">
                        Cerrar Informe
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Add/Edit Student Modal */}
      {isFormModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">{isEditing ? 'Editar Perfil del Alumno' : 'Matricular Nuevo Alumno'}</h3>
              <button onClick={() => setIsFormModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nombre Completo</label>
                    <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm" placeholder="Ej. María García" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Clase / Grupo</label>
                    <select required value={formData.grade} onChange={(e) => setFormData({...formData, grade: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white text-sm">
                        <option value="">Seleccionar...</option>
                        {uniqueGrades.filter(g => g !== 'Todas').map(g => (
                            <option key={g} value={g}>{g}</option>
                        ))}
                    </select>
                  </div>
                  <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Equipos / Proyectos</label>
                     <input type="text" value={formData.groups?.join(', ')} onChange={(e) => setFormData({...formData, groups: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm" placeholder="Ej. Debate, Teatro" />
                  </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Correo Electrónico</label>
                <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm" placeholder="Ej. maria@edu.com" />
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 mt-4">
                <button type="button" onClick={() => setIsFormModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors text-sm">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white hover:bg-indigo-700 rounded-lg font-medium shadow-sm flex items-center gap-2 text-sm"><Save size={16} /> {isEditing ? 'Guardar Cambios' : 'Matricular'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW ROBUST PROFILE COMPONENT */}
      {selectedStudentProfile && (
        <StudentProfile 
            student={selectedStudentProfile} 
            onClose={handleCloseProfile}
        />
      )}
    </div>
  );
};

export default StudentList;
