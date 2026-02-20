
import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area 
} from 'recharts';
import { 
  Users, BookOpen, Clock, AlertCircle, X, Mail, TrendingUp, TrendingDown, 
  Calendar, CheckCircle, Bell, Plus, ArrowRight, FileText, ChevronRight,
  MoreHorizontal, Zap, GraduationCap, BrainCircuit, StickyNote, Upload,
  ClipboardCheck, TableProperties
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import StudentLink from './StudentLink';

// Mock data for charts
const dataPerformance = [
  { name: 'Matemáticas', avg: 85, prev: 80 },
  { name: 'Historia', avg: 72, prev: 75 },
  { name: 'Ciencias', avg: 90, prev: 88 },
  { name: 'Lengua', avg: 65, prev: 62 },
  { name: 'Arte', avg: 95, prev: 92 },
  { name: 'Física', avg: 78, prev: 70 },
  { name: 'Inglés', avg: 88, prev: 85 },
];

const dataAttendance = [
  { day: 'Lun', present: 95 },
  { day: 'Mar', present: 92 },
  { day: 'Mié', present: 98 },
  { day: 'Jue', present: 85 },
  { day: 'Vie', present: 90 },
];

const StatCard: React.FC<{ 
  title: string; 
  value: string | number; 
  icon: React.ReactNode; 
  trendValue?: string;
  trendDir?: 'up' | 'down';
  colorClass: string;
  onClick?: () => void;
}> = ({ title, value, icon, trendValue, trendDir, colorClass, onClick }) => (
  <div 
    onClick={onClick}
    className={`bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between h-full relative overflow-hidden group transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${onClick ? 'cursor-pointer' : ''}`}
  >
    <div className="flex justify-between items-start z-10">
      <div className={`p-3 rounded-2xl ${colorClass} bg-opacity-10 text-opacity-100 mb-4 transition-transform group-hover:scale-110`}>
        {icon}
      </div>
      {trendValue && (
        <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${trendDir === 'up' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
          {trendDir === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {trendValue}
        </div>
      )}
    </div>
    <div className="z-10">
      <h3 className="text-4xl font-bold text-slate-800 tracking-tight mb-1">{value}</h3>
      <p className="text-sm font-medium text-slate-500">{title}</p>
    </div>
    
    {/* Decorative Background Blob */}
    <div className={`absolute -bottom-6 -right-6 w-24 h-24 rounded-full opacity-5 group-hover:opacity-10 transition-opacity ${colorClass.replace('text-', 'bg-')}`}></div>
  </div>
);

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { students, events, tasks, posts, courses, documents } = useAppContext();
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  
  // Sticky Note State
  const [quickNote, setQuickNote] = useState(() => localStorage.getItem('dashboard_quick_note') || '');

  useEffect(() => {
    localStorage.setItem('dashboard_quick_note', quickNote);
  }, [quickNote]);

  // --- DERIVED DATA ---
  const totalStudents = students.length;
  const avgAttendance = Math.round(students.reduce((acc, s) => acc + s.attendance, 0) / (students.length || 1));
  const riskStudents = students.filter(s => s.performance < 70);
  const riskCount = riskStudents.length;
  const activeCoursesCount = courses.length;

  // Upcoming Events (Next 3)
  const upcomingEvents = events
    .filter(e => new Date(e.date) >= new Date(new Date().setHours(0,0,0,0)))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 4);

  // Pending Tasks (Next 3 due)
  const pendingTasks = tasks
    .filter(t => !t.completed && new Date(t.dueDate) >= new Date())
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);

  // Recent Documents (Last 3 uploaded)
  // Assuming documents are added to the end of the array, so we reverse
  const recentDocs = [...documents].reverse().slice(0, 3);

  // Date Formatting
  const today = new Date();
  const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const formattedDate = today.toLocaleDateString('es-ES', dateOptions);

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500 mb-1">
             <span className="capitalize">{formattedDate}</span>
             <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
             <span>Semana 24</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-800">
            Hola, <span className="text-primary">Profesor/a</span> 👋
          </h1>
          <p className="text-slate-500 mt-1">Aquí tienes el resumen de actividad de hoy.</p>
        </div>
        
        <div className="flex gap-3">
           <button 
             onClick={() => navigate('/ai-assistant')}
             className="bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all font-medium flex items-center gap-2 shadow-sm"
           >
             <BrainCircuit size={18} className="text-purple-500" /> 
             <span className="hidden sm:inline">Consultar IA</span>
           </button>
           <button 
             onClick={() => navigate('/calendar')}
             className="bg-slate-800 text-white px-5 py-2.5 rounded-xl hover:bg-slate-700 transition-all shadow-lg shadow-slate-200 font-medium flex items-center gap-2"
           >
             <Plus size={18} /> Nueva Tarea
           </button>
        </div>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Alumnos" 
          value={totalStudents} 
          icon={<Users size={24} />} 
          colorClass="text-indigo-600 bg-indigo-600" 
          trendValue="+3 nuevos"
          trendDir="up"
          onClick={() => navigate('/students')}
        />
        <StatCard 
          title="Asistencia Media" 
          value={`${avgAttendance}%`} 
          icon={<Clock size={24} />} 
          colorClass="text-emerald-600 bg-emerald-600"
          trendValue="Estable"
          trendDir="up"
          onClick={() => navigate('/attendance')}
        />
        <StatCard 
          title="Clases Activas" 
          value={activeCoursesCount} 
          icon={<BookOpen size={24} />} 
          colorClass="text-amber-500 bg-amber-500" 
          onClick={() => navigate('/courses')}
        />
        <StatCard 
          title="Alumnos en Riesgo" 
          value={riskCount} 
          icon={<AlertCircle size={24} />} 
          colorClass="text-rose-500 bg-rose-500"
          trendValue={riskCount > 0 ? "Atención req." : "Todo bien"}
          trendDir="down"
          onClick={() => setIsRiskModalOpen(true)}
        />
      </div>

      {/* MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Left Column (Analytics) - Spans 2 cols */}
        <div className="xl:col-span-2 space-y-8">
          
          {/* Main Performance Chart */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <TrendingUp size={20} className="text-primary" /> Rendimiento por Materia
                </h3>
                <p className="text-sm text-slate-500 mt-1">Comparativa del promedio de clase actual.</p>
              </div>
              <select className="bg-slate-50 border border-slate-200 text-slate-600 text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20">
                <option>Último Trimestre</option>
                <option>Año Actual</option>
              </select>
            </div>
            
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataPerformance} barGap={8}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} 
                    axisLine={false} 
                    tickLine={false} 
                    dy={10} 
                  />
                  <YAxis 
                    tick={{fill: '#64748b', fontSize: 12}} 
                    axisLine={false} 
                    tickLine={false} 
                    domain={[0, 100]}
                  />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}} 
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px'}}
                    itemStyle={{fontWeight: 600, color: '#334155'}}
                  />
                  <Bar dataKey="avg" name="Promedio Actual" fill="#6366f1" radius={[6, 6, 6, 6]} barSize={32} />
                  <Bar dataKey="prev" name="Promedio Anterior" fill="#cbd5e1" radius={[6, 6, 6, 6]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             {/* Attendance Trend */}
             <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="font-bold text-slate-800">Asistencia Semanal</h3>
                   <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">+2.4%</span>
                </div>
                <div className="h-48 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dataAttendance}>
                      <defs>
                        <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="day" tick={{fill: '#94a3b8', fontSize: 11}} axisLine={false} tickLine={false} dy={5} />
                      <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 10px rgba(0,0,0,0.05)'}} />
                      <Area type="monotone" dataKey="present" stroke="#10b981" strokeWidth={3} fill="url(#colorPresent)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
             </div>

             {/* Recent Activity Posts */}
             <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="font-bold text-slate-800">Tablón de Anuncios</h3>
                   <button onClick={() => navigate('/courses')} className="text-primary hover:bg-indigo-50 p-1 rounded-lg transition-colors">
                      <ArrowRight size={18} />
                   </button>
                </div>
                <div className="flex-1 space-y-4 overflow-y-auto pr-1 custom-scrollbar max-h-48">
                  {posts.length === 0 ? (
                    <div className="text-center text-slate-400 py-4 text-sm">Sin actividad reciente.</div>
                  ) : (
                    posts.slice(0, 3).map(post => (
                      <div key={post.id} className="flex gap-3 items-start group cursor-pointer hover:bg-slate-50 p-2 rounded-xl transition-colors">
                         <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs shrink-0 border border-indigo-100">
                           {post.author.charAt(0)}
                         </div>
                         <div className="min-w-0">
                            <div className="flex justify-between items-start">
                                <p className="text-sm font-bold text-slate-700">{post.author}</p>
                                <span className="text-[10px] text-slate-400 whitespace-nowrap">{post.date}</span>
                            </div>
                            <p className="text-xs text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">{post.content}</p>
                         </div>
                      </div>
                    ))
                  )}
                </div>
             </div>
          </div>

          {/* New Bottom Widgets */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Sticky Note */}
              <div className="bg-yellow-50 p-6 rounded-3xl shadow-sm border border-yellow-100 flex flex-col h-64 relative group transition-all hover:shadow-md">
                  <div className="flex items-center gap-2 mb-3 text-yellow-700">
                      <StickyNote size={20} />
                      <h3 className="font-bold">Notas Rápidas</h3>
                  </div>
                  <textarea 
                      className="flex-1 w-full bg-transparent resize-none outline-none text-yellow-900 placeholder-yellow-700/50 leading-relaxed text-sm font-medium"
                      placeholder="Escribe recordatorios, ideas o pendientes rápidos..."
                      value={quickNote}
                      onChange={(e) => setQuickNote(e.target.value)}
                  />
                  <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity text-xs text-yellow-600 font-bold">
                      Guardado autom.
                  </div>
              </div>

              {/* Recent Material */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col h-64">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-slate-800 flex items-center gap-2">
                          <FileText size={20} className="text-primary"/> Recientes
                      </h3>
                      <button onClick={() => navigate('/library')} className="text-xs font-bold text-primary hover:underline">Ver todo</button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar space-y-3">
                      {recentDocs.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center text-slate-400">
                              <p className="text-xs">No hay archivos recientes</p>
                          </div>
                      ) : (
                          recentDocs.map((doc, i) => (
                              <div key={i} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer group" onClick={() => navigate('/library')}>
                                  <div className={`p-2 rounded-lg ${doc.type === 'pdf' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}`}>
                                      <FileText size={16} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                      <p className="text-sm font-bold text-slate-700 truncate">{doc.name}</p>
                                      <p className="text-[10px] text-slate-400">{doc.uploadDate}</p>
                                  </div>
                              </div>
                          ))
                      )}
                  </div>
                  
                  <button onClick={() => navigate('/library')} className="mt-2 w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2">
                      <Upload size={14} /> Subir Nuevo
                  </button>
              </div>
          </div>
        </div>

        {/* Right Column (Widgets) */}
        <div className="space-y-8">
          
          {/* Upcoming Schedule */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
             <div className="flex justify-between items-center mb-6">
               <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Calendar size={18} className="text-slate-400" /> Agenda
               </h3>
               <button onClick={() => navigate('/calendar')} className="text-xs font-bold text-primary hover:underline">Ver todo</button>
             </div>
             
             <div className="space-y-0 relative">
               {/* Timeline line */}
               <div className="absolute left-[27px] top-4 bottom-4 w-0.5 bg-slate-100"></div>

               {upcomingEvents.length === 0 ? (
                 <div className="text-center py-8 text-slate-400 text-sm">No hay eventos próximos.</div>
               ) : (
                 upcomingEvents.map((evt, idx) => (
                   <div key={evt.id} className="flex gap-4 relative mb-6 last:mb-0 group">
                      <div className="relative z-10 flex flex-col items-center">
                         <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center border-2 shadow-sm transition-colors ${idx === 0 ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-100 text-slate-500'}`}>
                             <span className="text-[10px] font-bold uppercase leading-none mb-0.5">{new Date(evt.date).toLocaleDateString('es-ES', {weekday: 'short'})}</span>
                             <span className="text-lg font-bold leading-none">{new Date(evt.date).getDate()}</span>
                         </div>
                      </div>
                      <div className="flex-1 py-1 group-hover:translate-x-1 transition-transform duration-200">
                         <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border mb-1 inline-block ${
                             evt.type === 'exam' ? 'bg-red-50 text-red-600 border-red-100' : 
                             evt.type === 'assignment' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                             'bg-blue-50 text-blue-600 border-blue-100'
                         }`}>
                             {evt.type === 'class' ? 'Clase' : evt.type === 'exam' ? 'Examen' : 'Entrega'}
                         </span>
                         <h4 className="font-bold text-slate-700 text-sm line-clamp-1">{evt.title}</h4>
                         <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1 font-medium">
                            <Clock size={12} /> {evt.time}
                         </div>
                      </div>
                   </div>
                 ))
               )}
             </div>
          </div>

          {/* Pending Tasks */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white p-8 rounded-3xl shadow-xl relative overflow-hidden">
             {/* Decorative Background */}
             <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
             
             <div className="relative z-10">
                <h3 className="font-bold text-lg mb-1 flex items-center gap-2">
                    <CheckCircle size={20} className="text-emerald-400"/> Tareas Pendientes
                </h3>
                <p className="text-slate-400 text-sm mb-6">Próximos vencimientos</p>
                
                <div className="space-y-3">
                   {pendingTasks.length === 0 ? (
                      <div className="text-center py-4 bg-white/5 rounded-xl border border-white/10">
                          <p className="text-sm text-emerald-300 font-bold">¡Todo al día! 🎉</p>
                      </div>
                   ) : (
                      pendingTasks.map(task => (
                        <div key={task.id} onClick={() => navigate('/courses')} className="flex items-center justify-between p-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/10 hover:bg-white/20 transition-all cursor-pointer group">
                           <div className="flex items-center gap-3">
                               <div className="w-5 h-5 rounded border-2 border-white/30 group-hover:border-emerald-400 transition-colors"></div>
                               <div>
                                   <p className="font-medium text-sm text-white/90 line-clamp-1">{task.title}</p>
                                   <p className="text-[10px] text-white/50">{new Date(task.dueDate).toLocaleDateString()}</p>
                               </div>
                           </div>
                           <ChevronRight size={16} className="text-white/30 group-hover:text-white transition-colors" />
                        </div>
                      ))
                   )}
                </div>
             </div>
          </div>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-2 gap-4">
             <button onClick={() => navigate('/library')} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-200 transition-all group text-left">
                 <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                     <FileText size={20} />
                 </div>
                 <span className="font-bold text-slate-700 text-sm block">Subir Material</span>
             </button>
             <button onClick={() => navigate('/students')} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group text-left">
                 <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                     <GraduationCap size={20} />
                 </div>
                 <span className="font-bold text-slate-700 text-sm block">Matricular</span>
             </button>
             <button onClick={() => navigate('/calendar')} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-orange-200 transition-all group text-left">
                 <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                     <Zap size={20} />
                 </div>
                 <span className="font-bold text-slate-700 text-sm block">Evento</span>
             </button>
             <button onClick={() => navigate('/tools')} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-purple-200 transition-all group text-left">
                 <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                     <MoreHorizontal size={20} />
                 </div>
                 <span className="font-bold text-slate-700 text-sm block">Herramientas</span>
             </button>
             
             {/* New Buttons */}
             <button onClick={() => navigate('/attendance')} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-cyan-200 transition-all group text-left">
                 <div className="w-10 h-10 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                     <ClipboardCheck size={20} />
                 </div>
                 <span className="font-bold text-slate-700 text-sm block">Asistencia</span>
             </button>
             
             <button onClick={() => navigate('/gradebook')} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-rose-200 transition-all group text-left">
                 <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                     <TableProperties size={20} />
                 </div>
                 <span className="font-bold text-slate-700 text-sm block">Evaluar</span>
             </button>
          </div>

        </div>
      </div>

      {/* Risk Students Modal (Preserved Functionality) */}
      {isRiskModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg animate-fade-in-up overflow-hidden border border-white/20">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-rose-50">
              <div className="flex items-center gap-3 text-rose-700">
                 <div className="p-2 bg-rose-100 rounded-xl"><AlertCircle size={24} /></div>
                 <h3 className="font-bold text-lg">Alumnos en Riesgo Académico</h3>
              </div>
              <button onClick={() => setIsRiskModalOpen(false)} className="text-rose-400 hover:text-rose-600 p-2 hover:bg-rose-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
               <p className="text-sm text-slate-500 mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                 Los siguientes alumnos tienen un rendimiento inferior al 70%. Se recomienda programar una tutoría o enviar un informe a los padres.
               </p>
               
               {riskStudents.length === 0 ? (
                 <div className="text-center py-8 text-slate-400 flex flex-col items-center">
                    <CheckCircle size={48} className="text-emerald-200 mb-3"/>
                    <p className="font-medium text-slate-600">¡Excelente trabajo!</p>
                    <p className="text-sm">No hay alumnos en riesgo en este momento.</p>
                 </div>
               ) : (
                 <div className="space-y-3">
                    {riskStudents.map(student => (
                      <div key={student.id} className="flex items-center justify-between p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors group">
                         <div className="flex items-center gap-4">
                            <img src={student.avatar} alt={student.name} className="w-12 h-12 rounded-xl object-cover" />
                            <div>
                               <StudentLink id={student.id} name={student.name} className="text-base font-bold" />
                               <div className="flex items-center gap-3 text-xs mt-1">
                                  <span className="text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">{student.grade}</span>
                                  <span className="flex items-center gap-1 text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                                     <TrendingDown size={12} /> {student.performance}%
                                  </span>
                               </div>
                            </div>
                         </div>
                         <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <a 
                               href={`mailto:${student.email}`}
                               className="p-2 text-slate-400 hover:text-primary hover:bg-indigo-50 rounded-xl transition-colors"
                               title="Enviar Email"
                            >
                               <Mail size={18} />
                            </a>
                         </div>
                      </div>
                    ))}
                 </div>
               )}
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 text-center">
                <button onClick={() => setIsRiskModalOpen(false)} className="text-sm font-bold text-slate-600 hover:text-slate-800">Cerrar ventana</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
