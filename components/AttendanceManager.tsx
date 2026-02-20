
import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, 
  Check, X, Clock, ShieldCheck, Save, Users, CheckCircle2, ChevronDown 
} from 'lucide-react';
import StudentLink from './StudentLink';
import { StudentActivity } from '../types';

type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

const AttendanceManager: React.FC = () => {
  const { courses, students, updateStudent, activeCourseId, setActiveCourse } = useAppContext();
  
  // State
  const [selectedCourseId, setSelectedCourseId] = useState<string>(activeCourseId || (courses[0]?.id || ''));
  const [date, setDate] = useState<Date>(new Date());
  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>({});
  const [isSaved, setIsSaved] = useState(false);

  // Sync with global active course
  useEffect(() => {
    if (activeCourseId && activeCourseId !== selectedCourseId) {
        setSelectedCourseId(activeCourseId);
    }
  }, [activeCourseId]);

  // Derived
  const selectedCourse = useMemo(() => courses.find(c => c.id === selectedCourseId), [courses, selectedCourseId]);
  
  const courseStudents = useMemo(() => {
    if (!selectedCourse) return [];
    return students.filter(s => 
        (selectedCourse.studentIds?.includes(s.id) || s.grade === selectedCourse.grade)
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [selectedCourse, students]);

  // Load existing attendance for the selected date
  useEffect(() => {
      const initialMap: Record<string, AttendanceStatus> = {};
      const dateString = date.toDateString();

      courseStudents.forEach(s => {
          // Check if there is an existing log for this day
          const existingLog = s.activityLog?.find(log => 
              log.type === 'attendance' && 
              new Date(log.date).toDateString() === dateString
          );

          if (existingLog && existingLog.description) {
              // We stored the status code ('present', 'absent', etc) in the description
              // Validate it is a valid status, otherwise default to present
              const status = existingLog.description as AttendanceStatus;
              initialMap[s.id] = ['present', 'absent', 'late', 'excused'].includes(status) ? status : 'present';
          } else {
              // Default for new days
              initialMap[s.id] = 'present';
          }
      });
      setStatusMap(initialMap);
      setIsSaved(false);
  }, [courseStudents, date]); // Dependencies: Re-run when students or date changes

  // Handlers
  const handleCourseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCourseId(e.target.value);
    setActiveCourse(e.target.value);
  };

  const changeDate = (days: number) => {
      const newDate = new Date(date);
      newDate.setDate(date.getDate() + days);
      setDate(newDate);
  };

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
      setStatusMap(prev => ({ ...prev, [studentId]: status }));
      setIsSaved(false);
  };

  const markAll = (status: AttendanceStatus) => {
      const newMap: Record<string, AttendanceStatus> = {};
      courseStudents.forEach(s => newMap[s.id] = status);
      setStatusMap(newMap);
      setIsSaved(false);
  };

  const saveAttendance = () => {
      const dateString = date.toDateString();

      courseStudents.forEach(student => {
          const newStatus = statusMap[student.id];
          
          // 1. Get current logs but filter out any previous entry for THIS day to avoid duplicates
          const currentLogs = student.activityLog || [];
          const cleanLogs = currentLogs.filter(log => 
              !(log.type === 'attendance' && new Date(log.date).toDateString() === dateString)
          );

          // 2. Create the new log entry
          const newLog: StudentActivity = {
              id: `att_${Date.now()}_${student.id}`,
              type: 'attendance',
              title: getStatusLabel(newStatus),
              date: date,
              description: newStatus // Storing raw code for easier retrieval
          };

          // 3. Calculate new percentage
          // Simple logic: Impact based on status change relative to current
          // In a real app with a DB, this would be (Total Present / Total Days) * 100
          let penalty = 0;
          if (newStatus === 'absent') penalty = -2; // Absent drops 2%
          if (newStatus === 'late') penalty = -0.5; // Late drops 0.5%
          if (newStatus === 'present' && student.attendance < 100) penalty = 0.5; // Recover slowly
          if (newStatus === 'excused') penalty = 0; // Neutral

          // Prevent going below 0 or above 100
          const newPercentage = Math.max(0, Math.min(100, student.attendance + penalty));
          
          // 4. Update Student in Context
          updateStudent(student.id, {
              attendance: parseFloat(newPercentage.toFixed(1)), // Keep clean decimals
              activityLog: [newLog, ...cleanLogs] // Add new log at the top
          });
      });
      
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
  };

  const getStatusLabel = (s: AttendanceStatus) => {
      switch(s) {
          case 'present': return 'Asistencia: Presente';
          case 'absent': return 'Falta Injustificada';
          case 'late': return 'Retraso';
          case 'excused': return 'Falta Justificada';
          default: return 'Asistencia';
      }
  };

  // Stats for the current view
  const stats = useMemo(() => {
      const total = courseStudents.length;
      if (total === 0) return { present: 0, absent: 0, late: 0, excused: 0 };
      
      const counts = (Object.values(statusMap) as AttendanceStatus[]).reduce((acc, curr) => {
          acc[curr] = (acc[curr] || 0) + 1;
          return acc;
      }, {} as Record<AttendanceStatus, number>);

      return counts;
  }, [statusMap, courseStudents]);

  return (
    <div className="space-y-6 animate-fade-in h-full flex flex-col">
       {/* Header */}
       <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Control de Asistencia</h1>
            <p className="text-slate-500">Registro diario de faltas y puntualidad.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
             <div className="relative">
                 <select 
                    value={selectedCourseId} 
                    onChange={handleCourseChange}
                    className="w-full sm:w-64 pl-4 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-700 focus:outline-none appearance-none"
                    disabled={courses.length === 0}
                 >
                    {courses.length === 0 && <option value="">No hay cursos</option>}
                    {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                 </select>
                 <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
             </div>
             
             <div className="flex items-center justify-between sm:justify-start gap-2 bg-slate-50 rounded-lg border border-slate-200 px-2">
                 <button onClick={() => changeDate(-1)} className="p-1 hover:bg-white rounded shadow-sm text-slate-500"><ChevronLeft size={20}/></button>
                 <div className="flex items-center gap-2 px-2 min-w-[140px] justify-center text-slate-700 font-medium">
                     <CalendarIcon size={16} className="text-primary"/>
                     {date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'long' })}
                 </div>
                 <button onClick={() => changeDate(1)} className="p-1 hover:bg-white rounded shadow-sm text-slate-500"><ChevronRight size={20}/></button>
             </div>
          </div>
       </div>

       {/* Main Content */}
       <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          {/* Toolbar */}
          <div className="p-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-4 bg-slate-50">
              <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Marcar todo como:</span>
                  <div className="flex gap-1">
                      <button onClick={() => markAll('present')} className="px-3 py-1 bg-white border border-slate-200 rounded-md text-xs font-medium hover:text-emerald-600 hover:border-emerald-200 transition-colors">Presente</button>
                      <button onClick={() => markAll('absent')} className="px-3 py-1 bg-white border border-slate-200 rounded-md text-xs font-medium hover:text-red-600 hover:border-red-200 transition-colors">Ausente</button>
                  </div>
              </div>
              
              <div className="flex items-center gap-4 text-sm font-medium">
                  <div className="flex items-center gap-1.5 text-emerald-600"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> {stats.present || 0} Presentes</div>
                  <div className="flex items-center gap-1.5 text-red-500"><div className="w-2 h-2 rounded-full bg-red-500"></div> {stats.absent || 0} Ausentes</div>
                  <div className="flex items-center gap-1.5 text-amber-500"><div className="w-2 h-2 rounded-full bg-amber-500"></div> {stats.late || 0} Retrasos</div>
              </div>
          </div>

          {/* Student List */}
          <div className="flex-1 overflow-y-auto">
             {courseStudents.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-full text-slate-400">
                     <Users size={48} className="opacity-20 mb-4"/>
                     <p>Selecciona una clase con alumnos para comenzar.</p>
                 </div>
             ) : (
                 <div className="divide-y divide-slate-100">
                     {courseStudents.map(student => (
                         <div key={student.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                             <div className="flex items-center gap-4">
                                 <img src={student.avatar} alt={student.name} className="w-10 h-10 rounded-full border border-slate-100" />
                                 <div>
                                     <StudentLink id={student.id} name={student.name} className="text-base font-bold" />
                                     <p className="text-xs text-slate-400">Asistencia Global: {student.attendance}%</p>
                                 </div>
                             </div>

                             <div className="flex gap-2">
                                 {/* Present */}
                                 <button 
                                    onClick={() => handleStatusChange(student.id, 'present')}
                                    className={`flex flex-col items-center justify-center w-16 py-2 rounded-lg border transition-all ${statusMap[student.id] === 'present' ? 'bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'}`}
                                 >
                                     <Check size={20} />
                                     <span className="text-[10px] font-bold mt-1">Presente</span>
                                 </button>
                                 
                                 {/* Absent */}
                                 <button 
                                    onClick={() => handleStatusChange(student.id, 'absent')}
                                    className={`flex flex-col items-center justify-center w-16 py-2 rounded-lg border transition-all ${statusMap[student.id] === 'absent' ? 'bg-red-50 border-red-200 text-red-600 shadow-sm' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'}`}
                                 >
                                     <X size={20} />
                                     <span className="text-[10px] font-bold mt-1">Ausente</span>
                                 </button>

                                 {/* Late */}
                                 <button 
                                    onClick={() => handleStatusChange(student.id, 'late')}
                                    className={`flex flex-col items-center justify-center w-16 py-2 rounded-lg border transition-all ${statusMap[student.id] === 'late' ? 'bg-amber-50 border-amber-200 text-amber-600 shadow-sm' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'}`}
                                 >
                                     <Clock size={20} />
                                     <span className="text-[10px] font-bold mt-1">Retraso</span>
                                 </button>

                                 {/* Excused */}
                                 <button 
                                    onClick={() => handleStatusChange(student.id, 'excused')}
                                    className={`hidden sm:flex flex-col items-center justify-center w-16 py-2 rounded-lg border transition-all ${statusMap[student.id] === 'excused' ? 'bg-blue-50 border-blue-200 text-blue-600 shadow-sm' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'}`}
                                 >
                                     <ShieldCheck size={20} />
                                     <span className="text-[10px] font-bold mt-1">Justif.</span>
                                 </button>
                             </div>
                         </div>
                     ))}
                 </div>
             )}
          </div>

          {/* Footer Save Area */}
          <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button 
                onClick={saveAttendance}
                disabled={courseStudents.length === 0}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all ${
                    isSaved 
                    ? 'bg-green-500 shadow-green-200 hover:bg-green-600' 
                    : 'bg-primary shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1'
                }`}
              >
                  {isSaved ? <CheckCircle2 size={20} /> : <Save size={20} />}
                  {isSaved ? '¡Guardado!' : 'Guardar Asistencia'}
              </button>
          </div>
       </div>
    </div>
  );
};

export default AttendanceManager;
