
import React, { useState, useEffect } from 'react';
import { Student, StudentNote } from '../types';
import { 
  X, Mail, Phone, MapPin, Calendar, Book, Award, Activity, 
  FileText, Plus, Clock, ChevronRight, Edit3, Trash2,
  TrendingUp, AlertCircle, CheckCircle, Download, File, Paperclip,
  Sparkles, Loader2, Copy, Check, Save, ExternalLink, Zap, Target, Star, Send
} from 'lucide-react';
import { generateStudentReport } from '../services/geminiService';
import { useAppContext } from '../context/AppContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';

interface StudentProfileProps {
  student: Student;
  onClose: () => void;
}

// Mock historical data for the chart
const mockPerformanceData = [
  { month: 'Sep', score: 65 },
  { month: 'Oct', score: 72 },
  { month: 'Nov', score: 68 },
  { month: 'Dic', score: 85 },
  { month: 'Ene', score: 82 },
  { month: 'Feb', score: 90 },
];

const SUGGESTED_STRENGTHS = ['Liderazgo', 'Creatividad', 'Pensamiento Crítico', 'Trabajo en Equipo', 'Oratoria', 'Matemáticas', 'Arte', 'Empatía', 'Resolución de Problemas', 'Memoria'];
const SUGGESTED_WEAKNESSES = ['Puntualidad', 'Ortografía', 'Concentración', 'Participación', 'Gestión del Tiempo', 'Organización', 'Caligrafía', 'Interés'];

const LEGAL_DISCLAIMER = `
---
> **Aviso Legal:** Este informe ha sido elaborado asistido por inteligencia artificial basándose **exclusivamente en los datos académicos y observaciones proporcionados por el docente**. Su finalidad es **meramente informativa** y orientativa para las familias. Todo el contenido ha sido **revisado y supervisado por el profesor responsable** antes de su emisión. No constituye un documento oficial administrativo ni un diagnóstico clínico.
`;

