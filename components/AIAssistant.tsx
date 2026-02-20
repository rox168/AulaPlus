
import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Bot, User, Sparkles, Loader2, BookOpen, 
  BarChart3, BrainCircuit, GraduationCap, ChevronDown, 
  Trash2, Copy, Check, MessageSquare, Lightbulb, PenTool
} from 'lucide-react';
import { ChatMessage, Course, Student } from '../types';
import { generateAIResponse } from '../services/geminiService';
import { useAppContext } from '../context/AppContext';
import ReactMarkdown from 'react-markdown';

// --- Types ---
type ContextMode = 'general' | 'course' | 'student';

const SUGGESTIONS = {
    general: [
        { label: 'Planificar semana', prompt: 'Ayúdame a planificar la estructura de clases para esta semana enfocada en aprendizaje activo.', icon: <BookOpen size={14} /> },
        { label: 'Crear Rúbrica', prompt: 'Genera una rúbrica de evaluación para un proyecto de presentación oral (0-10 puntos).', icon: <PenTool size={14} /> },
        { label: 'Dinámica Grupo', prompt: 'Sugiéreme 3 dinámicas rápidas de 5 minutos para empezar la clase con energía.', icon: <Lightbulb size={14} /> }
    ],
    course: [
        { label: 'Generar Examen', prompt: 'Crea un examen corto de 5 preguntas tipo test sobre el temario actual de esta clase.', icon: <BrainCircuit size={14} /> },
        { label: 'Adaptación Curricular', prompt: '¿Cómo puedo adaptar el próximo tema para alumnos con dificultades de atención en esta clase?', icon: <User size={14} /> },
        { label: 'Analizar Clase', prompt: 'Analiza los datos de esta clase. ¿Ves algún patrón preocupante en asistencia o notas?', icon: <BarChart3 size={14} /> }
    ],
    student: [
        { label: 'Informe Padres', prompt: 'Redacta un correo formal para los padres informando sobre su progreso reciente y actitud.', icon: <MessageSquare size={14} /> },
        { label: 'Plan Refuerzo', prompt: 'Crea un plan de ejercicios personalizado para mejorar sus áreas débiles.', icon: <BrainCircuit size={14} /> },
        { label: 'Analizar Alumno', prompt: 'Analiza detalladamente el rendimiento de este alumno y sugiéreme estrategias de motivación.', icon: <BarChart3 size={14} /> }
    ]
};

