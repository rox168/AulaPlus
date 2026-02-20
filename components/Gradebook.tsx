
import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Grade, Task } from '../types';
import StudentLink from './StudentLink';
import { 
  ChevronDown, Plus, Calculator, 
  Search, Filter, MoreHorizontal, TrendingUp, Trash2, Check, X
} from 'lucide-react';
import { useLocation } from 'react-router-dom';

const Gradebook: React.FC = () => {
  const { 
    students, courses, tasks, grades, 
    addTask, removeTask, submitGrade, updateStudent, activeCourseId, setActiveCourse 
  } = useAppContext();
  
  const location = useLocation();

  // If no course is active, select the first one by default
  const [selectedCourseId, setSelectedCourseId] = useState<string>(activeCourseId || (courses[0]?.id || ''));
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnName, setNewColumnName] = useState('');

  // Sync internal state with global context changes if needed
  useEffect(() => {
    if (activeCourseId && activeCourseId !== selectedCourseId) {
        setSelectedCourseId(activeCourseId);
    }
  }, [activeCourseId]);

  // Handle incoming navigation state (e.g. from Student Profile)
  useEffect(() => {
      if (location.state && location.state.filterName) {
          setSearchTerm(location.state.filterName);
      }
  }, [location.state]);

  // Derived Data (Memoized for performance)
  const selectedCourse = useMemo(() => courses.find(c => c.id === selectedCourseId), [courses, selectedCourseId]);
  
  // Filter students: Either explicitly enrolled or matching grade (legacy support)
  const courseStudents = useMemo(() => {
    if (!selectedCourse) return [];
    return students.filter(s => 
        (selectedCourse.studentIds?.includes(s.id) || s.grade === selectedCourse.grade) &&
        s.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [selectedCourse, students, searchTerm]);

  const courseTasks = useMemo(() => {
    return tasks
        .filter(t => t.courseId === selectedCourseId)
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }, [tasks, selectedCourseId]);

  // Pre-filter grades for the current course to avoid repeated scans
  const currentCourseGrades = useMemo(() => {
      return grades.filter(g => g.courseId === selectedCourseId);
  }, [grades, selectedCourseId]);

  // --- Handlers ---

  const handleCourseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCourseId(e.target.value);
    setActiveCourse(e.target.value);
  };

  const handleAddColumn = () => {
    if (!newColumnName.trim() || !selectedCourseId) return;
    
    // Ensure unique ID even if clicked rapidly
    const newTask: Task = {
      id: `t_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      courseId: selectedCourseId,
      title: newColumnName,
      dueDate: new Date(),
      completed: false,
      maxPoints: 10 // Default to 10 for Excel view
    };
    
    addTask(newTask);
    setNewColumnName('');
    setIsAddingColumn(false);
  };

  const handleDeleteColumn = (taskId: string) => {
      // Use standard confirm, ensuring logic runs only if confirmed
      if (window.confirm('¿Eliminar esta columna y sus notas?')) {
          removeTask(taskId);
      }
  };

  const handleGradeChange = (studentId: string, taskId: string, value: string) => {
    // 1. Validate Input
    let numValue = parseFloat(value);
    if (value === '') numValue = 0; // Or handle as undefined
    if (isNaN(numValue)) return;
    if (numValue < 0) numValue = 0;
    
    const task = courseTasks.find(t => t.id === taskId);
    const max = task?.maxPoints || 10;
    if (numValue > max) numValue = max;

    // 2. Submit Grade
    const grade: Grade = {
      id: `g_${studentId}_${taskId}`,
      studentId,
      courseId: selectedCourseId,
      taskId,
      score: numValue,
      date: new Date()
    };
    submitGrade(grade);

    // 3. Auto-Calculate & Update Student Profile Performance
    updateStudentPerformance(studentId, numValue, taskId);
  };

  const updateStudentPerformance = (studentId: string, currentScore: number, currentTaskId: string) => {
    const studentGrades = currentCourseGrades.filter(g => g.studentId === studentId);
    
    let totalScore = 0;
    let totalMax = 0;

    courseTasks.forEach(task => {
        let score = 0;
        if (task.id === currentTaskId) {
            score = currentScore;
        } else {
            const g = studentGrades.find(gr => gr.taskId === task.id);
            score = g ? g.score : 0;
        }
        
        totalScore += score;
        totalMax += (task.maxPoints || 10);
    });

    const finalPercentage = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 100;

    updateStudent(studentId, { performance: finalPercentage });
  };

  // Calculations for UI
  const getStudentAverage = (studentId: string) => {
    const studentGrades = currentCourseGrades.filter(g => g.studentId === studentId);
    let total = 0;
    let max = 0;
    
    courseTasks.forEach(t => {
       const g = studentGrades.find(gr => gr.taskId === t.id);
       if (g) total += g.score;
       max += (t.maxPoints || 10);
    });

    if (max === 0) return 0;
    return (total / max) * 10; // Return 0-10 scale for UI
  };

  return (
    <div className="flex flex-col h-full space-y-4 animate-fade-in">
      {/* Header / Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
         <div className="flex items-center gap-4 w-full md:w-auto">
             <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
                 <Calculator size={24} />
             </div>
             <div>
                 <h1 className="text-xl font-bold text-slate-800">Cuaderno de Notas</h1>
                 <p className="text-xs text-slate-500">Edición rápida tipo hoja de cálculo</p>
             </div>
         </div>

         <div className="flex items-center gap-3 w-full md:w-auto">
             <div className="relative flex-1 md:w-64">
                 <select 
                    value={selectedCourseId} 
                    onChange={handleCourseChange}
                    className="w-full pl-3 pr-10 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none appearance-none"
                    disabled={courses.length === 0}
                 >
                    {courses.length === 0 && <option value="">No hay cursos disponibles</option>}
                    {courses.map(c => <option key={c.id} value={c.id}>{c.title} ({c.grade})</option>)}
                 </select>
                 <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
             </div>
             
             <div className="bg-slate-100 p-1 rounded-lg flex items-center">
                 <Search size={16} className="text-slate-400 ml-2" />
                 <input 
                    type="text" 
                    placeholder="Filtrar alumno..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-transparent border-none text-sm p-1.5 focus:outline-none w-32"
                 />
             </div>
         </div>
      </div>

      {/* Excel Grid Container */}
      <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col relative">
          
          {/* Main Scroll Area */}
          <div className="flex-1 overflow-auto custom-scrollbar">
              <table className="w-full border-collapse text-sm">
                  <thead className="bg-slate-50 sticky top-0 z-20 shadow-sm">
                      <tr>
                          {/* Sticky First Column: Student Name */}
                          <th className="sticky left-0 bg-slate-50 z-30 p-0 border-b border-r border-slate-200 min-w-[200px] w-[250px]">
                              <div className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2 h-full">
                                  <Filter size={14} /> Alumno
                              </div>
                          </th>
                          
                          {/* Dynamic Task Columns */}
                          {courseTasks.map(task => (
                              <th key={task.id} className="min-w-[100px] border-b border-r border-slate-200 p-0 align-top">
                                  {/* Container Wrapper to handle positioning context correctly in sticky headers */}
                                  <div className="relative w-full h-full px-2 py-3 flex flex-col items-center justify-center group">
                                      <span className="font-bold text-slate-700 truncate w-full text-center" title={task.title}>{task.title}</span>
                                      <span className="text-[10px] font-normal text-slate-400 bg-white px-1.5 rounded border border-slate-100 mt-1">
                                          Max: {task.maxPoints}
                                      </span>

                                      {/* Delete Column Button - Positioned absolutely within the wrapper div */}
                                      <div className="absolute top-1 right-1 z-50">
                                        <button 
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleDeleteColumn(task.id);
                                            }}
                                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all bg-white/60 backdrop-blur-sm shadow-sm cursor-pointer"
                                            title="Eliminar columna"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                      </div>
                                  </div>
                              </th>
                          ))}

                          {/* Add Column Button */}
                          <th className="min-w-[120px] border-b border-r border-slate-200 px-2 py-3 bg-slate-50/50">
                              {!isAddingColumn ? (
                                  <button 
                                    onClick={() => setIsAddingColumn(true)}
                                    disabled={!selectedCourseId}
                                    className="flex items-center justify-center gap-1 text-slate-400 hover:text-emerald-600 w-full h-full transition-colors font-medium text-xs disabled:opacity-50"
                                  >
                                      <Plus size={16} /> Añadir Columna
                                  </button>
                              ) : (
                                  <div className="flex flex-col gap-2 p-1 animate-fade-in">
                                      <input 
                                        autoFocus
                                        className="w-full text-xs p-1 border rounded"
                                        placeholder="Nombre..."
                                        value={newColumnName}
                                        onChange={(e) => setNewColumnName(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddColumn()}
                                        onClick={(e) => e.stopPropagation()}
                                      />
                                      <div className="flex gap-1 justify-center">
                                          <button onClick={handleAddColumn} className="text-emerald-600 bg-emerald-100 hover:bg-emerald-200 p-1 rounded transition-colors"><Check size={16}/></button>
                                          <button onClick={() => setIsAddingColumn(false)} className="text-red-500 hover:bg-red-50 p-1 rounded transition-colors"><X size={16} /></button>
                                      </div>
                                  </div>
                              )}
                          </th>

                          {/* Average Column */}
                          <th className="sticky right-0 bg-slate-100 z-20 border-b border-l border-slate-200 min-w-[100px]">
                               <div className="px-4 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-wider">
                                   Promedio
                               </div>
                          </th>
                      </tr>
                  </thead>
                  
                  <tbody className="divide-y divide-slate-100">
                      {courseStudents.map((student, idx) => {
                          const avg = getStudentAverage(student.id);
                          return (
                            <tr key={student.id} className="hover:bg-blue-50/30 group transition-colors">
                                {/* Sticky Student Name */}
                                <td className="sticky left-0 bg-white group-hover:bg-blue-50/30 z-10 border-r border-slate-100 px-4 py-2">
                                    <div className="flex items-center gap-3">
                                        <div className="font-mono text-xs text-slate-300 w-4">{idx + 1}</div>
                                        <img src={student.avatar} className="w-8 h-8 rounded-full border border-slate-100" alt="" />
                                        <div className="flex-1 min-w-0">
                                            <StudentLink id={student.id} name={student.name} className="truncate block text-sm" />
                                        </div>
                                    </div>
                                </td>

                                {/* Grade Inputs */}
                                {courseTasks.map(task => {
                                    const grade = currentCourseGrades.find(g => g.studentId === student.id && g.taskId === task.id);
                                    return (
                                        <td key={task.id} className="border-r border-slate-100 p-0 relative">
                                            <input 
                                                type="number"
                                                min="0"
                                                max={task.maxPoints}
                                                step="0.1"
                                                className={`w-full h-full min-h-[44px] text-center bg-transparent focus:bg-white focus:ring-2 focus:ring-inset focus:ring-emerald-500 outline-none transition-all font-medium ${
                                                    grade?.score !== undefined && grade.score < 5 ? 'text-red-500' : 'text-slate-700'
                                                }`}
                                                placeholder="-"
                                                defaultValue={grade?.score}
                                                onBlur={(e) => handleGradeChange(student.id, task.id, e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                                                }}
                                            />
                                        </td>
                                    );
                                })}

                                {/* Empty Spacer Column */}
                                <td className="border-r border-slate-100 bg-slate-50/20"></td>

                                {/* Average */}
                                <td className="sticky right-0 bg-slate-50 group-hover:bg-blue-100/30 border-l border-slate-200 px-2 py-2 text-center">
                                    <div className={`inline-flex items-center gap-1 font-bold px-2 py-1 rounded-md text-sm ${
                                        avg >= 5 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                        {avg.toFixed(1)}
                                        {avg >= 5 ? <TrendingUp size={12}/> : <MoreHorizontal size={12}/>}
                                    </div>
                                </td>
                            </tr>
                          );
                      })}
                  </tbody>
              </table>
              
              {courseStudents.length === 0 && (
                  <div className="p-10 text-center text-slate-400">
                      {courses.length === 0 
                        ? <p>No hay cursos creados. Ve a Aula Virtual para crear uno.</p>
                        : <p>No hay alumnos matriculados en esta clase que coincidan con el filtro.</p>
                      }
                  </div>
              )}
          </div>
          
          {/* Footer Stats */}
          <div className="bg-slate-50 border-t border-slate-200 p-3 flex justify-between items-center text-xs text-slate-500">
              <div>
                  {courseStudents.length} filas • {courseTasks.length} columnas
              </div>
              <div className="flex gap-4">
                  <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Aprobado ({'>'}5)</div>
                  <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500"></div> Suspenso ({'<'}5)</div>
              </div>
          </div>
      </div>
    </div>
  );
};

export default Gradebook;
