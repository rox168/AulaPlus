
import React, { useState } from 'react';
import { 
  ClipboardList, Plus, Sparkles, Trash2, Edit, Save, X, 
  ChevronRight, LayoutGrid, CheckCircle, Copy, FileText, Loader2 
} from 'lucide-react';
import { Rubric, RubricCriterion, RubricLevel } from '../types';
import { generateRubricContent } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

// Mock Data
const MOCK_LEVELS: RubricLevel[] = [
  { id: 'l1', label: 'Excelente', score: 10, color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { id: 'l2', label: 'Bueno', score: 8, color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { id: 'l3', label: 'Mejorable', score: 6, color: 'bg-amber-100 text-amber-800 border-amber-200' },
  { id: 'l4', label: 'Insuficiente', score: 4, color: 'bg-red-100 text-red-800 border-red-200' },
];

const INITIAL_RUBRICS: Rubric[] = [
  {
    id: 'r1',
    title: 'Ensayo Literario',
    subject: 'Lengua y Literatura',
    lastModified: new Date(),
    levels: MOCK_LEVELS,
    criteria: [
      { id: 'c1', title: 'Estructura y Organización', weight: 30, cells: { 'l1': 'Estructura clara y lógica...', 'l2': 'Estructura adecuada...', 'l3': 'Algo desorganizado...', 'l4': 'Caótico sin estructura...' } },
      { id: 'c2', title: 'Argumentación', weight: 40, cells: { 'l1': 'Argumentos sólidos...', 'l2': 'Argumentos válidos...', 'l3': 'Argumentos débiles...', 'l4': 'Sin argumentos...' } },
      { id: 'c3', title: 'Ortografía y Gramática', weight: 30, cells: { 'l1': 'Sin errores...', 'l2': 'Pocos errores...', 'l3': 'Varios errores...', 'l4': 'Muchos errores...' } }
    ]
  }
];

const RubricsManager: React.FC = () => {
  const [rubrics, setRubrics] = useState<Rubric[]>(INITIAL_RUBRICS);
  const [selectedRubricId, setSelectedRubricId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  
  // AI Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationTopic, setGenerationTopic] = useState('');
  const [generationGrade, setGenerationGrade] = useState('');
  const [generatedContent, setGeneratedContent] = useState<string | null>(null);

  const activeRubric = rubrics.find(r => r.id === selectedRubricId);

  const handleCreateRubric = () => {
    const newRubric: Rubric = {
      id: `r_${Date.now()}`,
      title: 'Nueva Rúbrica',
      subject: 'General',
      lastModified: new Date(),
      levels: MOCK_LEVELS,
      criteria: [
        { id: `c_${Date.now()}`, title: 'Criterio 1', weight: 100, cells: { 'l1': 'Descripción excelente', 'l2': 'Descripción buena', 'l3': 'Descripción regular', 'l4': 'Descripción insuficiente' } }
      ]
    };
    setRubrics([...rubrics, newRubric]);
    setSelectedRubricId(newRubric.id);
    setIsCreating(false);
  };

  const handleDeleteRubric = (id: string) => {
    if (confirm('¿Eliminar esta rúbrica?')) {
      setRubrics(rubrics.filter(r => r.id !== id));
      if (selectedRubricId === id) setSelectedRubricId(null);
    }
  };

  const handleGenerateAI = async () => {
    if (!generationTopic) return;
    setIsGenerating(true);
    setGeneratedContent(null);
    try {
        const content = await generateRubricContent(generationTopic, generationGrade || 'General');
        setGeneratedContent(content);
    } catch (e) {
        setGeneratedContent("Error al generar. Inténtalo de nuevo.");
    } finally {
        setIsGenerating(false);
    }
  };

  const handleApplyAI = () => {
      // In a real app, we would parse the markdown table to JSON. 
      // For this UI demo, we will just create a "Text Based" rubric placeholder 
      // or instruct the user to copy-paste.
      const newRubric: Rubric = {
          id: `r_ai_${Date.now()}`,
          title: `Rúbrica: ${generationTopic}`,
          subject: generationGrade || 'Generada por IA',
          lastModified: new Date(),
          levels: MOCK_LEVELS,
          criteria: [
              { id: 'c1', title: 'Contenido Generado (Ver detalles)', weight: 100, cells: { 'l1': 'Ver tabla generada...', 'l2': '...', 'l3': '...', 'l4': '...' } }
          ]
      };
      setRubrics([...rubrics, newRubric]);
      setSelectedRubricId(newRubric.id);
      setIsCreating(false);
      setGeneratedContent(null); // Clear modal
  };

  return (
    <div className="h-full flex flex-col md:flex-row gap-6 animate-fade-in">
      {/* Sidebar List */}
      <div className="w-full md:w-80 flex flex-col gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800 flex items-center gap-2">
                <ClipboardList size={20} className="text-primary"/> Mis Rúbricas
            </h2>
            <button 
                onClick={() => setIsCreating(true)}
                className="p-2 bg-primary text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md"
            >
                <Plus size={18} />
            </button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {rubrics.map(rubric => (
                <div 
                    key={rubric.id}
                    onClick={() => setSelectedRubricId(rubric.id)}
                    className={`p-4 rounded-xl cursor-pointer border transition-all relative group ${
                        selectedRubricId === rubric.id 
                        ? 'bg-indigo-50 border-indigo-200 shadow-sm' 
                        : 'bg-white border-slate-100 hover:border-indigo-100 hover:bg-slate-50'
                    }`}
                >
                    <h3 className={`font-bold text-sm ${selectedRubricId === rubric.id ? 'text-indigo-900' : 'text-slate-700'}`}>{rubric.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{rubric.subject}</p>
                    <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
                        <FileText size={10} /> {rubric.criteria.length} Criterios
                    </p>
                    
                    <button 
                        onClick={(e) => { e.stopPropagation(); handleDeleteRubric(rubric.id); }}
                        className="absolute top-3 right-3 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden relative">
          {!activeRubric ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                      <LayoutGrid size={40} className="opacity-20" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-600">Selecciona o crea una rúbrica</h3>
                  <p className="text-sm max-w-md mt-2">Las rúbricas te ayudan a evaluar de forma objetiva y transparente. Selecciona una del menú o crea una nueva con ayuda de la IA.</p>
                  <button 
                    onClick={() => setIsCreating(true)}
                    className="mt-6 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
                  >
                      Crear Nueva Rúbrica
                  </button>
              </div>
          ) : (
              <div className="flex flex-col h-full">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50">
                      <div>
                          <input 
                            className="text-2xl font-bold text-slate-800 bg-transparent border-none focus:ring-0 p-0 placeholder-slate-400 w-full"
                            value={activeRubric.title}
                            readOnly // For demo simplicity
                          />
                          <p className="text-sm text-slate-500 mt-1">{activeRubric.subject} • Editado el {activeRubric.lastModified.toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-2">
                          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 font-medium text-sm">
                              <Copy size={16} /> Duplicar
                          </button>
                          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium text-sm shadow-sm">
                              <Save size={16} /> Guardar
                          </button>
                      </div>
                  </div>

                  <div className="flex-1 overflow-auto p-6 custom-scrollbar">
                      {/* Rubric Grid */}
                      <div className="min-w-[800px]">
                          {/* Header Row */}
                          <div className="flex gap-4 mb-4">
                              <div className="w-1/4 p-4 bg-slate-100 rounded-xl font-bold text-slate-700 flex items-center justify-center text-sm uppercase tracking-wider">
                                  Criterios
                              </div>
                              <div className="flex-1 grid grid-cols-4 gap-4">
                                  {activeRubric.levels.map(level => (
                                      <div key={level.id} className={`p-3 rounded-xl text-center border ${level.color}`}>
                                          <div className="font-bold text-sm">{level.label}</div>
                                          <div className="text-xs opacity-80 font-mono">{level.score} pts</div>
                                      </div>
                                  ))}
                              </div>
                          </div>

                          {/* Rows */}
                          <div className="space-y-4">
                              {activeRubric.criteria.map(criterion => (
                                  <div key={criterion.id} className="flex gap-4 group">
                                      {/* Criterion Header */}
                                      <div className="w-1/4 p-4 bg-white border-2 border-slate-100 rounded-xl flex flex-col justify-center relative group-hover:border-indigo-100 transition-colors">
                                          <input 
                                            className="font-bold text-slate-800 text-sm bg-transparent outline-none w-full" 
                                            value={criterion.title} 
                                            readOnly 
                                          />
                                          <div className="text-xs text-slate-400 mt-1 bg-slate-50 inline-block px-2 py-0.5 rounded w-fit">
                                              Peso: {criterion.weight}%
                                          </div>
                                      </div>

                                      {/* Level Cells */}
                                      <div className="flex-1 grid grid-cols-4 gap-4">
                                          {activeRubric.levels.map(level => (
                                              <div key={level.id} className="p-3 bg-white border border-slate-100 rounded-xl text-xs text-slate-600 hover:shadow-sm hover:border-slate-300 transition-all cursor-text min-h-[100px] flex items-start">
                                                  {criterion.cells[level.id] || "..."}
                                              </div>
                                          ))}
                                      </div>
                                  </div>
                              ))}
                          </div>
                          
                          <button className="w-full py-4 mt-6 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 font-bold hover:border-indigo-300 hover:text-indigo-500 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2">
                              <Plus size={20} /> Añadir Criterio
                          </button>
                      </div>
                  </div>
              </div>
          )}
      </div>

      {/* AI GENERATION MODAL */}
      {isCreating && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] animate-fade-in-up">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-indigo-50/50 rounded-t-2xl">
                      <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                          <Sparkles size={20} className="text-indigo-600"/> Generador de Rúbricas IA
                      </h3>
                      <button onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-slate-600">
                          <X size={24} />
                      </button>
                  </div>

                  <div className="p-6 flex-1 overflow-y-auto custom-scrollbar">
                      {!generatedContent ? (
                          <div className="space-y-6">
                              <div>
                                  <label className="block text-sm font-bold text-slate-700 mb-2">Tema o Actividad a Evaluar</label>
                                  <input 
                                    autoFocus
                                    type="text" 
                                    placeholder="Ej. Presentación oral sobre Energías Renovables"
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/50 outline-none"
                                    value={generationTopic}
                                    onChange={(e) => setGenerationTopic(e.target.value)}
                                  />
                              </div>
                              <div>
                                  <label className="block text-sm font-bold text-slate-700 mb-2">Nivel Educativo</label>
                                  <select 
                                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/50 outline-none bg-white"
                                    value={generationGrade}
                                    onChange={(e) => setGenerationGrade(e.target.value)}
                                  >
                                      <option value="">Seleccionar nivel...</option>
                                      <option value="3º ESO">3º ESO</option>
                                      <option value="4º ESO">4º ESO</option>
                                      <option value="1º Bachillerato">1º Bachillerato</option>
                                      <option value="2º Bachillerato">2º Bachillerato</option>
                                  </select>
                              </div>

                              <div className="grid grid-cols-2 gap-4 pt-4">
                                  <button 
                                    onClick={handleCreateRubric}
                                    className="py-3 px-4 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                                  >
                                      Crear Manualmente
                                  </button>
                                  <button 
                                    onClick={handleGenerateAI}
                                    disabled={!generationTopic || isGenerating}
                                    className="py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all disabled:opacity-50 disabled:scale-100 disabled:shadow-none flex items-center justify-center gap-2"
                                  >
                                      {isGenerating ? <Loader2 size={20} className="animate-spin"/> : <Sparkles size={20} />}
                                      {isGenerating ? 'Generando...' : 'Generar Rúbrica'}
                                  </button>
                              </div>
                          </div>
                      ) : (
                          <div className="space-y-4">
                              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm max-h-[300px] overflow-y-auto">
                                  <div className="prose prose-sm max-w-none">
                                      <ReactMarkdown>{generatedContent}</ReactMarkdown>
                                  </div>
                              </div>
                              <p className="text-xs text-slate-500 text-center">
                                  Revisa la propuesta generada. Al guardar, se creará una plantilla basada en este contenido.
                              </p>
                          </div>
                      )}
                  </div>

                  {generatedContent && (
                      <div className="p-6 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex justify-end gap-3">
                          <button onClick={() => setGeneratedContent(null)} className="px-4 py-2 text-slate-600 hover:bg-white rounded-lg transition-colors font-medium">Atrás</button>
                          <button onClick={handleApplyAI} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold shadow-md flex items-center gap-2">
                              <CheckCircle size={18} /> Usar esta Rúbrica
                          </button>
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

export default RubricsManager;