const AIAssistant: React.FC = () => {
  const { students, courses } = useAppContext();
  
  // --- State ---
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: '¡Hola! Soy **AulaPlus Copilot**. \n\nPuedo ayudarte a planificar clases, analizar el rendimiento de tus alumnos o crear materiales didácticos. \n\nSelecciona un **contexto** arriba (una clase o alumno) para darte respuestas más precisas, o pregúntame algo general.',
      timestamp: new Date()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Context Selection State
  const [contextMode, setContextMode] = useState<ContextMode>('general');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // --- Derived Data ---
  const selectedCourse = courses.find(c => c.id === selectedCourseId) || null;
  const selectedStudent = students.find(s => s.id === selectedStudentId) || null;

  const currentSuggestions = contextMode === 'general' ? SUGGESTIONS.general 
                            : contextMode === 'course' ? SUGGESTIONS.course 
                            : SUGGESTIONS.student;

  // --- Effects ---
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [input]);

  // --- Handlers ---

  const handleSendMessage = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setIsLoading(true);

    try {
      // Build Context Object
      const aiContext = {
          students: students, // Pass all students database
          selectedCourse: contextMode === 'course' ? selectedCourse : null,
          selectedStudent: contextMode === 'student' ? selectedStudent : null
      };

      const responseText = await generateAIResponse(text, aiContext);
      
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "⚠️ Hubo un error al procesar tu solicitud. Por favor, verifica tu conexión.",
        timestamp: new Date(),
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
      setMessages([messages[0]]);
  };

  // --- Render ---

  return (
    <div className="h-[calc(100vh-2rem)] flex gap-4 animate-fade-in">
      
      {/* 1. Context Sidebar (Desktop) / Topbar (Mobile) */}
      {/* For simplicity in this layout, we'll put context selector in the main header and keep it full width */}
      
      <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative">
        
        {/* Header & Context Selector */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/80 backdrop-blur-sm z-10">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                
                {/* Brand */}
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                        <Bot size={24} />
                    </div>
                    <div>
                        <h2 className="font-bold text-slate-800 text-lg leading-tight">AulaPlus Copilot</h2>
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                            <span className="text-xs text-slate-500 font-medium">Online • Gemini 2.0 Flash</span>
                        </div>
                    </div>
                </div>

                {/* Context Switcher */}
                <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-sm w-full md:w-auto">
                    <div className="relative group">
                        <select 
                            value={contextMode}
                            onChange={(e) => {
                                setContextMode(e.target.value as ContextMode);
                                if (e.target.value === 'general') {
                                    setSelectedCourseId('');
                                    setSelectedStudentId('');
                                }
                            }}
                            className="appearance-none bg-transparent pl-3 pr-8 py-2 text-sm font-bold text-slate-700 outline-none cursor-pointer hover:bg-slate-50 rounded-lg transition-colors"
                        >
                            <option value="general">Contexto: General</option>
                            <option value="course">Contexto: Clase</option>
                            <option value="student">Contexto: Alumno</option>
                        </select>
                        <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
                    </div>

                    <div className="w-px h-6 bg-slate-200 mx-1"></div>

                    {/* Sub-selector based on mode */}
                    {contextMode === 'general' && (
                        <span className="text-xs text-slate-400 px-3 italic">Toda la base de datos</span>
                    )}

                    {contextMode === 'course' && (
                        <div className="relative min-w-[150px]">
                            <select 
                                value={selectedCourseId}
                                onChange={(e) => setSelectedCourseId(e.target.value)}
                                className="w-full appearance-none bg-indigo-50 pl-3 pr-8 py-2 text-sm font-medium text-indigo-700 outline-none cursor-pointer rounded-lg border border-indigo-100"
                            >
                                <option value="">Selecciona clase...</option>
                                {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                            </select>
                            <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-indigo-400 pointer-events-none"/>
                        </div>
                    )}

                    {contextMode === 'student' && (
                        <div className="relative min-w-[150px]">
                             <select 
                                value={selectedStudentId}
                                onChange={(e) => setSelectedStudentId(e.target.value)}
                                className="w-full appearance-none bg-indigo-50 pl-3 pr-8 py-2 text-sm font-medium text-indigo-700 outline-none cursor-pointer rounded-lg border border-indigo-100"
                            >
                                <option value="">Selecciona alumno...</option>
                                {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                            <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-indigo-400 pointer-events-none"/>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <button 
                    onClick={handleClearChat}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors hidden md:block"
                    title="Borrar historial"
                >
                    <Trash2 size={18} />
                </button>
            </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-white relative">
            {messages.map((msg) => (
                <div key={msg.id} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex gap-4 max-w-[90%] lg:max-w-[75%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        
                        {/* Avatar */}
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm border ${
                            msg.role === 'user' 
                            ? 'bg-slate-100 border-slate-200' 
                            : 'bg-gradient-to-br from-indigo-500 to-violet-600 border-transparent text-white'
                        }`}>
                            {msg.role === 'user' ? <User size={18} className="text-slate-500" /> : <Sparkles size={18} />}
                        </div>

                        {/* Message Bubble */}
                        <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                            <div className={`py-4 px-6 rounded-2xl shadow-sm text-sm md:text-base relative group ${
                                msg.role === 'user' 
                                ? 'bg-slate-100 text-slate-800 rounded-tr-none' 
                                : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none'
                            }`}>
                                {msg.role === 'model' ? (
                                    <div className="prose prose-sm md:prose-base max-w-none prose-headings:text-slate-800 prose-headings:font-bold prose-p:text-slate-600 prose-a:text-indigo-600 prose-strong:text-indigo-700 prose-code:bg-slate-100 prose-code:text-pink-600 prose-code:px-1 prose-code:rounded prose-ul:list-disc prose-ol:list-decimal">
                                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                                    </div>
                                ) : (
                                    <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                                )}

                                {/* Copy Button (Only for Model) */}
                                {msg.role === 'model' && !msg.isError && (
                                    <button 
                                        onClick={() => handleCopy(msg.text, msg.id)}
                                        className="absolute top-2 right-2 p-1.5 text-slate-300 hover:text-indigo-600 bg-transparent hover:bg-indigo-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                        title="Copiar texto"
                                    >
                                        {copiedId === msg.id ? <Check size={14} /> : <Copy size={14} />}
                                    </button>
                                )}
                            </div>
                            
                            <span className="text-[10px] text-slate-400 mt-2 px-1 font-medium">
                                {msg.role === 'model' ? 'AulaPlus Copilot' : 'Tú'} • {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                        </div>
                    </div>
                </div>
            ))}

            {isLoading && (
                <div className="flex justify-start animate-pulse">
                    <div className="flex gap-4 max-w-[75%]">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center flex-shrink-0">
                             <Bot size={18} className="text-indigo-500" />
                        </div>
                        <div className="bg-white border border-slate-100 py-4 px-6 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-3">
                             <Loader2 size={18} className="animate-spin text-indigo-500" />
                             <span className="text-slate-500 text-sm font-medium">Pensando y analizando datos...</span>
                        </div>
                    </div>
                </div>
            )}
            
            <div ref={messagesEndRef} className="h-4" />
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-6 bg-white border-t border-slate-100 relative z-20">
            
            {/* Suggestions Chips */}
            <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-1">
                {currentSuggestions.map((sug, idx) => (
                    <button 
                        key={idx}
                        onClick={() => handleSendMessage(sug.prompt)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 rounded-lg text-xs font-medium transition-all whitespace-nowrap"
                    >
                        {sug.icon}
                        {sug.label}
                    </button>
                ))}
            </div>

            <div className="relative flex items-end gap-2 bg-slate-50 border border-slate-200 rounded-3xl p-2 shadow-inner focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                        }
                    }}
                    placeholder={`Escribe a Copilot sobre ${contextMode === 'general' ? 'cualquier cosa' : contextMode === 'course' ? 'esta clase' : 'este alumno'}...`}
                    className="w-full bg-transparent border-none focus:ring-0 text-slate-700 placeholder-slate-400 py-3 pl-4 resize-none max-h-32 text-sm md:text-base"
                    rows={1}
                />
                <button 
                    onClick={() => handleSendMessage()}
                    disabled={!input.trim() || isLoading}
                    className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition-all disabled:opacity-50 disabled:scale-90 shadow-md shadow-indigo-200 mb-0.5"
                >
                    <Send size={18} className={isLoading ? 'opacity-0' : 'opacity-100'} />
                    {isLoading && <Loader2 size={18} className="absolute animate-spin" />}
                </button>
            </div>
            
            <div className="text-center mt-2">
                <p className="text-[10px] text-slate-400">
                    La IA puede cometer errores. Revisa la información importante.
                </p>
            </div>
        </div>

      </div>
    </div>
  );
};

export default AIAssistant;
