
import React, { useRef, useState, useEffect } from 'react';
import { 
  Folder, FileText, UploadCloud, Calendar as CalendarIcon, 
  Clock, Trash2, Send, CheckCircle, 
  Users, Home, ClipboardList, BarChart3, Settings, BellRing, Plus, X, AlertTriangle,
  MoreHorizontal, Search, UserPlus, Grid, List, ChevronRight, GraduationCap, ArrowRight, LayoutGrid, CheckSquare, Trophy, ExternalLink,
  MessageSquare, ThumbsUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { DocumentFile, Task, Course, Student, Grade, ClassroomMessage } from '../types';
import StudentLink from './StudentLink';
import StudentProfile from './StudentProfile';

// New Navigation Items
const COURSE_NAV_ITEMS = [
  { id: 'home', label: 'Inicio', icon: Home },
  { id: 'chat', label: 'Chat', icon: MessageSquare }, // New Tab
  { id: 'materials', label: 'Material', icon: Folder },
  { id: 'assignments', label: 'Tareas', icon: ClipboardList },
  { id: 'students', label: 'Alumnos', icon: Users },
  { id: 'calendar', label: 'Calendario', icon: CalendarIcon },
  { id: 'grades', label: 'Calificaciones', icon: BarChart3 },
  { id: 'settings', label: 'Ajustes', icon: Settings },
];

const THEME_COLORS = [
  { name: 'Indigo', value: 'from-blue-600 to-indigo-600' },
  { name: 'Amber', value: 'from-amber-600 to-orange-600' },
  { name: 'Emerald', value: 'from-emerald-600 to-teal-600' },
  { name: 'Rose', value: 'from-rose-600 to-pink-600' },
  { name: 'Purple', value: 'from-purple-600 to-violet-600' },
];

const CourseManager: React.FC = () => {
  const navigate = useNavigate();
  const { 
    courses, activeCourseId, setActiveCourse, addCourse, deleteCourse,
    enrollStudents, withdrawStudent,
    documents, addDocument, removeDocument, 
    events,
    posts, addPost, deletePost, toggleReaction,
    students,
    tasks, addTask, toggleTask, removeTask,
    grades, submitGrade,
    chatMessages, addChatMessage, deleteChatMessage, toggleChatReaction
  } = useAppContext();
  
  const activeCourse = courses.find(c => c.id === activeCourseId);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState('home');
  const [isUploading, setIsUploading] = useState(false);
  
  // Stream State
  const [newPostContent, setNewPostContent] = useState('');

  // Modals & UI State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);

  // Student Enrollment State
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [selectedStudentsToEnroll, setSelectedStudentsToEnroll] = useState<string[]>([]);

  // Materials State
  const [materialViewMode, setMaterialViewMode] = useState<'grid' | 'list'>('grid');

  // Chat State
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [newCourseData, setNewCourseData] = useState({
    title: '', code: '', schedule: '', grade: '3º ESO A', themeColor: THEME_COLORS[0].value
  });
  
  const [newTaskData, setNewTaskData] = useState<{title: string, date: string, maxPoints: string}>({
      title: '', date: '', maxPoints: '10'
  });

  // Derived Data
  const coursePosts = posts.filter(p => p.courseId === activeCourse?.id);
  const courseDocuments = documents.filter(d => d.courseId === activeCourse?.id);
  const courseEvents = events.filter(e => !e.courseId || e.courseId === activeCourse?.id);
  const courseTasks = tasks.filter(t => t.courseId === activeCourse?.id);
  
  // Use explicit studentIds or fallback to grade matching (legacy support)
  const courseStudents = activeCourse 
    ? students.filter(s => activeCourse.studentIds?.includes(s.id) || (!activeCourse.studentIds && s.grade === activeCourse.grade))
    : [];

  const availableStudents = students.filter(s => !courseStudents.find(cs => cs.id === s.id));

  // Auto-scroll chat
  useEffect(() => {
    if (activeTab === 'chat') {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, activeTab]);

  // Chat Simulation Effect (Moved from ClassroomTools)
  useEffect(() => {
      let interval: number;
      if (activeCourse && activeTab === 'chat' && courseStudents.length > 0) {
          // Simulate a message every 8-15 seconds
          interval = window.setInterval(() => {
              if (Math.random() > 0.3) { // 70% chance to send message
                  const randomStudent = courseStudents[Math.floor(Math.random() * courseStudents.length)];
                  const phrases = [
                      "¡Entendido!", "Tengo una duda con el ejercicio 2", "¿Podemos repasar eso?", 
                      "👍", "Profe, ¿cuándo es el examen?", "Se ve borroso", "¡Qué interesante!", 
                      "Terminado", "Yo también", "Gracias", "No entiendo la última parte"
                  ];
                  const randomText = phrases[Math.floor(Math.random() * phrases.length)];
                  
                  const msg: ClassroomMessage = {
                      id: Date.now().toString(),
                      courseId: activeCourse.id,
                      authorId: randomStudent.id,
                      authorName: randomStudent.name,
                      authorAvatar: randomStudent.avatar,
                      role: 'student',
                      text: randomText,
                      timestamp: new Date(),
                      reactions: 0
                  };
                  addChatMessage(msg);
              }
          }, 8000 + Math.random() * 7000);
      }
      return () => clearInterval(interval);
  }, [activeTab, activeCourse, courseStudents, addChatMessage]);

  // --- Handlers ---
  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim() || !activeCourse) return;
    addPost(newPostContent, activeCourse.id);
    setNewPostContent('');
  };

  const handleSendChat = (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatInput.trim() || !activeCourse) return;

      const msg: ClassroomMessage = {
          id: Date.now().toString(),
          courseId: activeCourse.id,
          authorId: 'teacher',
          authorName: 'Prof. García',
          role: 'teacher',
          text: chatInput,
          timestamp: new Date(),
          reactions: 0
      };
      addChatMessage(msg);
      setChatInput('');
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseData.title) return;
    const newCourse: Course = {
      id: `c_${Date.now()}`,
      title: newCourseData.title,
      code: newCourseData.code || newCourseData.title.substring(0,3).toUpperCase() + '-101',
      schedule: newCourseData.schedule || 'Por definir',
      grade: newCourseData.grade,
      themeColor: newCourseData.themeColor,
      studentIds: [] // Initialize empty
    };
    addCourse(newCourse);
    setIsCreateModalOpen(false);
    setNewCourseData({ title: '', code: '', schedule: '', grade: '3º ESO A', themeColor: THEME_COLORS[0].value });
  };
  
  const handleCreateTask = (e: React.FormEvent) => {
      e.preventDefault();
      if(!newTaskData.title || !activeCourse) return;
      
      const newTask: Task = {
          id: `t_${Date.now()}`,
          courseId: activeCourse.id,
          title: newTaskData.title,
          dueDate: newTaskData.date ? new Date(newTaskData.date) : new Date(),
          completed: false,
          maxPoints: parseInt(newTaskData.maxPoints) || 10
      };
      
      addTask(newTask);
      setIsCreateTaskModalOpen(false);
      setNewTaskData({title: '', date: '', maxPoints: '10'});
  };

  const initiateDeleteCourse = (e: React.MouseEvent, course: Course) => {
    e.stopPropagation();
    setCourseToDelete(course);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteCourse = () => {
    if (courseToDelete) {
      deleteCourse(courseToDelete.id);
      setIsDeleteModalOpen(false);
      setCourseToDelete(null);
    }
  };

  const handleEnrollSubmit = () => {
    if (activeCourse && selectedStudentsToEnroll.length > 0) {
      enrollStudents(activeCourse.id, selectedStudentsToEnroll);
      setSelectedStudentsToEnroll([]);
      setIsEnrollModalOpen(false);
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && activeCourse) {
      setIsUploading(true);
      const file = e.target.files[0];
      setTimeout(() => {
        const newDoc: DocumentFile = {
            id: Date.now().toString(),
            courseId: activeCourse.id,
            name: file.name,
            size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
            type: file.type.includes('pdf') ? 'pdf' : file.type.includes('image') ? 'img' : 'doc',
            uploadDate: new Date().toLocaleDateString()
        };
        addDocument(newDoc);
        setIsUploading(false);
      }, 1000);
    }
  };
  
  const handleGradeChange = (studentId: string, taskId: string, val: string) => {
      if(!activeCourse) return;
      const score = parseFloat(val);
      if(isNaN(score)) return;
      
      const grade: Grade = {
          id: `g_${studentId}_${taskId}`,
          studentId,
          courseId: activeCourse.id,
          taskId,
          score: score,
          date: new Date()
      };
      submitGrade(grade);
  };

  // --- Render Views ---

  const renderDashboard = () => (
    <div className="space-y-8 animate-fade-in">
        <div className="flex justify-between items-center">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Aula Virtual</h1>
                <p className="text-slate-500">Gestiona tus asignaturas y clases desde aquí.</p>
            </div>
            <button 
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 flex items-center gap-2"
            >
                <Plus size={18} /> Crear Asignatura
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map(course => {
                const enrolledCount = course.studentIds?.length || students.filter(s => s.grade === course.grade).length;
                return (
                    <div 
                        key={course.id} 
                        onClick={() => { setActiveCourse(course.id); setActiveTab('home'); }}
                        className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer overflow-hidden flex flex-col"
                    >
                        <div className={`h-24 bg-gradient-to-r ${course.themeColor} relative p-6`}>
                            <h3 className="text-white font-bold text-lg leading-tight">{course.title}</h3>
                            <span className="text-white/80 text-xs font-medium bg-white/20 px-2 py-0.5 rounded backdrop-blur-sm mt-2 inline-block">
                                {course.grade} • {course.code}
                            </span>
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={(e) => initiateDeleteCourse(e, course)} className="p-2 bg-white/20 hover:bg-white/40 text-white rounded-lg backdrop-blur">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                        <div className="p-6 flex-1 flex flex-col gap-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="flex items-center gap-2 text-slate-600">
                                    <Users size={16} className="text-slate-400" /> {enrolledCount} Alumnos
                                </span>
                                <span className="flex items-center gap-2 text-slate-600">
                                    <Clock size={16} className="text-slate-400" /> {course.schedule.split(' ')[0]}
                                </span>
                            </div>
                            
                            <div className="mt-auto pt-4 border-t border-slate-100 grid grid-cols-3 gap-2">
                                <button onClick={(e) => { e.stopPropagation(); setActiveCourse(course.id); setActiveTab('students'); }} className="py-2 text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors">
                                    Alumnos
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); setActiveCourse(course.id); setActiveTab('assignments'); }} className="py-2 text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors">
                                    Tareas
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); setActiveCourse(course.id); navigate('/gradebook'); }} className="py-2 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors flex items-center justify-center gap-1" title="Ir al Cuaderno de Notas">
                                    <BarChart3 size={14} /> Notas
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })}
             
             {/* Add New Card Placeholder */}
            <button 
                onClick={() => setIsCreateModalOpen(true)}
                className="min-h-[240px] border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-3 text-slate-400 hover:text-primary hover:border-primary hover:bg-slate-50 transition-all"
            >
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                    <Plus size={24} />
                </div>
                <span className="font-medium text-sm">Añadir nueva clase</span>
            </button>
        </div>
    </div>
  );

  const renderActiveCourseHome = () => (
    <div className="flex gap-6 animate-fade-in">
        <div className="flex-1 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-4 relative z-10">
                <form onSubmit={handlePostSubmit}>
                    <div className="flex gap-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold">PG</div>
                        <div className="flex-1">
                            <textarea 
                                value={newPostContent}
                                onChange={(e) => setNewPostContent(e.target.value)}
                                className="w-full p-3 bg-slate-50 rounded-xl border border-transparent focus:border-slate-200 focus:bg-white focus:outline-none transition-all resize-none text-sm"
                                placeholder={`Anuncia algo a tu clase de ${activeCourse?.title}...`}
                                rows={2}
                            />
                            <div className="flex justify-end mt-2">
                                <button type="submit" disabled={!newPostContent.trim()} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center gap-2">
                                    <Send size={16} /> Publicar
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
            <div className="space-y-4">
                {coursePosts.map(post => (
                    <div key={post.id} className={`bg-white rounded-xl shadow-sm border ${post.isPinned ? 'border-primary/30 ring-1 ring-primary/10' : 'border-slate-100'} p-5`}>
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold text-xs">{post.author.charAt(0)}</div>
                                <div>
                                    <h4 className="font-bold text-slate-800 text-sm">{post.author}</h4>
                                    <span className="text-xs text-slate-500">{post.date}</span>
                                </div>
                            </div>
                            <button onClick={() => deletePost(post.id)} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={14}/></button>
                        </div>
                        <p className="text-slate-700 text-sm mb-3 whitespace-pre-wrap">{post.content}</p>
                    </div>
                ))}
            </div>
        </div>
        <div className="w-72 space-y-6 hidden xl:block">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm"><Clock size={16} className="text-primary"/> Próximas Entregas</h3>
                <div className="space-y-3">
                    {courseEvents.slice(0, 3).map(e => (
                        <div key={e.id} className="text-sm">
                            <p className="font-medium text-slate-700">{e.title}</p>
                            <p className="text-xs text-slate-500">{new Date(e.date).toLocaleDateString()}</p>
                        </div>
                    ))}
                    {courseEvents.length === 0 && <p className="text-xs text-slate-400">Todo al día.</p>}
                </div>
            </div>
        </div>
    </div>
  );

  const renderChat = () => {
      if (!activeCourse) return null;
      const filteredMessages = chatMessages.filter(m => m.courseId === activeCourse.id);

      return (
          <div className="animate-fade-in flex flex-col h-[calc(100vh-14rem)] bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden relative">
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                  <div>
                      <h3 className="font-bold text-slate-800 flex items-center gap-2">
                          <MessageSquare size={18} className="text-primary"/> Chat de {activeCourse.title}
                      </h3>
                      <p className="text-xs text-slate-500">
                          {courseStudents.length} alumnos conectados (simulado)
                      </p>
                  </div>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> En Vivo
                  </span>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30">
                  {filteredMessages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-400">
                          <MessageSquare size={48} className="opacity-20 mb-2"/>
                          <p>El chat está vacío. ¡Escribe algo para empezar!</p>
                      </div>
                  ) : (
                      filteredMessages.map(msg => {
                          const isMe = msg.role === 'teacher';
                          return (
                              <div key={msg.id} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
                                  <div className={`flex max-w-[80%] md:max-w-[60%] gap-3 group ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                                      {/* Avatar */}
                                      <div className="flex-shrink-0 mt-1">
                                          {isMe ? (
                                              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xs">PG</div>
                                          ) : (
                                              <img src={msg.authorAvatar} alt={msg.authorName} className="w-8 h-8 rounded-full border border-slate-200" />
                                          )}
                                      </div>

                                      {/* Bubble */}
                                      <div className={`relative p-3 rounded-2xl shadow-sm text-sm ${
                                          isMe 
                                          ? 'bg-primary text-white rounded-tr-none' 
                                          : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                                      }`}>
                                          {!isMe && <p className="text-[10px] font-bold text-slate-400 mb-1">{msg.authorName}</p>}
                                          <p>{msg.text}</p>
                                          
                                          {/* Reactions & Metadata */}
                                          <div className="flex items-center justify-end gap-2 mt-1">
                                              <span className={`text-[9px] opacity-70 ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                                                  {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                              </span>
                                              {msg.reactions > 0 && (
                                                  <span className={`text-[10px] flex items-center gap-0.5 px-1.5 py-0.5 rounded-full ${isMe ? 'bg-indigo-600' : 'bg-slate-100'}`}>
                                                      👍 {msg.reactions}
                                                  </span>
                                              )}
                                          </div>

                                          {/* Actions (Hover) */}
                                          <div className={`absolute top-0 ${isMe ? '-left-14' : '-right-14'} opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 p-1`}>
                                              <button 
                                                  onClick={() => toggleChatReaction(msg.id)}
                                                  className="p-1.5 bg-white text-slate-400 hover:text-indigo-500 rounded-full shadow border border-slate-100"
                                                  title="Me gusta"
                                              >
                                                  <ThumbsUp size={12} />
                                              </button>
                                              {!isMe && (
                                                  <button 
                                                      onClick={() => deleteChatMessage(msg.id)}
                                                      className="p-1.5 bg-white text-slate-400 hover:text-red-500 rounded-full shadow border border-slate-100"
                                                      title="Eliminar mensaje"
                                                  >
                                                      <Trash2 size={12} />
                                                  </button>
                                              )}
                                          </div>
                                      </div>
                                  </div>
                              </div>
                          );
                      })
                  )}
                  <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-4 bg-white border-t border-slate-100">
                  <form onSubmit={handleSendChat} className="relative flex items-center gap-2">
                      <input 
                          type="text" 
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder="Escribe un mensaje para la clase..."
                          className="flex-1 py-3 px-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
                      />
                      <button 
                          type="submit" 
                          disabled={!chatInput.trim()}
                          className="p-3 bg-primary text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                          <Send size={18} />
                      </button>
                  </form>
              </div>
          </div>
      );
  };

  const renderMaterials = () => (
    <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800">Recursos y Archivos</h2>
            <div className="flex gap-2">
                <div className="bg-slate-100 p-1 rounded-lg flex">
                     <button onClick={() => setMaterialViewMode('grid')} className={`p-1.5 rounded ${materialViewMode === 'grid' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}><Grid size={18}/></button>
                     <button onClick={() => setMaterialViewMode('list')} className={`p-1.5 rounded ${materialViewMode === 'list' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}><List size={18}/></button>
                </div>
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 text-sm bg-primary text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <UploadCloud size={16} /> Subir
                </button>
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleUpload} />
            </div>
        </div>

        {/* Drag & Drop Zone Placeholder */}
        {courseDocuments.length === 0 && (
             <div 
                className="border-2 border-dashed border-slate-300 rounded-xl p-10 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
             >
                 <UploadCloud size={48} className="mb-4 opacity-50" />
                 <p className="font-medium">Arrastra archivos aquí o haz clic para subir</p>
                 <p className="text-xs mt-1">Soporta PDF, Word, Imágenes</p>
             </div>
        )}

        {/* Files View */}
        <div className={materialViewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-4 gap-4' : 'space-y-2'}>
            {/* Visual Folder (Static for now) */}
            <div className={`group bg-white border border-slate-200 rounded-xl p-4 hover:border-primary/50 hover:shadow-md transition-all cursor-pointer ${materialViewMode === 'list' ? 'flex items-center gap-4' : ''}`}>
                 <div className="text-yellow-400 fill-yellow-100"><Folder size={materialViewMode === 'grid' ? 40 : 24} /></div>
                 <div>
                    <p className="text-sm font-medium text-slate-700 group-hover:text-primary">Material Didáctico</p>
                    <p className="text-xs text-slate-400">3 archivos</p>
                 </div>
            </div>

            {courseDocuments.map(doc => (
                <div 
                    key={doc.id} 
                    className={`group bg-white border border-slate-200 rounded-xl p-4 hover:border-primary/50 hover:shadow-md transition-all relative ${materialViewMode === 'list' ? 'flex items-center justify-between' : 'flex flex-col'}`}
                >
                    <div className={`flex items-center gap-3 ${materialViewMode === 'grid' ? 'mb-3' : ''}`}>
                         <div className={`p-2 rounded-lg ${doc.type === 'pdf' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}`}>
                             <FileText size={20} />
                         </div>
                         <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-700 truncate max-w-[150px]">{doc.name}</p>
                            <p className="text-xs text-slate-400">{doc.size} • {doc.uploadDate}</p>
                         </div>
                    </div>
                    
                    <button 
                        onClick={() => removeDocument(doc.id)} 
                        className={`text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded transition-colors ${materialViewMode === 'grid' ? 'absolute top-2 right-2 opacity-0 group-hover:opacity-100' : ''}`}
                    >
                        <Trash2 size={16}/>
                    </button>
                </div>
            ))}
        </div>
    </div>
  );
  
  const renderAssignments = () => (
      <div className="space-y-6 animate-fade-in">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div>
                <h2 className="text-lg font-bold text-slate-800">Tareas y Actividades</h2>
                <p className="text-xs text-slate-500">Gestiona las entregas y trabajos de clase</p>
            </div>
            <button 
                onClick={() => setIsCreateTaskModalOpen(true)}
                className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
            >
                <Plus size={16} /> Nueva Tarea
            </button>
          </div>
          
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
             {courseTasks.length === 0 ? (
                 <div className="p-10 text-center text-slate-400">
                     <ClipboardList size={40} className="mx-auto mb-2 opacity-20"/>
                     <p>No hay tareas asignadas para este curso.</p>
                 </div>
             ) : (
                 <div className="divide-y divide-slate-100">
                     {courseTasks.map(task => (
                         <div key={task.id} className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors group">
                             <button 
                                onClick={() => toggleTask(task.id)}
                                className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all ${task.completed ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 text-transparent hover:border-primary'}`}
                             >
                                 <CheckSquare size={16} />
                             </button>
                             <div className="flex-1">
                                 <div className="flex items-center gap-2">
                                     <h3 className={`font-bold text-sm ${task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{task.title}</h3>
                                     <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded border border-slate-200">Max: {task.maxPoints} pts</span>
                                 </div>
                                 <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                                     <CalendarIcon size={12}/> Vence: {new Date(task.dueDate).toLocaleDateString()}
                                 </p>
                             </div>
                             <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                 <button onClick={() => removeTask(task.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded">
                                     <Trash2 size={16} />
                                 </button>
                             </div>
                         </div>
                     ))}
                 </div>
             )}
          </div>
      </div>
  );
  
  const renderGrades = () => (
      <div className="space-y-6 animate-fade-in">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
             <div>
                 <h2 className="text-lg font-bold text-slate-800">Cuaderno del Profesor</h2>
                 <p className="text-xs text-slate-500">Califica las tareas de los alumnos matriculados</p>
             </div>
             <button 
                onClick={() => navigate('/gradebook')}
                className="flex items-center gap-2 text-sm font-medium text-primary hover:bg-indigo-50 px-3 py-2 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
             >
                 <ExternalLink size={16} /> Abrir Cuaderno Completo
             </button>
          </div>
          
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
             {courseTasks.length === 0 || courseStudents.length === 0 ? (
                 <div className="p-10 text-center text-slate-400">
                     <BarChart3 size={40} className="mx-auto mb-2 opacity-20"/>
                     <p>Añade tareas y alumnos para comenzar a calificar.</p>
                 </div>
             ) : (
                 <div className="overflow-x-auto">
                     <table className="w-full text-sm text-left">
                         <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                             <tr>
                                 <th className="px-4 py-3 sticky left-0 bg-slate-50 z-10 w-56 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">Alumno</th>
                                 {courseTasks.map(task => (
                                     <th key={task.id} className="px-4 py-3 text-center min-w-[100px]">
                                         <div className="truncate w-full font-bold text-slate-700" title={task.title}>{task.title}</div>
                                         <div className="text-[10px] font-normal opacity-70">/{task.maxPoints} pts</div>
                                     </th>
                                 ))}
                                 <th className="px-4 py-3 text-center font-bold text-slate-700 bg-slate-100/50">Promedio</th>
                             </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100">
                             {courseStudents.map(student => {
                                 // Calculate average
                                 const studentGrades = grades.filter(g => g.studentId === student.id && g.courseId === activeCourse?.id);
                                 let totalScore = 0;
                                 let maxTotal = 0;
                                 
                                 courseTasks.forEach(t => {
                                     const g = studentGrades.find(gr => gr.taskId === t.id);
                                     if(g) {
                                         totalScore += g.score;
                                         maxTotal += (t.maxPoints || 10);
                                     }
                                 });
                                 
                                 const average = maxTotal > 0 ? Math.round((totalScore / maxTotal) * 10) : 0;
                                 
                                 return (
                                     <tr key={student.id} className="hover:bg-slate-50 group">
                                         <td className="px-4 py-3 sticky left-0 bg-white group-hover:bg-slate-50 z-10 border-r border-slate-100 font-medium text-slate-700">
                                             <div className="flex items-center gap-3">
                                                 <img src={student.avatar} className="w-8 h-8 rounded-full border border-slate-200"/>
                                                 <StudentLink id={student.id} name={student.name} />
                                             </div>
                                         </td>
                                         {courseTasks.map(task => {
                                             const grade = grades.find(g => g.studentId === student.id && g.taskId === task.id);
                                             return (
                                                 <td key={task.id} className="px-2 py-2 text-center">
                                                     <div className="flex justify-center">
                                                        <input 
                                                            type="number" 
                                                            min="0"
                                                            max={task.maxPoints}
                                                            className={`w-14 text-center border rounded-md p-1.5 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none transition-all ${grade ? 'bg-white border-slate-200 font-medium' : 'bg-slate-50 border-transparent text-slate-400 hover:bg-white hover:border-slate-300'}`}
                                                            placeholder="-"
                                                            defaultValue={grade?.score}
                                                            onBlur={(e) => handleGradeChange(student.id, task.id, e.target.value)}
                                                            onKeyDown={(e) => {
                                                                if(e.key === 'Enter') (e.target as HTMLInputElement).blur();
                                                            }}
                                                        />
                                                     </div>
                                                 </td>
                                             );
                                         })}
                                         <td className="px-4 py-3 text-center font-bold">
                                             <span className={`px-2 py-0.5 rounded ${average >= 5 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                 {average}
                                             </span>
                                         </td>
                                     </tr>
                                 );
                             })}
                         </tbody>
                     </table>
                 </div>
             )}
          </div>
      </div>
  );

  const renderStudents = () => (
    <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2">
                <Users size={20} className="text-slate-400"/>
                <h3 className="font-bold text-slate-800">Listado de Clase</h3>
                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-bold">{courseStudents.length}</span>
            </div>
            <button 
                onClick={() => setIsEnrollModalOpen(true)}
                className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium"
            >
                <UserPlus size={16} /> Gestionar Alumnos
            </button>
        </div>

        {courseStudents.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-xl border border-dashed border-slate-300">
                <Users size={40} className="mx-auto text-slate-300 mb-2" />
                <p className="text-slate-500">No hay alumnos en esta clase.</p>
                <button onClick={() => setIsEnrollModalOpen(true)} className="text-primary text-sm font-medium hover:underline mt-2">Matricular alumnos</button>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {courseStudents.map(s => (
                    <div key={s.id} className="group bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4 hover:shadow-md transition-all relative">
                         <img src={s.avatar} alt={s.name} className="w-12 h-12 rounded-full object-cover" />
                         <div>
                             {/* Reusing Smart Link */}
                             <StudentLink id={s.id} name={s.name} className="text-lg" />
                             <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                                 <span>{s.email}</span>
                                 <span className={`px-1.5 py-0.5 rounded ${s.performance > 70 ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                                     Avg: {s.performance}%
                                 </span>
                             </div>
                         </div>
                         <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                             <button 
                                onClick={() => withdrawStudent(activeCourse!.id, s.id)}
                                title="Desmatricular de esta clase"
                                className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded"
                             >
                                 <Trash2 size={16} />
                             </button>
                         </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );

  const renderCalendar = () => (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 animate-fade-in">
          <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-slate-800">Calendario de {activeCourse?.title}</h2>
              <button className="text-sm bg-primary text-white px-3 py-1.5 rounded-lg">Añadir Evento</button>
          </div>
          <div className="space-y-2">
              {courseEvents.length === 0 && <p className="text-slate-400 text-sm">No hay eventos programados para esta clase.</p>}
              {courseEvents.map(event => (
                  <div key={event.id} className="flex gap-4 p-3 border border-slate-100 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className={`w-1 rounded-full ${event.type === 'exam' ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                      <div>
                          <p className="font-bold text-slate-800 text-sm">{event.title}</p>
                          <p className="text-xs text-slate-500">{new Date(event.date).toLocaleDateString()} • {event.time}</p>
                      </div>
                  </div>
              ))}
          </div>
      </div>
  );

  if (!activeCourse) {
      return renderDashboard();
  }

  // --- DETAIL VIEW (CLASSROOM) ---
  return (
    <div className="h-full flex flex-col bg-slate-50/50">
        {/* Breadcrumbs & Header */}
        <div className="bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-20 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                <button onClick={() => setActiveCourse(null)} className="hover:text-primary transition-colors">Cursos</button>
                <ChevronRight size={12} />
                <span>{activeCourse.grade}</span>
            </div>
            <div className="flex justify-between items-end">
                <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${activeCourse.themeColor} flex items-center justify-center text-white shadow-md`}>
                        <GraduationCap size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 leading-none">{activeCourse.title}</h1>
                        <p className="text-slate-500 text-sm mt-1">{activeCourse.code} • {activeCourse.schedule}</p>
                    </div>
                </div>
                {/* Context Navigation Tabs */}
                <div className="flex gap-1 bg-slate-100 p-1 rounded-lg overflow-x-auto no-scrollbar max-w-full">
                    {COURSE_NAV_ITEMS.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all whitespace-nowrap ${
                                activeTab === item.id 
                                ? 'bg-white text-primary shadow-sm' 
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <item.icon size={16} />
                            <span className="hidden lg:inline">{item.label}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
            <div className="max-w-6xl mx-auto">
                {activeTab === 'home' && renderActiveCourseHome()}
                {activeTab === 'chat' && renderChat()}
                {activeTab === 'materials' && renderMaterials()}
                {activeTab === 'students' && renderStudents()}
                {activeTab === 'calendar' && renderCalendar()}
                {activeTab === 'assignments' && renderAssignments()}
                {activeTab === 'grades' && renderGrades()}
                
                {/* Placeholders */}
                {(activeTab === 'settings') && (
                     <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                        <Settings size={48} className="opacity-10 mb-4" />
                        <p>Sección en construcción para {activeCourse.title}</p>
                   </div>
                )}
            </div>
        </div>

        {/* CREATE COURSE MODAL */}
        {isCreateModalOpen && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
                    <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <h3 className="font-bold text-slate-800">Crear Nueva Clase</h3>
                        <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                            <X size={20} />
                        </button>
                    </div>
                    
                    <form onSubmit={handleCreateCourse} className="p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nombre de la Asignatura</label>
                            <input type="text" required value={newCourseData.title} onChange={(e) => setNewCourseData({...newCourseData, title: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-primary" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Código</label>
                                <input type="text" value={newCourseData.code} onChange={(e) => setNewCourseData({...newCourseData, code: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
                            </div>
                             <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Horario</label>
                                <input type="text" value={newCourseData.schedule} onChange={(e) => setNewCourseData({...newCourseData, schedule: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Grado Principal</label>
                            <select value={newCourseData.grade} onChange={(e) => setNewCourseData({...newCourseData, grade: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white">
                                <option value="3º ESO A">3º ESO A</option>
                                <option value="3º ESO B">3º ESO B</option>
                            </select>
                        </div>
                        <div className="pt-2 flex justify-end gap-2">
                            <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium">Cancelar</button>
                            <button type="submit" className="bg-primary text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">Crear Clase</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
        
        {/* CREATE TASK MODAL */}
        {isCreateTaskModalOpen && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
                    <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <h3 className="font-bold text-slate-800">Nueva Tarea</h3>
                        <button onClick={() => setIsCreateTaskModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                            <X size={20} />
                        </button>
                    </div>
                    
                    <form onSubmit={handleCreateTask} className="p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Título de la Tarea</label>
                            <input type="text" required value={newTaskData.title} onChange={(e) => setNewTaskData({...newTaskData, title: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-primary" placeholder="Ej. Examen Tema 3"/>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Fecha de Entrega</label>
                                <input type="date" required value={newTaskData.date} onChange={(e) => setNewTaskData({...newTaskData, date: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Puntuación Max.</label>
                                <input type="number" required value={newTaskData.maxPoints} onChange={(e) => setNewTaskData({...newTaskData, maxPoints: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm" />
                            </div>
                        </div>
                        <div className="pt-2 flex justify-end gap-2">
                            <button type="button" onClick={() => setIsCreateTaskModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium">Cancelar</button>
                            <button type="submit" className="bg-primary text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">Guardar</button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {/* ENROLL STUDENT MODAL */}
        {isEnrollModalOpen && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg animate-fade-in-up flex flex-col max-h-[80vh]" onClick={(e) => e.stopPropagation()}>
                    <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <div>
                            <h3 className="font-bold text-slate-800">Matricular Alumnos</h3>
                            <p className="text-xs text-slate-500">Añade estudiantes a {activeCourse.title}</p>
                        </div>
                        <button onClick={() => setIsEnrollModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                            <X size={20} />
                        </button>
                    </div>
                    
                    <div className="p-4 border-b border-slate-100">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                            <input 
                                type="text" 
                                autoFocus
                                placeholder="Buscar alumno por nombre..." 
                                value={studentSearchTerm}
                                onChange={(e) => setStudentSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2">
                        {availableStudents
                            .filter(s => s.name.toLowerCase().includes(studentSearchTerm.toLowerCase()))
                            .map(student => (
                                <div 
                                    key={student.id} 
                                    className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${selectedStudentsToEnroll.includes(student.id) ? 'bg-indigo-50 border border-indigo-100' : 'hover:bg-slate-50 border border-transparent'}`}
                                    onClick={() => {
                                        if (selectedStudentsToEnroll.includes(student.id)) {
                                            setSelectedStudentsToEnroll(prev => prev.filter(id => id !== student.id));
                                        } else {
                                            setSelectedStudentsToEnroll(prev => [...prev, student.id]);
                                        }
                                    }}
                                >
                                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${selectedStudentsToEnroll.includes(student.id) ? 'bg-primary border-primary text-white' : 'border-slate-300 bg-white'}`}>
                                        {selectedStudentsToEnroll.includes(student.id) && <CheckCircle size={14} />}
                                    </div>
                                    <img src={student.avatar} className="w-8 h-8 rounded-full" />
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-slate-700">{student.name}</p>
                                        <p className="text-xs text-slate-400">{student.grade}</p>
                                    </div>
                                </div>
                            ))
                        }
                        {availableStudents.length === 0 && <p className="text-center text-slate-400 py-8 text-sm">No hay más alumnos disponibles para matricular.</p>}
                    </div>

                    <div className="p-4 border-t border-slate-100 flex justify-between items-center bg-slate-50 rounded-b-2xl">
                        <span className="text-xs text-slate-500">{selectedStudentsToEnroll.length} seleccionados</span>
                        <div className="flex gap-2">
                            <button onClick={() => setIsEnrollModalOpen(false)} className="px-4 py-2 text-slate-600 text-sm hover:underline">Cancelar</button>
                            <button 
                                onClick={handleEnrollSubmit} 
                                disabled={selectedStudentsToEnroll.length === 0}
                                className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                            >
                                Añadir a la Clase
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* DELETE CONFIRMATION MODAL */}
        {isDeleteModalOpen && courseToDelete && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm animate-fade-in-up border border-red-100 overflow-hidden" onClick={(e) => e.stopPropagation()}>
                    <div className="bg-red-50 p-6 flex flex-col items-center text-center">
                        <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                            <AlertTriangle size={24} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-2">¿Eliminar Clase?</h3>
                        <p className="text-sm text-slate-600">
                            Estás a punto de eliminar <strong>{courseToDelete.title}</strong>. 
                            Esto borrará permanentemente todos los datos asociados.
                        </p>
                    </div>
                    <div className="p-4 bg-white flex gap-3 justify-center">
                        <button 
                            onClick={() => setIsDeleteModalOpen(false)}
                            className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors text-sm"
                        >
                            Cancelar
                        </button>
                        <button 
                            onClick={confirmDeleteCourse}
                            className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors shadow-sm text-sm"
                        >
                            Sí, eliminar
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default CourseManager;