const StudentProfile: React.FC<StudentProfileProps> = ({ student, onClose }) => {
  const { updateStudent, courses, tasks, grades, setActiveCourse } = useAppContext();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'academic' | 'log' | 'files'>('overview');
  const [newNote, setNewNote] = useState('');
  
  // Edit Profile State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editFormData, setEditFormData] = useState<Partial<Student>>({});

  // Skill Editing State
  const [skillInputMode, setSkillInputMode] = useState<'strength' | 'weakness' | null>(null);
  const [newSkillText, setNewSkillText] = useState('');

  // AI Report State
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportContent, setReportContent] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Email Sending State
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSentSuccess, setEmailSentSuccess] = useState(false);

  // Initialize edit form when student changes
  useEffect(() => {
    setEditFormData({
        name: student.name,
        grade: student.grade,
        email: student.email,
        parentContact: student.parentContact,
        avatar: student.avatar
    });
  }, [student]);

  // -- Handlers --

  const handleUpdateField = (field: keyof Student, value: any) => {
    updateStudent(student.id, { [field]: value });
  };

  const handleStartEdit = () => {
    setEditFormData({
        name: student.name,
        grade: student.grade,
        email: student.email,
        parentContact: student.parentContact,
        avatar: student.avatar
    });
    setIsEditingProfile(true);
  };

  const handleSaveProfile = () => {
    if (editFormData.name && editFormData.name.trim() !== '') {
        updateStudent(student.id, editFormData);
        setIsEditingProfile(false);
    } else {
        alert("El nombre del alumno no puede estar vacío.");
    }
  };

  const handleCancelEdit = () => {
    setIsEditingProfile(false);
    // Reset form is handled by useEffect on next render or explicitly here if needed
    setEditFormData({
        name: student.name,
        grade: student.grade,
        email: student.email,
        parentContact: student.parentContact,
        avatar: student.avatar
    });
  };

  // Skills Handlers
  const addSkill = (type: 'strength' | 'weakness', text: string) => {
      const cleanText = text.trim();
      if (!cleanText) return;

      if (type === 'strength') {
          const current = student.strengths || [];
          if (!current.includes(cleanText)) {
              handleUpdateField('strengths', [...current, cleanText]);
          }
      } else {
          const current = student.weaknesses || [];
          if (!current.includes(cleanText)) {
              handleUpdateField('weaknesses', [...current, cleanText]);
          }
      }
      setNewSkillText('');
      setSkillInputMode(null);
  };

  const removeSkill = (type: 'strength' | 'weakness', text: string) => {
      if (type === 'strength') {
          handleUpdateField('strengths', (student.strengths || []).filter(s => s !== text));
      } else {
          handleUpdateField('weaknesses', (student.weaknesses || []).filter(w => w !== text));
      }
  };

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    const note: StudentNote = {
      id: Date.now().toString(),
      date: new Date(),
      text: newNote,
      category: 'academic',
      author: 'Prof. García'
    };
    const updatedNotes = [note, ...(student.notes || [])];
    updateStudent(student.id, { notes: updatedNotes });
    setNewNote('');
  };

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    try {
      const report = await generateStudentReport(student.name, {
        performance: student.performance,
        attendance: student.attendance,
        strengths: student.strengths,
        weaknesses: student.weaknesses
      });
      // Append the legal disclaimer to the generated content
      setReportContent(report + LEGAL_DISCLAIMER);
      setShowReportModal(true);
      setEmailSentSuccess(false); // Reset email state on new report
    } catch (error) {
      alert("Error al generar el informe. Por favor, verifica tu conexión o API Key.");
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleCopyReport = () => {
    if (reportContent) {
      navigator.clipboard.writeText(reportContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSendEmail = () => {
    setIsSendingEmail(true);
    
    // Simulate API delay for sending email
    setTimeout(() => {
        setIsSendingEmail(false);
        setEmailSentSuccess(true);
        
        // Try to open system mail client as a "real" action
        const subject = `Informe de Progreso: ${student.name}`;
        
        // Clean Markdown for email body (plain text compatibility)
        let emailBody = reportContent || '';
        // Remove bolding characters (**text**)
        emailBody = emailBody.replace(/\*\*/g, '').replace(/__/g, '');
        // Remove headers markers (### )
        emailBody = emailBody.replace(/###\s/g, '').replace(/##\s/g, '');
        // Remove blockquote markers (> )
        emailBody = emailBody.replace(/>\s/g, '');
        
        // Ensure disclaimer is present in plain text format if Markdown stripping removed too much context
        if (!emailBody.includes("Aviso Legal:")) {
             emailBody += "\n\n---\nAviso Legal: Este informe ha sido elaborado asistido por inteligencia artificial basándose exclusivamente en los datos académicos y observaciones proporcionados por el docente. Su finalidad es meramente informativa y orientativa para las familias. Todo el contenido ha sido revisado y supervisado por el profesor responsable antes de su emisión. No constituye un documento oficial administrativo ni un diagnóstico clínico.";
        }

        const body = encodeURIComponent(emailBody);
        
        // Construct a mailto link (limitations apply on length, but works for demos)
        window.location.href = `mailto:padres@ejemplo.com?subject=${encodeURIComponent(subject)}&body=${body}`;

        setTimeout(() => setEmailSentSuccess(false), 5000);
    }, 1500);
  };

  const handleNavigateToGradebook = (courseId: string) => {
    setActiveCourse(courseId);
    onClose();
    navigate('/gradebook', { state: { filterName: student.name } });
  };

  // -- Renders --

  const renderOverview = () => (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 animate-fade-in">
      {/* Stats Column */}
      <div className="space-y-8">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity transform scale-150">
             <Activity size={180} className="text-primary" />
          </div>
          <h3 className="font-bold text-slate-700 mb-6 flex items-center gap-3 relative z-10 text-lg">
            <Activity size={20} className="text-primary"/> Rendimiento Global
          </h3>
          <div className="flex items-baseline gap-3 mb-4 relative z-10">
            <span className={`text-6xl font-bold tracking-tighter ${student.performance > 70 ? 'text-slate-800' : 'text-amber-600'}`}>
                {student.performance}
            </span>
            <span className="text-lg text-slate-400 font-medium">/ 100</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-4 mb-6 relative z-10 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${student.performance > 80 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : student.performance > 60 ? 'bg-gradient-to-r from-blue-500 to-indigo-500' : 'bg-gradient-to-r from-amber-500 to-orange-500'}`} 
              style={{width: `${student.performance}%`}}
            ></div>
          </div>
          <p className="text-sm text-slate-500 relative z-10 leading-relaxed">
            {student.performance > 80 ? '🚀 Rendimiento excelente. El alumno demuestra un dominio sólido de las materias.' : student.performance > 60 ? '👍 Buen progreso general, aunque existen áreas específicas con margen de mejora.' : '⚠️ Se requiere atención. El rendimiento está por debajo de lo esperado.'}
          </p>
        </div>

        {/* Enhanced Skills Section */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col gap-6">
          
          {/* Strengths Section */}
          <div>
            <div className="flex justify-between items-center mb-4">
               <h3 className="font-bold text-slate-700 flex items-center gap-2">
                  <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg"><Zap size={18} /></div>
                  Talentos
               </h3>
               {!skillInputMode && (
                   <button onClick={() => setSkillInputMode('strength')} className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors">
                       + Añadir
                   </button>
               )}
            </div>

            <div className="flex flex-wrap gap-2">
                {student.strengths?.map(s => (
                    <div key={s} className="group relative px-4 py-2 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-200 hover:shadow-lg transition-all cursor-default flex items-center gap-2 pr-8">
                        {s}
                        <button 
                            onClick={() => removeSkill('strength', s)}
                            className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-white/50 hover:text-white hover:bg-white/20 rounded-full transition-colors"
                        >
                            <X size={12} />
                        </button>
                    </div>
                ))}
                {(!student.strengths || student.strengths.length === 0) && !skillInputMode && (
                    <span className="text-slate-400 text-sm italic">No hay fortalezas registradas.</span>
                )}
            </div>

            {skillInputMode === 'strength' && (
                <div className="mt-4 bg-slate-50 p-4 rounded-xl border border-slate-200 animate-fade-in">
                    <div className="flex gap-2 mb-3">
                        <input 
                            autoFocus
                            type="text" 
                            value={newSkillText}
                            onChange={(e) => setNewSkillText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addSkill('strength', newSkillText)}
                            placeholder="Escribe una fortaleza..."
                            className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        />
                        <button onClick={() => addSkill('strength', newSkillText)} className="px-3 py-2 bg-indigo-600 text-white rounded-lg"><Check size={16}/></button>
                        <button onClick={() => setSkillInputMode(null)} className="px-3 py-2 bg-slate-200 text-slate-600 rounded-lg"><X size={16}/></button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {SUGGESTED_STRENGTHS.filter(s => !student.strengths?.includes(s)).map(s => (
                            <button key={s} onClick={() => addSkill('strength', s)} className="px-2 py-1 bg-white border border-slate-200 text-slate-600 text-xs rounded-md hover:border-indigo-300 hover:text-indigo-600 transition-colors">
                                + {s}
                            </button>
                        ))}
                    </div>
                </div>
            )}
          </div>

          <div className="h-px bg-slate-100 w-full"></div>

          {/* Weaknesses Section */}
          <div>
            <div className="flex justify-between items-center mb-4">
               <h3 className="font-bold text-slate-700 flex items-center gap-2">
                  <div className="p-1.5 bg-orange-100 text-orange-600 rounded-lg"><Target size={18} /></div>
                  Áreas de Foco
               </h3>
               {!skillInputMode && (
                   <button onClick={() => setSkillInputMode('weakness')} className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg hover:text-orange-600 hover:bg-orange-50 transition-colors">
                       + Añadir
                   </button>
               )}
            </div>

            <div className="flex flex-wrap gap-2">
                {student.weaknesses?.map(w => (
                    <div key={w} className="group relative px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:border-orange-200 hover:bg-orange-50 transition-all cursor-default flex items-center gap-2 pr-8">
                        {w}
                        <button 
                            onClick={() => removeSkill('weakness', w)}
                            className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        >
                            <X size={12} />
                        </button>
                    </div>
                ))}
                {(!student.weaknesses || student.weaknesses.length === 0) && !skillInputMode && (
                    <span className="text-slate-400 text-sm italic">No hay áreas registradas.</span>
                )}
            </div>

             {skillInputMode === 'weakness' && (
                <div className="mt-4 bg-slate-50 p-4 rounded-xl border border-slate-200 animate-fade-in">
                    <div className="flex gap-2 mb-3">
                        <input 
                            autoFocus
                            type="text" 
                            value={newSkillText}
                            onChange={(e) => setNewSkillText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addSkill('weakness', newSkillText)}
                            placeholder="Escribe un área de mejora..."
                            className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                        />
                        <button onClick={() => addSkill('weakness', newSkillText)} className="px-3 py-2 bg-orange-500 text-white rounded-lg"><Check size={16}/></button>
                        <button onClick={() => setSkillInputMode(null)} className="px-3 py-2 bg-slate-200 text-slate-600 rounded-lg"><X size={16}/></button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {SUGGESTED_WEAKNESSES.filter(w => !student.weaknesses?.includes(w)).map(w => (
                            <button key={w} onClick={() => addSkill('weakness', w)} className="px-2 py-1 bg-white border border-slate-200 text-slate-600 text-xs rounded-md hover:border-orange-300 hover:text-orange-600 transition-colors">
                                + {w}
                            </button>
                        ))}
                    </div>
                </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Column */}
      <div className="xl:col-span-2 space-y-8">
        {/* Performance Chart */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
           <div className="flex justify-between items-center mb-8">
             <h3 className="font-bold text-slate-800 flex items-center gap-3 text-xl"><TrendingUp size={22} className="text-indigo-500"/> Evolución Académica</h3>
             <div className="flex bg-slate-100 p-1 rounded-xl">
                <button className="px-4 py-1.5 text-sm font-medium bg-white text-slate-800 shadow rounded-lg">Este Curso</button>
                <button className="px-4 py-1.5 text-sm font-medium text-slate-500 hover:text-slate-700">Histórico</button>
             </div>
           </div>
           <div className="h-80">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={mockPerformanceData}>
                 <defs>
                   <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.1}/>
                     <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                 <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 13, fontWeight: 500}} dy={10} />
                 <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 13}} />
                 <Tooltip 
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px'}}
                    cursor={{stroke: '#6366f1', strokeWidth: 1, strokeDasharray: '4 4'}}
                 />
                 <Area type="monotone" dataKey="score" stroke="#4F46E5" strokeWidth={4} fillOpacity={1} fill="url(#colorScore)" />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Bio / Observations */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 relative group">
           <div className="flex justify-between items-center mb-4">
             <h3 className="font-bold text-slate-800 text-lg">Observaciones y Notas Privadas</h3>
             <span className="text-xs text-slate-400 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">Solo visible para profesores</span>
           </div>
           <textarea 
             className="w-full text-base text-slate-600 bg-slate-50 border border-transparent focus:bg-white focus:border-slate-300 focus:ring-4 focus:ring-slate-100 rounded-2xl p-6 resize-none min-h-[140px] transition-all leading-relaxed"
             placeholder="Escribe observaciones sobre el estilo de aprendizaje, necesidades especiales o notas de reuniones con padres..."
             value={student.bio || ''}
             onChange={(e) => handleUpdateField('bio', e.target.value)}
           />
        </div>
      </div>
    </div>
  );

  const renderAcademic = () => {
    const studentCourses = courses.filter(c => c.studentIds?.includes(student.id) || (!c.studentIds && c.grade === student.grade));

    return (
      <div className="space-y-6 animate-fade-in pb-10">
         {studentCourses.map(course => {
             const courseTasks = tasks.filter(t => t.courseId === course.id);
             const studentGrades = grades.filter(g => g.studentId === student.id && g.courseId === course.id);
             
             let totalScore = 0;
             let maxPossible = 0;
             courseTasks.forEach(t => {
                 const g = studentGrades.find(gr => gr.taskId === t.id);
                 if(g) {
                     totalScore += g.score;
                     maxPossible += (t.maxPoints || 10);
                 }
             });
             const average = maxPossible > 0 ? Math.round((totalScore/maxPossible)*10) : 0;

             return (
               <div key={course.id} className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300">
                  <div className={`h-2 bg-gradient-to-r ${course.themeColor}`}></div>
                  <div className="p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-100 bg-slate-50/30 gap-4">
                      <div className="flex items-center gap-5">
                          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${course.themeColor} flex items-center justify-center text-white shadow-md`}>
                             <Book size={28} />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-xl md:text-2xl leading-tight">{course.title}</h4>
                            <p className="text-sm text-slate-500 font-medium mt-1">{courseTasks.length} actividades evaluables</p>
                          </div>
                      </div>
                      
                      {/* Actionable Grade Box */}
                      <button 
                        onClick={() => handleNavigateToGradebook(course.id)}
                        className="text-right flex items-center gap-4 bg-white px-5 py-3 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-indigo-200 cursor-pointer transition-all group group/btn"
                        title="Clic para editar calificaciones en el Cuaderno"
                      >
                          <div className="text-xs text-slate-400 font-bold uppercase tracking-wider text-right group-hover/btn:text-indigo-600 transition-colors">
                              Promedio<br/>Actual
                              <div className="text-[10px] normal-case font-normal text-slate-300 flex items-center justify-end gap-1 mt-1 group-hover/btn:text-indigo-400">
                                Editar <ExternalLink size={10} />
                              </div>
                          </div>
                          <div className={`text-3xl font-bold ${average < 5 ? 'text-red-500' : 'text-slate-800 group-hover/btn:text-indigo-700'}`}>
                              {average}<span className="text-lg text-slate-300 font-medium">/10</span>
                          </div>
                      </button>
                  </div>
                  
                  <div className="p-6 md:p-8 bg-white">
                    {courseTasks.length === 0 ? (
                        <div className="text-center text-slate-400 italic py-4">No hay registros académicos en esta asignatura.</div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {courseTasks.map(task => {
                                const grade = studentGrades.find(g => g.taskId === task.id);
                                const percentage = grade ? (grade.score / (task.maxPoints || 10)) * 100 : 0;
                                
                                return (
                                    <div key={task.id} className="p-4 rounded-2xl border border-slate-100 hover:border-slate-300 hover:bg-slate-50 transition-all group">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-lg ${grade ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                                                    <FileText size={18} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-700 text-sm line-clamp-1">{task.title}</p>
                                                    <p className="text-xs text-slate-400">{new Date(task.dueDate).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                {grade ? (
                                                    <span className="font-bold text-slate-800 text-lg">{grade.score}</span>
                                                ) : (
                                                    <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded">--</span>
                                                )}
                                                <span className="text-[10px] text-slate-400 block">/ {task.maxPoints} pts</span>
                                            </div>
                                        </div>
                                        
                                        {grade && (
                                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                                <div className={`h-full rounded-full transition-all duration-500 ${percentage >= 70 ? 'bg-emerald-500' : percentage >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} style={{width: `${percentage}%`}}></div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                  </div>
               </div>
             );
         })}
      </div>
    );
  };

  const renderFiles = () => (
      <div className="space-y-6 animate-fade-in pb-10">
          <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">Archivos del Alumno</h3>
                <p className="text-slate-500 text-sm">Documentos, justificantes y trabajos entregados.</p>
              </div>
              <button className="bg-primary hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 transition-colors shadow-lg shadow-indigo-200 font-medium">
                  <Plus size={18} /> Subir Nuevo
              </button>
          </div>
          
          {!student.files || student.files.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 bg-white border-2 border-dashed border-slate-200 rounded-3xl text-slate-400">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                     <Download size={32} className="opacity-50" />
                  </div>
                  <p className="font-medium">No hay archivos adjuntos a este perfil.</p>
              </div>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {student.files.map(file => (
                      <div key={file.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4 hover:shadow-lg transition-all group cursor-pointer hover:-translate-y-1">
                          <div className={`p-3.5 rounded-2xl ${file.type === 'pdf' ? 'bg-red-50 text-red-500' : file.type === 'img' ? 'bg-purple-50 text-purple-500' : 'bg-blue-50 text-blue-500'}`}>
                              <Paperclip size={24} />
                          </div>
                          <div className="flex-1 min-w-0 pt-1">
                              <p className="font-bold text-slate-700 truncate mb-1 text-base">{file.name}</p>
                              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                                  <span>{file.size}</span>
                                  <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                  <span>{new Date(file.uploadDate).toLocaleDateString()}</span>
                              </div>
                          </div>
                          <button className="text-slate-300 hover:text-primary p-2 hover:bg-slate-100 rounded-xl opacity-0 group-hover:opacity-100 transition-all">
                              <Download size={20} />
                          </button>
                      </div>
                  ))}
              </div>
          )}
      </div>
  );

  const renderLog = () => (
    <div className="space-y-8 animate-fade-in pb-10">
       {/* Input Note */}
       <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex gap-4 items-start">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-500 flex-shrink-0">
             <Edit3 size={24} />
          </div>
          <div className="flex-1">
             <textarea 
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleAddNote()}
                placeholder="Añadir una nota a la bitácora (Enter para guardar)..."
                className="w-full text-base outline-none bg-transparent py-2.5 min-h-[60px] resize-none placeholder-slate-400 text-slate-700"
             />
             <div className="flex justify-between items-center mt-2 border-t border-slate-100 pt-3">
                 <div className="flex gap-2">
                     <button className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"><Paperclip size={18}/></button>
                     <button className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"><Calendar size={18}/></button>
                 </div>
                 <button 
                    onClick={handleAddNote}
                    disabled={!newNote.trim()}
                    className="text-white bg-primary font-bold text-sm hover:bg-indigo-700 px-6 py-2 rounded-xl transition-colors disabled:opacity-50 shadow-md shadow-indigo-100"
                >
                    Publicar Nota
                </button>
             </div>
          </div>
       </div>

       {/* Timeline */}
       <div className="space-y-6 pl-4 md:pl-8">
          {(!student.notes || student.notes.length === 0) && (
             <div className="text-center py-16 text-slate-400">
                 <Clock size={48} className="mx-auto mb-4 opacity-20"/>
                 <p className="text-base font-medium">No hay actividad reciente registrada.</p>
             </div>
          )}
          
          {student.notes?.map((note, idx) => (
             <div key={note.id} className="relative flex gap-6 group">
                {/* Connector Line */}
                {idx !== student.notes!.length - 1 && (
                    <div className="absolute top-12 left-[23px] w-0.5 h-full bg-slate-200 -z-10 group-hover:bg-slate-300 transition-colors"></div>
                )}
                
                <div className="w-12 h-12 rounded-2xl bg-white border-2 border-slate-100 flex items-center justify-center text-slate-400 shadow-sm z-10 group-hover:border-primary group-hover:text-primary transition-all">
                    <FileText size={20} />
                </div>
                
                <div className="flex-1 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative">
                    <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button className="text-slate-300 hover:text-red-500 p-2 hover:bg-red-50 rounded-xl transition-colors">
                            <Trash2 size={18} />
                        </button>
                    </div>

                    <div className="mb-3">
                        <div className="flex items-center gap-3 mb-1">
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                                note.category === 'behavior' ? 'bg-amber-100 text-amber-700' :
                                note.category === 'academic' ? 'bg-blue-100 text-blue-700' :
                                'bg-slate-100 text-slate-600'
                            }`}>
                                {note.category}
                            </span>
                            <span className="text-xs text-slate-400 font-medium">
                                {new Date(note.date).toLocaleDateString()} • {new Date(note.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                        </div>
                    </div>
                    
                    <p className="text-slate-700 text-base leading-relaxed">{note.text}</p>
                    
                    <div className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-3">
                        <div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-purple-500 text-white rounded-full flex items-center justify-center text-[10px] font-bold shadow-sm">PG</div>
                        <span className="text-xs font-bold text-slate-700">{note.author}</span>
                    </div>
                </div>
             </div>
          ))}
       </div>
    </div>
  );

  return (
    <>
      <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-40 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
        {/* Modal Container - Increased size and improved border radius */}
        <div className="bg-slate-50 w-full max-w-7xl rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden h-full max-h-[92vh] border border-white/20 relative animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
            
            {/* Fixed Close Button - Floating on top right */}
            <button 
                onClick={onClose} 
                className="absolute top-6 right-6 z-50 bg-black/20 hover:bg-black/40 text-white p-3 rounded-full backdrop-blur-md transition-all shadow-lg hover:rotate-90"
            >
                <X size={24} />
            </button>

            {/* Scrollable Content */}
            <div className="overflow-y-auto flex-1 custom-scrollbar">
                
                {/* Hero Header */}
                <div className="h-72 bg-gradient-to-r from-indigo-600 to-purple-700 relative group shrink-0">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors"></div>
                </div>

                <div className="px-6 md:px-12 pb-12">
                    {/* Profile Header Info */}
                    <div className="flex flex-col lg:flex-row items-start lg:items-end -mt-24 mb-12 gap-10 relative z-10">
                        <div className="relative group shrink-0">
                            <img src={student.avatar} alt={student.name} className="w-48 h-48 rounded-[2.5rem] border-[8px] border-slate-50 shadow-2xl bg-white object-cover" />
                            <button 
                                onClick={handleStartEdit}
                                className="absolute bottom-4 right-4 p-3 bg-white shadow-xl rounded-2xl text-slate-600 hover:text-primary hover:scale-105 transition-all"
                            >
                                <Edit3 size={20} />
                            </button>
                        </div>
                        
                        <div className="flex-1 mb-2 w-full">
                            {isEditingProfile ? (
                                <div className="space-y-3 bg-white/50 backdrop-blur-sm p-4 rounded-3xl border border-white/40">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="col-span-1 md:col-span-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Nombre Completo</label>
                                            <input 
                                                value={editFormData.name || ''} 
                                                onChange={(e) => setEditFormData({...editFormData, name: e.target.value})}
                                                className="w-full text-3xl font-bold text-slate-800 bg-white border border-slate-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none" 
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Clase</label>
                                            <input 
                                                value={editFormData.grade || ''} 
                                                onChange={(e) => setEditFormData({...editFormData, grade: e.target.value})}
                                                className="w-full text-base font-medium text-slate-700 bg-white border border-slate-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none" 
                                            />
                                        </div>
                                        <div>
                                             <label className="text-xs font-bold text-slate-500 uppercase ml-1">Email</label>
                                            <input 
                                                value={editFormData.email || ''} 
                                                onChange={(e) => setEditFormData({...editFormData, email: e.target.value})}
                                                className="w-full text-base font-medium text-slate-700 bg-white border border-slate-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none" 
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Teléfono Padres</label>
                                            <input 
                                                value={editFormData.parentContact || ''} 
                                                onChange={(e) => setEditFormData({...editFormData, parentContact: e.target.value})}
                                                className="w-full text-base font-medium text-slate-700 bg-white border border-slate-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary/50 outline-none" 
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-2 justify-end mt-2">
                                        <button onClick={handleCancelEdit} className="px-4 py-2 text-slate-600 bg-slate-200 hover:bg-slate-300 rounded-xl font-bold flex items-center gap-2">
                                            <X size={18}/> Cancelar
                                        </button>
                                        <button onClick={handleSaveProfile} className="px-4 py-2 text-white bg-green-600 hover:bg-green-700 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-200">
                                            <Save size={18}/> Guardar
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <h2 className="text-4xl md:text-5xl font-bold text-slate-800 flex flex-wrap items-center gap-4 mb-4 tracking-tight">
                                        {student.name}
                                        <span className="text-sm font-bold text-slate-500 bg-white border border-slate-200 px-4 py-1.5 rounded-full shadow-sm align-middle">{student.id}</span>
                                    </h2>
                                    
                                    <div className="flex flex-wrap items-center gap-3 text-slate-600">
                                        <span className="flex items-center gap-2 text-sm font-bold bg-white px-5 py-2.5 rounded-2xl shadow-sm border border-slate-100 text-slate-700">
                                            <div className="p-1 bg-indigo-100 text-indigo-600 rounded-lg"><Book size={16}/></div> 
                                            {student.grade}
                                        </span>
                                        <a href={`mailto:${student.email}`} className="flex items-center gap-2 text-sm font-medium hover:text-primary px-4 py-2 rounded-2xl hover:bg-white transition-colors border border-transparent hover:border-slate-100 hover:shadow-sm">
                                            <Mail size={18} className="text-slate-400" /> {student.email}
                                        </a>
                                        <span className="flex items-center gap-2 text-sm font-medium px-4 py-2 border border-transparent">
                                            <Phone size={18} className="text-slate-400" /> {student.parentContact}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>

                        {!isEditingProfile && (
                            <div className="flex gap-4 w-full lg:w-auto mt-6 lg:mt-0 shrink-0">
                                <button 
                                    onClick={handleGenerateReport}
                                    disabled={isGeneratingReport}
                                    className="flex-1 lg:flex-none px-6 py-4 bg-white border border-indigo-100 text-indigo-700 font-bold rounded-2xl hover:bg-indigo-50 hover:border-indigo-200 transition-all flex items-center justify-center gap-3 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed group"
                                >
                                    {isGeneratingReport ? (
                                        <Loader2 size={20} className="animate-spin text-primary" />
                                    ) : (
                                        <Sparkles size={20} className="text-purple-500 group-hover:text-purple-600 group-hover:scale-110 transition-transform" />
                                    )}
                                    {isGeneratingReport ? 'Analizando...' : 'Informe IA'}
                                </button>
                                <a 
                                    href={`mailto:${student.email}`}
                                    className="flex-1 lg:flex-none px-8 py-4 bg-primary text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 hover:shadow-indigo-300 flex items-center justify-center gap-3 hover:-translate-y-1"
                                >
                                    <Mail size={20} />
                                    Contactar
                                </a>
                            </div>
                        )}
                    </div>

                    {/* Navigation Tabs - Enhanced Design */}
                    <div className="flex items-center gap-4 border-b border-slate-200 mb-10 overflow-x-auto no-scrollbar">
                        {[
                            { id: 'overview', label: 'Resumen' },
                            { id: 'academic', label: 'Académico' },
                            { id: 'log', label: 'Bitácora' },
                            { id: 'files', label: 'Archivos' }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`px-8 py-4 text-sm font-bold transition-all rounded-t-2xl relative top-[1px] whitespace-nowrap ${
                                    activeTab === tab.id 
                                    ? 'text-primary bg-white border border-slate-200 border-b-white z-10' 
                                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content Container */}
                    <div className="min-h-[400px]">
                        {activeTab === 'overview' && renderOverview()}
                        {activeTab === 'log' && renderLog()}
                        {activeTab === 'academic' && renderAcademic()}
                        {activeTab === 'files' && renderFiles()}
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* REPORT GENERATION MODAL */}
      {showReportModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
           <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col animate-fade-in-up border border-white/20">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-3xl backdrop-blur-sm">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl text-white shadow-lg shadow-purple-200">
                       <Sparkles size={24} />
                    </div>
                    <div>
                       <h3 className="font-bold text-slate-800 text-xl">Informe Pedagógico IA</h3>
                       <p className="text-sm text-slate-500">Generado automáticamente por AulaPlus Copilot</p>
                    </div>
                 </div>
                 <button onClick={() => setShowReportModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-xl transition-colors">
                    <X size={24} />
                 </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-8 bg-white custom-scrollbar">
                 <div className="prose prose-slate max-w-none prose-headings:text-slate-800 prose-p:text-slate-600 prose-li:text-slate-600 prose-strong:text-indigo-700">
                    <ReactMarkdown>{reportContent || ''}</ReactMarkdown>
                 </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50/50 rounded-b-3xl flex justify-end gap-4">
                 <button 
                    onClick={() => setShowReportModal(false)}
                    className="px-6 py-3 text-slate-600 font-bold hover:bg-slate-200/50 rounded-xl transition-colors"
                 >
                    Cerrar
                 </button>
                 <button 
                    onClick={handleCopyReport}
                    className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-2 shadow-sm"
                 >
                    {copied ? <Check size={18} /> : <Copy size={18} />}
                    {copied ? 'Copiado' : 'Copiar'}
                 </button>
                 <button 
                    onClick={handleSendEmail}
                    disabled={isSendingEmail || emailSentSuccess}
                    className={`px-8 py-3 font-bold rounded-xl transition-all flex items-center gap-2 shadow-lg ${
                        emailSentSuccess 
                        ? 'bg-green-600 text-white shadow-green-200' 
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 hover:-translate-y-0.5'
                    }`}
                 >
                    {isSendingEmail ? <Loader2 size={18} className="animate-spin" /> : emailSentSuccess ? <Check size={18} /> : <Send size={18} />}
                    {isSendingEmail ? 'Enviando...' : emailSentSuccess ? '¡Enviado!' : 'Enviar a Padres'}
                 </button>
              </div>
           </div>
        </div>
      )}
    </>
  );
};

export default StudentProfile;
