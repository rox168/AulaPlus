
import React, { useState } from 'react';
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, 
  MapPin, AlignLeft, Plus, X, Trash2, CheckCircle, AlertTriangle, Sparkles, BookOpen, MoreHorizontal
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { CalendarEvent, EventType, Course } from '../types';
import { generateAIResponse } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';

// Updated colors for a more modern, compact look (solid backgrounds for better readability)
const EVENT_TYPES: { type: EventType; color: string; label: string; border: string }[] = [
  { type: 'class', color: 'bg-blue-50 text-blue-700', border: 'border-blue-500', label: 'Clase' },
  { type: 'exam', color: 'bg-red-50 text-red-700', border: 'border-red-500', label: 'Examen' },
  { type: 'assignment', color: 'bg-amber-50 text-amber-700', border: 'border-amber-500', label: 'Entrega' },
  { type: 'meeting', color: 'bg-purple-50 text-purple-700', border: 'border-purple-500', label: 'Reunión' },
  { type: 'personal', color: 'bg-emerald-50 text-emerald-700', border: 'border-emerald-500', label: 'Personal' },
];

const CalendarManager: React.FC = () => {
  const { events, addEvent, removeEvent, updateEvent, courses } = useAppContext();
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  
  // AI Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<CalendarEvent>>({
    title: '', type: 'class', time: '09:00', endTime: '10:00', description: '', location: ''
  });

  // Calendar Logic
  const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay(); // 0 = Sunday

  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  const handleToday = () => setCurrentDate(new Date());

  const handleDateClick = (day: number) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(newDate);
    setFormData({ ...formData, title: '', type: 'class', time: '09:00', endTime: '10:00', description: '', location: '' });
    setEditingEventId(null);
    setIsModalOpen(true);
  };

  const handleEventClick = (e: React.MouseEvent, event: CalendarEvent) => {
    e.stopPropagation();
    setEditingEventId(event.id);
    setSelectedDate(new Date(event.date));
    setFormData({
        title: event.title,
        type: event.type,
        time: event.time,
        endTime: event.endTime || '',
        description: event.description || '',
        location: event.location || ''
    });
    setIsModalOpen(true);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !formData.title) return;

    if (editingEventId) {
        updateEvent(editingEventId, {
            ...formData,
            date: selectedDate
        });
    } else {
        const newEvent: CalendarEvent = {
            id: Date.now().toString(),
            title: formData.title!,
            date: selectedDate,
            time: formData.time || '00:00',
            endTime: formData.endTime,
            type: formData.type || 'class',
            description: formData.description,
            location: formData.location
        };
        addEvent(newEvent);
    }
    setIsModalOpen(false);
  };

  const handleDeleteEvent = () => {
    if (editingEventId && confirm('¿Eliminar este evento?')) {
        removeEvent(editingEventId);
        setIsModalOpen(false);
    }
  };

  const handleAIAnalysis = async () => {
      setIsAnalyzing(true);
      setAiAnalysis(null);
      
      // Filter events for current month
      const monthEvents = events.filter(e => 
          new Date(e.date).getMonth() === currentDate.getMonth() && 
          new Date(e.date).getFullYear() === currentDate.getFullYear()
      );

      const prompt = `Analiza la carga de trabajo docente y estudiantil para este mes basado en estos eventos:
      ${JSON.stringify(monthEvents.map(e => ({ title: e.title, date: e.date, type: e.type })))}
      
      Identifica:
      1. Semanas con sobrecarga de exámenes o entregas.
      2. Sugerencias para redistribuir la carga.
      3. Conflictos potenciales.
      Responde en Markdown breve.`;

      try {
          const response = await generateAIResponse(prompt);
          setAiAnalysis(response);
      } catch (err) {
          setAiAnalysis("No se pudo conectar con el servicio de IA.");
      } finally {
          setIsAnalyzing(false);
      }
  };

  // Helper to get recurring classes
  const getClassesForDate = (date: Date): CalendarEvent[] => {
    const dayNameMap: { [key: string]: number } = {
        'Domingo': 0, 'Lunes': 1, 'Martes': 2, 'Miércoles': 3, 'Jueves': 4, 'Viernes': 5, 'Sábado': 6
    };
    const dayOfWeek = date.getDay();
    const classes: CalendarEvent[] = [];

    courses.forEach(course => {
        let matchesDay = false;
        // Check if schedule string contains the day name corresponding to the date
        for (const [dayName, dayIndex] of Object.entries(dayNameMap)) {
            if (course.schedule.includes(dayName) && dayIndex === dayOfWeek) {
                matchesDay = true;
                break;
            }
        }

        if (matchesDay) {
            const timeMatch = course.schedule.match(/(\d{2}:\d{2})/);
            const time = timeMatch ? timeMatch[0] : '00:00';
            classes.push({
                id: `class-${course.id}-${date.getDate()}`,
                courseId: course.id,
                title: course.title,
                date: date,
                time: time,
                type: 'class',
                description: `Clase regular de ${course.grade}`,
                color: 'bg-slate-50 text-slate-600 border-l-2 border-slate-300' // Recurring style
            });
        }
    });

    return classes;
  };

  // Render Grid
  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const blanks = Array(firstDayOfMonth).fill(null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    
    return [...blanks, ...days].map((day, index) => {
      if (!day) return <div key={`blank-${index}`} className="bg-slate-50/30 border border-slate-100 min-h-[120px]"></div>;

      const currentDayDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const isToday = new Date().toDateString() === currentDayDate.toDateString();
      
      // Manual events
      const dayEvents = events.filter(e => new Date(e.date).toDateString() === currentDayDate.toDateString());
      
      // Recurring classes
      const recurringClasses = getClassesForDate(currentDayDate);
      
      // Merge and sort
      const allEvents = [...recurringClasses, ...dayEvents].sort((a, b) => a.time.localeCompare(b.time));

      // Limit displayed events for better UI
      const MAX_DISPLAY_EVENTS = 4;
      const displayEvents = allEvents.slice(0, MAX_DISPLAY_EVENTS);
      const hiddenCount = allEvents.length - MAX_DISPLAY_EVENTS;

      return (
        <div 
            key={day} 
            onClick={() => handleDateClick(day)}
            className={`min-h-[140px] border border-slate-100 p-1.5 relative group hover:bg-slate-50 transition-colors cursor-pointer flex flex-col gap-1 ${isToday ? 'bg-indigo-50/20' : 'bg-white'}`}
        >
          {/* Date Header */}
          <div className="flex justify-between items-start mb-1 px-1">
             <span className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-primary text-white shadow-md shadow-indigo-200' : 'text-slate-700'}`}>
                 {day}
             </span>
             {day === 1 && <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">{currentDate.toLocaleDateString('es-ES', { month: 'short' })}</span>}
          </div>
          
          {/* Events List */}
          <div className="flex-1 flex flex-col gap-1 w-full">
             {displayEvents.map(event => {
                 const isRecurring = event.id.startsWith('class-');
                 const typeStyle = EVENT_TYPES.find(t => t.type === event.type);
                 
                 // Fallback style
                 const styleClass = isRecurring 
                    ? (event.color || 'bg-slate-50 text-slate-600 border-l-2 border-slate-300') 
                    : `${typeStyle?.color || 'bg-slate-100 text-slate-600'} border-l-2 ${typeStyle?.border || 'border-slate-300'}`;

                 return (
                     <div 
                        key={event.id}
                        onClick={(e) => {
                            if (isRecurring) {
                                e.stopPropagation();
                                if (event.courseId) {
                                    navigate('/courses'); 
                                }
                            } else {
                                handleEventClick(e, event);
                            }
                        }}
                        className={`text-[10px] px-1.5 py-1 rounded-r-md truncate font-medium cursor-pointer transition-all hover:brightness-95 flex items-center gap-1.5 ${styleClass}`}
                        title={`${event.time} - ${event.title}`}
                     >
                         <span className="opacity-70 font-mono text-[9px]">{event.time}</span>
                         <span className="truncate">{event.title}</span>
                     </div>
                 );
             })}
             
             {/* View More Indicator */}
             {hiddenCount > 0 && (
                 <div className="text-[10px] text-slate-400 font-bold px-2 py-0.5 hover:text-primary transition-colors flex items-center gap-1">
                     <Plus size={10} /> {hiddenCount} más...
                 </div>
             )}
          </div>
          
          {/* Add Button (Hover) */}
          <button className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-slate-300 hover:text-primary hover:bg-slate-100 p-1 rounded transition-all">
             <Plus size={14} />
          </button>
        </div>
      );
    });
  };

  return (
    <div className="h-full flex flex-col space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-sm gap-4">
         <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
             <h1 className="text-xl sm:text-2xl font-bold text-slate-800 capitalize flex items-center gap-2">
                 <CalendarIcon className="text-primary hidden sm:block" size={24}/>
                 {currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
             </h1>
             <div className="flex items-center bg-slate-100 rounded-lg p-1">
                 <button onClick={handlePrevMonth} className="p-1.5 hover:bg-white rounded-md shadow-sm transition-all text-slate-600"><ChevronLeft size={18} /></button>
                 <button onClick={handleToday} className="px-4 py-1 text-sm font-bold text-slate-600 hover:text-slate-900">Hoy</button>
                 <button onClick={handleNextMonth} className="p-1.5 hover:bg-white rounded-md shadow-sm transition-all text-slate-600"><ChevronRight size={18} /></button>
             </div>
         </div>
         
         <div className="flex gap-2 w-full sm:w-auto">
             <button 
                onClick={handleAIAnalysis}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg shadow-sm hover:shadow-md transition-all font-medium text-xs sm:text-sm"
             >
                 {isAnalyzing ? <Sparkles size={16} className="animate-spin" /> : <Sparkles size={16} />}
                 {isAnalyzing ? 'Analizando...' : 'Analizar Carga'}
             </button>
             <button 
                onClick={() => handleDateClick(new Date().getDate())}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white rounded-lg shadow-sm hover:bg-indigo-700 transition-colors font-medium text-xs sm:text-sm"
             >
                 <Plus size={18} /> Nuevo
             </button>
         </div>
      </div>
      
      {/* AI Analysis Result */}
      {aiAnalysis && (
          <div className="bg-purple-50 border border-purple-100 p-4 rounded-xl relative animate-fade-in shadow-sm">
              <button onClick={() => setAiAnalysis(null)} className="absolute top-3 right-3 text-purple-400 hover:text-purple-700 bg-purple-100 rounded-full p-1 transition-colors"><X size={14}/></button>
              <h3 className="font-bold text-purple-800 flex items-center gap-2 mb-2"><Sparkles size={16}/> Análisis de Carga Académica</h3>
              <div className="prose prose-sm prose-purple max-w-none text-slate-700">
                  <ReactMarkdown>{aiAnalysis}</ReactMarkdown>
              </div>
          </div>
      )}

      {/* Calendar Grid */}
      <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          {/* Days Header */}
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
              {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
                  <div key={day} className="py-3 text-center text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {day}
                  </div>
              ))}
          </div>
          {/* Days Grid */}
          <div className="grid grid-cols-7 flex-1 overflow-y-auto">
              {renderCalendarDays()}
          </div>
      </div>

      {/* Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-fade-in-up border border-white/20" onClick={(e) => e.stopPropagation()}>
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                    <h3 className="font-bold text-slate-800 text-lg">{editingEventId ? 'Editar Evento' : 'Nuevo Evento'}</h3>
                    <div className="flex gap-2">
                        {editingEventId && (
                            <button onClick={handleDeleteEvent} className="text-slate-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 size={18} />
                            </button>
                        )}
                        <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-200 rounded-lg transition-colors">
                            <X size={20} />
                        </button>
                    </div>
                </div>
                
                <form onSubmit={handleSaveEvent} className="p-6 space-y-5">
                    <div>
                        <input 
                            type="text" 
                            required
                            placeholder="Título del evento" 
                            value={formData.title}
                            onChange={(e) => setFormData({...formData, title: e.target.value})}
                            className="w-full text-xl font-bold border-b-2 border-slate-100 focus:border-primary focus:outline-none py-2 placeholder-slate-300 text-slate-800 transition-colors"
                            autoFocus
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 sm:col-span-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Tipo de Evento</label>
                            <select 
                                value={formData.type}
                                onChange={(e) => setFormData({...formData, type: e.target.value as EventType})}
                                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                            >
                                {EVENT_TYPES.map(t => <option key={t.type} value={t.type}>{t.label}</option>)}
                            </select>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Hora Inicio</label>
                            <input 
                                type="time" 
                                value={formData.time}
                                onChange={(e) => setFormData({...formData, time: e.target.value})}
                                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm text-slate-600">
                         <CalendarIcon size={18} className="text-primary"/>
                         <span className="font-medium">{selectedDate?.toLocaleDateString('es-ES', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})}</span>
                    </div>

                    <div>
                        <div className="relative">
                            <MapPin className="absolute top-3 left-3 text-slate-400" size={18} />
                            <input 
                                type="text"
                                placeholder="Ubicación (Aula, Zoom...)"
                                value={formData.location}
                                onChange={(e) => setFormData({...formData, location: e.target.value})}
                                className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="relative">
                            <AlignLeft className="absolute top-3 left-3 text-slate-400" size={18} />
                            <textarea 
                                placeholder="Descripción o notas adicionales..."
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                                className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none resize-none h-28 transition-all"
                            />
                        </div>
                    </div>

                    <div className="pt-2 flex justify-end border-t border-slate-100 mt-2">
                        <button 
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="px-5 py-2.5 text-slate-500 hover:bg-slate-100 rounded-xl font-bold text-sm mr-2 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit"
                            className="bg-primary text-white px-8 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 text-sm"
                        >
                            Guardar Evento
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default CalendarManager;
