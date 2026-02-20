
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Dices, Clock, Users, Mic, Play, Pause, RotateCcw, 
  Volume2, User, RefreshCw, X, BookOpen, ChevronDown,
  Trophy, Minus, Plus, Box, BarChart2, Circle, AlertCircle, Disc, CheckSquare, Square,
  Music, Type, QrCode, Hash, Megaphone, Smartphone, Languages, StopCircle,
  Timer, ListTodo, Trash2, Check
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { Student } from '../types';

type ToolType = 'picker' | 'timer' | 'stopwatch' | 'groups' | 'noise' | 'scoreboard' | 'dice' | 'poll' | 'traffic' | 'roulette' | 'soundboard' | 'tts' | 'checklist' | 'qr' | 'randomnum';
type PollOption = 'A' | 'B' | 'C' | 'D';

const ClassroomTools: React.FC = () => {
  const { students, courses, activeCourseId } = useAppContext();
  const [activeTool, setActiveTool] = useState<ToolType>('picker');
  
  // Class Filter State
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>(activeCourseId || 'all');
  
  useEffect(() => {
    if (activeCourseId) {
        setSelectedCourseFilter(activeCourseId);
    }
  }, [activeCourseId]);

  const availableStudents = useMemo(() => {
    if (selectedCourseFilter === 'all') {
        return students;
    }
    const course = courses.find(c => c.id === selectedCourseFilter);
    if (course) {
        return students.filter(s => 
            (course.studentIds?.includes(s.id) || s.grade === course.grade)
        );
    }
    return students;
  }, [students, courses, selectedCourseFilter]);

  // --- Picker State ---
  const [pickedStudent, setPickedStudent] = useState<Student | null>(null);
  const [isPicking, setIsPicking] = useState(false);

  // --- Timer State ---
  const [timeLeft, setTimeLeft] = useState(300);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [initialTime, setInitialTime] = useState(300);
  const timerRef = useRef<number | null>(null);

  // --- Stopwatch State ---
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
  const stopwatchRef = useRef<number | null>(null);

  // --- Groups State ---
  const [groupSize, setGroupSize] = useState(4);
  const [groups, setGroups] = useState<Student[][]>([]);

  // --- Noise State ---
  const [noiseLevel, setNoiseLevel] = useState(20);

  // --- Scoreboard State ---
  const [teams, setTeams] = useState([
    { id: 1, name: 'Equipo Rojo', score: 0, color: 'bg-red-500', text: 'text-red-600', border: 'border-red-200', bgSoft: 'bg-red-50' },
    { id: 2, name: 'Equipo Azul', score: 0, color: 'bg-blue-500', text: 'text-blue-600', border: 'border-blue-200', bgSoft: 'bg-blue-50' },
    { id: 3, name: 'Equipo Verde', score: 0, color: 'bg-emerald-500', text: 'text-emerald-600', border: 'border-emerald-200', bgSoft: 'bg-emerald-50' },
    { id: 4, name: 'Equipo Amarillo', score: 0, color: 'bg-amber-400', text: 'text-amber-600', border: 'border-amber-200', bgSoft: 'bg-amber-50' },
  ]);

  // --- Dice State ---
  const [diceCount, setDiceCount] = useState(1);
  const [diceValues, setDiceValues] = useState<number[]>([1]);
  const [isRolling, setIsRolling] = useState(false);

  // --- Poll State ---
  const [pollVotes, setPollVotes] = useState<Record<PollOption, number>>({ A: 0, B: 0, C: 0, D: 0 });

  // --- Traffic Light State ---
  const [trafficLight, setTrafficLight] = useState<'red' | 'yellow' | 'green'>('green');

  // --- Roulette State ---
  const [rouletteRotation, setRouletteRotation] = useState(0);
  const [isRouletteSpinning, setIsRouletteSpinning] = useState(false);
  const [rouletteWinner, setRouletteWinner] = useState<Student | null>(null);
  const [excludedStudentIds, setExcludedStudentIds] = useState<string[]>([]);
  
  // --- NEW TOOLS STATE ---
  
  // Soundboard
  const [activeSound, setActiveSound] = useState<string | null>(null);

  // TTS (Text to Speech)
  const [ttsText, setTtsText] = useState('Bienvenidos a la clase de hoy. Por favor, abrid el libro por la página 10.');
  const [ttsRate, setTtsRate] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Checklist
  const [checklist, setChecklist] = useState<{id: string, text: string, completed: boolean}[]>([
      {id: '1', text: 'Leer página 24', completed: false},
      {id: '2', text: 'Resumir conceptos clave', completed: false},
      {id: '3', text: 'Responder preguntas 1-5', completed: false}
  ]);
  const [checkInput, setCheckInput] = useState('');

  // QR Generator
  const [qrValue, setQrValue] = useState('https://google.com');
  const [qrInput, setQrInput] = useState('https://google.com');

  // Random Number
  const [rndMin, setRndMin] = useState(1);
  const [rndMax, setRndMax] = useState(100);
  const [rndResult, setRndResult] = useState<number | null>(null);

  // --- Handlers ---

  const handleCourseChange = (courseId: string) => {
      setSelectedCourseFilter(courseId);
      setPickedStudent(null);
      setGroups([]);
      setIsPicking(false);
      setExcludedStudentIds([]);
      setRouletteWinner(null);
      setRouletteRotation(0);
  };

  const handlePickStudent = () => {
    if (availableStudents.length === 0) return;
    setIsPicking(true);
    setPickedStudent(null);
    let count = 0;
    const maxCount = 20;
    const interval = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * availableStudents.length);
        setPickedStudent(availableStudents[randomIndex]);
        count++;
        if (count >= maxCount) {
            clearInterval(interval);
            setIsPicking(false);
        }
    }, 100);
  };

  const toggleTimer = () => {
    if (isTimerRunning) {
        if (timerRef.current) clearInterval(timerRef.current);
        setIsTimerRunning(false);
    } else {
        setIsTimerRunning(true);
        timerRef.current = window.setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current!);
                    setIsTimerRunning(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    }
  };

  const resetTimer = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      setIsTimerRunning(false);
      setTimeLeft(initialTime);
  };

  const setTimerDuration = (mins: number) => {
      const seconds = mins * 60;
      setInitialTime(seconds);
      setTimeLeft(seconds);
      if (timerRef.current) clearInterval(timerRef.current);
      setIsTimerRunning(false);
  };

  const toggleStopwatch = () => {
      if (isStopwatchRunning) {
          if (stopwatchRef.current) clearInterval(stopwatchRef.current);
          setIsStopwatchRunning(false);
      } else {
          setIsStopwatchRunning(true);
          const startTime = Date.now() - stopwatchTime;
          stopwatchRef.current = window.setInterval(() => {
              setStopwatchTime(Date.now() - startTime);
          }, 10);
      }
  };

  const resetStopwatch = () => {
      if (stopwatchRef.current) clearInterval(stopwatchRef.current);
      setIsStopwatchRunning(false);
      setStopwatchTime(0);
  };

  const generateGroups = () => {
      const shuffled = [...availableStudents].sort(() => 0.5 - Math.random());
      const newGroups: Student[][] = [];
      for (let i = 0; i < shuffled.length; i += groupSize) {
          newGroups.push(shuffled.slice(i, i + groupSize));
      }
      setGroups(newGroups);
  };

  const updateScore = (teamId: number, delta: number) => {
      setTeams(prev => prev.map(t => {
          if (t.id === teamId) {
              return { ...t, score: Math.max(0, t.score + delta) };
          }
          return t;
      }));
  };

  const rollDice = () => {
      setIsRolling(true);
      let count = 0;
      const interval = setInterval(() => {
          setDiceValues(Array.from({ length: diceCount }, () => Math.ceil(Math.random() * 6)));
          count++;
          if (count > 10) {
              clearInterval(interval);
              setIsRolling(false);
          }
      }, 100);
  };

  const updatePoll = (option: PollOption, delta: number) => {
      setPollVotes(prev => ({
          ...prev,
          [option]: Math.max(0, prev[option] + delta)
      }));
  };

  const handleSpinRoulette = () => {
      const activeStudents = availableStudents.filter(s => !excludedStudentIds.includes(s.id));
      if (activeStudents.length < 2) return;

      setIsRouletteSpinning(true);
      setRouletteWinner(null);

      const spinCount = 5 + Math.random() * 5;
      const randomOffset = Math.random() * 360;
      const newRotation = rouletteRotation + (spinCount * 360) + randomOffset;
      
      setRouletteRotation(newRotation);

      setTimeout(() => {
          setIsRouletteSpinning(false);
          const segmentAngle = 360 / activeStudents.length;
          const normalizedRotation = newRotation % 360;
          const winningAngle = (360 - normalizedRotation) % 360;
          const winningIndex = Math.floor(winningAngle / segmentAngle);
          const winner = activeStudents[winningIndex % activeStudents.length];
          setRouletteWinner(winner);
      }, 3000);
  };

  const toggleRouletteExclusion = (studentId: string) => {
      if (excludedStudentIds.includes(studentId)) {
          setExcludedStudentIds(prev => prev.filter(id => id !== studentId));
      } else {
          setExcludedStudentIds(prev => [...prev, studentId]);
      }
  };

  const playSoundEffect = (name: string, text: string) => {
      setActiveSound(name);
      
      if ('speechSynthesis' in window) {
         // Stop previous sounds
         window.speechSynthesis.cancel();
         const utterance = new SpeechSynthesisUtterance(text);
         utterance.rate = 1.2;
         utterance.pitch = name === 'Correcto' ? 1.5 : name === 'Incorrecto' ? 0.5 : 1;
         window.speechSynthesis.speak(utterance);
      }

      setTimeout(() => setActiveSound(null), 1500);
  };

  const handleTTSPlay = () => {
      if (!('speechSynthesis' in window) || !ttsText.trim()) return;
      
      window.speechSynthesis.cancel(); // Stop any current speech
      
      const utterance = new SpeechSynthesisUtterance(ttsText);
      utterance.rate = ttsRate;
      utterance.lang = 'es-ES'; // Default to Spanish
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
  };

  const handleTTSStop = () => {
      if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          setIsSpeaking(false);
      }
  };

  // Checklist Handlers
  const addCheckItem = (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!checkInput.trim()) return;
      setChecklist(prev => [...prev, {id: Date.now().toString(), text: checkInput, completed: false}]);
      setCheckInput('');
  };

  const toggleCheckItem = (id: string) => {
      setChecklist(prev => prev.map(item => item.id === id ? {...item, completed: !item.completed} : item));
  };

  const deleteCheckItem = (id: string) => {
      setChecklist(prev => prev.filter(item => item.id !== id));
  };

  const handleGenerateRandomNumber = () => {
      const min = Math.ceil(rndMin);
      const max = Math.floor(rndMax);
      const random = Math.floor(Math.random() * (max - min + 1)) + min;
      setRndResult(random);
  };

  // Simulating noise microphone
  useEffect(() => {
      let interval: number;
      if (activeTool === 'noise') {
          interval = window.setInterval(() => {
              setNoiseLevel(prev => {
                  const change = Math.floor(Math.random() * 20) - 10;
                  return Math.max(5, Math.min(100, prev + change));
              });
          }, 800);
      }
      return () => clearInterval(interval);
  }, [activeTool]);

  useEffect(() => {
      return () => {
          if (timerRef.current) clearInterval(timerRef.current);
          if (stopwatchRef.current) clearInterval(stopwatchRef.current);
          if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      };
  }, []);

  const formatTime = (seconds: number) => {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const formatStopwatch = (ms: number) => {
      const minutes = Math.floor(ms / 60000);
      const seconds = Math.floor((ms % 60000) / 1000);
      const centiseconds = Math.floor((ms % 1000) / 10);
      return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:${centiseconds.toString().padStart(2, '0')}`;
  };

  const renderDieFace = (value: number) => {
      return (
          <div className="w-24 h-24 bg-white rounded-2xl shadow-md border-2 border-slate-200 grid grid-cols-3 grid-rows-3 p-3 gap-1">
               <div className={`col-span-3 row-span-3 relative`}>
                   {value === 1 && <div className="absolute inset-0 flex items-center justify-center"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>}
                   {value === 2 && (
                       <>
                        <div className="absolute top-0 right-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute bottom-0 left-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                       </>
                   )}
                   {value === 3 && (
                       <>
                        <div className="absolute top-0 right-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute inset-0 flex items-center justify-center"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute bottom-0 left-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                       </>
                   )}
                   {value === 4 && (
                       <>
                        <div className="absolute top-0 left-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute top-0 right-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute bottom-0 left-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute bottom-0 right-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                       </>
                   )}
                   {value === 5 && (
                       <>
                        <div className="absolute top-0 left-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute top-0 right-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute inset-0 flex items-center justify-center"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute bottom-0 left-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute bottom-0 right-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                       </>
                   )}
                   {value === 6 && (
                       <>
                        <div className="absolute top-0 left-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute top-0 right-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute top-1/2 -translate-y-1/2 left-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute top-1/2 -translate-y-1/2 right-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute bottom-0 left-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                        <div className="absolute bottom-0 right-0"><div className="w-5 h-5 bg-slate-800 rounded-full"></div></div>
                       </>
                   )}
               </div>
          </div>
      );
  };

  const renderToolContent = () => {
      switch (activeTool) {
          case 'picker':
              return (
                  <div className="flex flex-col items-center justify-center h-full animate-fade-in">
                      <div className={`w-48 h-48 rounded-full border-8 flex items-center justify-center mb-8 relative overflow-hidden transition-all duration-300 ${isPicking ? 'border-indigo-300 animate-pulse' : 'border-slate-100'}`}>
                          {pickedStudent ? (
                              <div className="flex flex-col items-center">
                                  <img src={pickedStudent.avatar} className="w-24 h-24 rounded-full mb-2 object-cover" />
                                  <p className="font-bold text-xl text-slate-800 text-center px-4 leading-tight">{pickedStudent.name}</p>
                              </div>
                          ) : (
                              <User size={64} className="text-slate-300" />
                          )}
                          
                          {isPicking && <div className="absolute inset-0 bg-indigo-500/10"></div>}
                      </div>
                      
                      <button 
                        onClick={handlePickStudent}
                        disabled={isPicking || availableStudents.length === 0}
                        className="px-8 py-4 bg-primary text-white text-xl font-bold rounded-2xl shadow-lg shadow-indigo-200 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                         <Dices size={24} /> 
                         {isPicking ? 'Eligiendo...' : 'Seleccionar Alumno'}
                      </button>
                      
                      <div className="mt-6 flex flex-col items-center gap-1">
                          <p className="text-slate-500 font-medium">
                              Sorteando entre <span className="text-indigo-600 font-bold">{availableStudents.length}</span> alumnos
                          </p>
                          {selectedCourseFilter !== 'all' && (
                              <p className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                                  Clase: {courses.find(c => c.id === selectedCourseFilter)?.title}
                              </p>
                          )}
                      </div>
                  </div>
              );

          case 'timer':
              return (
                  <div className="flex flex-col items-center justify-center h-full animate-fade-in">
                      <div className={`text-9xl font-mono font-bold tracking-tighter mb-8 tabular-nums transition-colors ${timeLeft === 0 ? 'text-red-500 animate-bounce' : timeLeft < 60 ? 'text-amber-500' : 'text-slate-800'}`}>
                          {formatTime(timeLeft)}
                      </div>
                      
                      <div className="flex gap-4 mb-8">
                          <button onClick={toggleTimer} className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg transition-all hover:scale-110 ${isTimerRunning ? 'bg-amber-500' : 'bg-emerald-500'}`}>
                              {isTimerRunning ? <Pause size={32} /> : <Play size={32} className="ml-1"/>}
                          </button>
                          <button onClick={resetTimer} className="w-16 h-16 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center shadow-sm hover:bg-slate-300 transition-all">
                              <RotateCcw size={28} />
                          </button>
                      </div>

                      <div className="flex gap-2">
                          {[5, 10, 15, 30, 60].map(m => (
                              <button 
                                key={m} 
                                onClick={() => setTimerDuration(m)}
                                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 hover:border-primary/50 hover:text-primary transition-colors"
                              >
                                  {m}m
                              </button>
                          ))}
                      </div>
                  </div>
              );

          case 'stopwatch':
              return (
                  <div className="flex flex-col items-center justify-center h-full animate-fade-in">
                      <div className="text-8xl font-mono font-bold tracking-tighter mb-8 tabular-nums text-slate-800">
                          {formatStopwatch(stopwatchTime)}
                      </div>
                      
                      <div className="flex gap-4">
                          <button onClick={toggleStopwatch} className={`w-20 h-20 rounded-2xl flex items-center justify-center text-white shadow-lg transition-all hover:scale-105 ${isStopwatchRunning ? 'bg-red-500' : 'bg-indigo-600'}`}>
                              {isStopwatchRunning ? <Pause size={32} /> : <Play size={32} className="ml-1"/>}
                          </button>
                          <button onClick={resetStopwatch} className="w-20 h-20 rounded-2xl bg-slate-200 text-slate-600 flex items-center justify-center shadow-sm hover:bg-slate-300 transition-all">
                              <RotateCcw size={28} />
                          </button>
                      </div>
                  </div>
              );

          case 'groups':
              return (
                  <div className="h-full flex flex-col animate-fade-in">
                      <div className="flex flex-col md:flex-row justify-center items-center gap-4 mb-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="flex items-center gap-3">
                              <span className="text-sm font-bold text-slate-500">Integrantes por equipo:</span>
                              <div className="flex items-center gap-2 bg-white rounded-lg border border-slate-200 p-1">
                                  <button onClick={() => setGroupSize(Math.max(2, groupSize - 1))} className="w-8 h-8 flex items-center justify-center hover:bg-slate-100 rounded text-slate-600 font-bold">-</button>
                                  <span className="w-8 text-center font-bold text-lg">{groupSize}</span>
                                  <button onClick={() => setGroupSize(Math.min(10, groupSize + 1))} className="w-8 h-8 flex items-center justify-center hover:bg-slate-100 rounded text-slate-600 font-bold">+</button>
                              </div>
                          </div>
                          
                          <div className="h-8 w-px bg-slate-200 hidden md:block"></div>

                          <button 
                            onClick={generateGroups}
                            disabled={availableStudents.length === 0}
                            className="px-6 py-2.5 bg-primary text-white font-bold rounded-xl shadow-md hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                          >
                              <RefreshCw size={18} /> 
                              Generar ({availableStudents.length} alumnos)
                          </button>
                      </div>

                      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                          {groups.length === 0 ? (
                              <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50 pb-10">
                                  <Users size={64} className="mb-4" />
                                  <p>Haz clic en generar para crear equipos aleatorios</p>
                              </div>
                          ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                  {groups.map((group, idx) => (
                                      <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                                          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-400 to-purple-400"></div>
                                          <h3 className="font-bold text-slate-800 mb-3 ml-2 flex justify-between items-center">
                                              Equipo {idx + 1}
                                              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">{group.length}</span>
                                          </h3>
                                          <div className="space-y-2">
                                              {group.map(student => (
                                                  <div key={student.id} className="flex items-center gap-3 ml-2 p-1.5 rounded-lg hover:bg-slate-50 transition-colors">
                                                      <img src={student.avatar} className="w-8 h-8 rounded-full border border-slate-100" />
                                                      <span className="text-sm font-medium text-slate-700">{student.name}</span>
                                                  </div>
                                              ))}
                                          </div>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  </div>
              );
          
          case 'noise':
              return (
                  <div className="h-full flex flex-col items-center justify-center animate-fade-in relative overflow-hidden rounded-3xl bg-slate-50 border border-slate-200">
                      <div className="w-48 h-[400px] bg-slate-200 rounded-full relative overflow-hidden border-4 border-white shadow-inner">
                          <div 
                            className={`absolute bottom-0 w-full transition-all duration-300 ease-out ${
                                noiseLevel > 80 ? 'bg-red-500' : noiseLevel > 50 ? 'bg-amber-400' : 'bg-emerald-400'
                            }`}
                            style={{ height: `${noiseLevel}%` }}
                          ></div>
                          <div className="absolute top-[20%] w-full h-0.5 bg-red-500/30 z-10 border-t border-dashed"></div>
                          <div className="absolute top-[50%] w-full h-0.5 bg-amber-500/30 z-10 border-t border-dashed"></div>
                      </div>

                      <div className="absolute top-8 text-center">
                          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                              <Volume2 className={noiseLevel > 80 ? 'text-red-500 animate-pulse' : 'text-slate-400'} />
                              Nivel de Ruido
                          </h2>
                          <p className="text-slate-500">Mantened el nivel en verde</p>
                      </div>

                      {noiseLevel > 80 && (
                          <div className="absolute inset-0 bg-red-500/10 z-0 animate-pulse pointer-events-none flex items-center justify-center">
                              <span className="text-6xl font-bold text-red-600 rotate-12 border-4 border-red-600 px-8 py-2 rounded-xl bg-white/50">¡SILENCIO!</span>
                          </div>
                      )}
                  </div>
              );
              
          case 'scoreboard':
            return (
                <div className="h-full flex flex-col items-center justify-center animate-fade-in p-4">
                    <div className="mb-8 text-center">
                        <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3 justify-center">
                            <Trophy size={32} className="text-amber-500" />
                            Marcador
                        </h2>
                        <p className="text-slate-500">Gamificación y puntos para equipos</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-5xl">
                        {teams.map(team => (
                            <div key={team.id} className={`bg-white rounded-3xl shadow-md border ${team.border} p-6 flex flex-col items-center relative overflow-hidden transition-all hover:scale-105 hover:shadow-xl`}>
                                <div className={`absolute top-0 left-0 w-full h-2 ${team.color}`}></div>
                                <h3 className={`font-bold text-lg mb-4 ${team.text}`}>{team.name}</h3>
                                <div className={`w-32 h-32 rounded-full ${team.bgSoft} flex items-center justify-center mb-6 border-4 ${team.border}`}>
                                    <span className={`text-5xl font-bold ${team.text}`}>{team.score}</span>
                                </div>
                                <div className="flex items-center gap-3 w-full">
                                    <button onClick={() => updateScore(team.id, -1)} className="flex-1 p-3 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors font-bold flex justify-center"><Minus size={20} /></button>
                                    <button onClick={() => updateScore(team.id, 5)} className={`flex-1 p-3 rounded-xl text-white font-bold shadow-md transition-colors flex justify-center ${team.color} hover:opacity-90`}><Plus size={20} /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button onClick={() => setTeams(prev => prev.map(t => ({...t, score: 0})))} className="mt-10 px-6 py-2 text-slate-400 hover:text-red-500 text-sm font-medium flex items-center gap-2 hover:bg-red-50 rounded-lg transition-colors"><RotateCcw size={16} /> Reiniciar Puntos</button>
                </div>
            );

          case 'dice':
              return (
                  <div className="h-full flex flex-col items-center justify-center animate-fade-in">
                      <div className="mb-12 text-center">
                          <h2 className="text-3xl font-bold text-slate-800 mb-2">Lanzar Dados</h2>
                          <div className="flex justify-center gap-2 bg-slate-100 p-1 rounded-xl inline-flex">
                              {[1, 2, 3].map(n => (
                                  <button key={n} onClick={() => setDiceCount(n)} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${diceCount === n ? 'bg-white shadow text-slate-800' : 'text-slate-400 hover:text-slate-600'}`}>{n} Dado{n > 1 ? 's' : ''}</button>
                              ))}
                          </div>
                      </div>
                      <div className="flex gap-6 mb-12">
                          {diceValues.map((val, idx) => (
                              <div key={idx} className={`transition-all duration-300 transform ${isRolling ? 'rotate-180 scale-90' : 'scale-100'}`}>
                                  {renderDieFace(val)}
                              </div>
                          ))}
                      </div>
                      <button onClick={rollDice} disabled={isRolling} className="px-10 py-5 bg-primary text-white text-xl font-bold rounded-2xl shadow-xl shadow-indigo-200 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed">
                          <Box size={24} className={isRolling ? 'animate-spin' : ''} /> {isRolling ? 'Lanzando...' : 'Lanzar'}
                      </button>
                  </div>
              );

          case 'poll':
            const maxVotes = Math.max(1, ...(Object.values(pollVotes) as number[]));
            return (
                <div className="h-full flex flex-col items-center justify-center animate-fade-in px-4">
                    <h2 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3"><BarChart2 size={32} className="text-indigo-500"/> Votación Rápida</h2>
                    <div className="flex gap-4 sm:gap-8 items-end h-64 mb-10 w-full max-w-3xl justify-center">
                        {(Object.keys(pollVotes) as PollOption[]).map(opt => {
                            const count = pollVotes[opt];
                            const height = (count / maxVotes) * 100;
                            const color = opt === 'A' ? 'bg-indigo-500' : opt === 'B' ? 'bg-emerald-500' : opt === 'C' ? 'bg-amber-500' : 'bg-rose-500';
                            return (
                                <div key={opt} className="flex flex-col items-center gap-3 w-20">
                                    <span className="font-bold text-2xl text-slate-700">{count}</span>
                                    <div className="w-full bg-slate-100 rounded-t-xl relative flex items-end h-48 overflow-hidden border-b border-slate-200">
                                        <div className={`w-full transition-all duration-500 ease-out ${color} opacity-80 hover:opacity-100`} style={{ height: `${height}%` }}></div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => updatePoll(opt, -1)} className="p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500"><Minus size={14}/></button>
                                        <span className={`w-8 h-8 flex items-center justify-center rounded-lg font-bold text-white shadow-sm ${color}`}>{opt}</span>
                                        <button onClick={() => updatePoll(opt, 1)} className="p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500"><Plus size={14}/></button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <button onClick={() => setPollVotes({ A: 0, B: 0, C: 0, D: 0 })} className="px-6 py-2 text-slate-400 hover:text-red-500 text-sm font-medium flex items-center gap-2 hover:bg-red-50 rounded-lg transition-colors"><RotateCcw size={16} /> Reiniciar Votación</button>
                </div>
            );

          case 'traffic':
              return (
                  <div className="h-full flex flex-col items-center justify-center animate-fade-in">
                      <div className="bg-slate-800 p-6 rounded-[3rem] shadow-2xl border-4 border-slate-700 flex flex-col gap-6">
                          <button onClick={() => setTrafficLight('red')} className={`w-32 h-32 rounded-full border-4 border-slate-900 transition-all duration-300 relative ${trafficLight === 'red' ? 'bg-red-500 shadow-[0_0_50px_rgba(239,68,68,0.6)] scale-105' : 'bg-red-900/30 opacity-40 hover:opacity-60'}`}>
                             {trafficLight === 'red' && <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent to-white/30"></div>}
                          </button>
                          <button onClick={() => setTrafficLight('yellow')} className={`w-32 h-32 rounded-full border-4 border-slate-900 transition-all duration-300 relative ${trafficLight === 'yellow' ? 'bg-amber-400 shadow-[0_0_50px_rgba(251,191,36,0.6)] scale-105' : 'bg-amber-900/30 opacity-40 hover:opacity-60'}`}>
                             {trafficLight === 'yellow' && <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent to-white/30"></div>}
                          </button>
                          <button onClick={() => setTrafficLight('green')} className={`w-32 h-32 rounded-full border-4 border-slate-900 transition-all duration-300 relative ${trafficLight === 'green' ? 'bg-emerald-500 shadow-[0_0_50px_rgba(16,185,129,0.6)] scale-105' : 'bg-emerald-900/30 opacity-40 hover:opacity-60'}`}>
                             {trafficLight === 'green' && <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent to-white/30"></div>}
                          </button>
                      </div>
                      <div className="mt-8 text-center">
                          <h2 className={`text-4xl font-bold transition-colors ${trafficLight === 'red' ? 'text-red-500' : trafficLight === 'yellow' ? 'text-amber-500' : 'text-emerald-500'}`}>
                              {trafficLight === 'red' ? '¡SILENCIO!' : trafficLight === 'yellow' ? 'SUSURRAR' : 'HABLAR'}
                          </h2>
                          <p className="text-slate-400 mt-2 font-medium">
                              {trafficLight === 'red' ? 'Trabajo individual o examen' : trafficLight === 'yellow' ? 'Trabajo en parejas o dudas' : 'Trabajo en grupo o debate'}
                          </p>
                      </div>
                  </div>
              );

          case 'roulette':
              const activeStudents = availableStudents.filter(s => !excludedStudentIds.includes(s.id));
              const anglePerSegment = 360 / Math.max(1, activeStudents.length);
              const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6'];

              return (
                  <div className="h-full flex flex-col md:flex-row gap-6 animate-fade-in">
                      <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden p-4">
                          {activeStudents.length < 2 ? (
                              <div className="text-center text-slate-400 p-8 border-2 border-dashed border-slate-200 rounded-3xl">
                                  <Disc size={64} className="mx-auto mb-4 opacity-20"/>
                                  <p>Necesitas al menos 2 alumnos activos para usar la ruleta.</p>
                              </div>
                          ) : (
                              <>
                                  <div className="absolute top-[10%] z-20"><div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[40px] border-t-slate-800 drop-shadow-lg"></div></div>
                                  <div className="w-[400px] h-[400px] rounded-full relative shadow-2xl border-8 border-slate-100 transition-transform duration-[3000ms] cubic-bezier(0.2, 0.8, 0.2, 1)" style={{ transform: `rotate(${rouletteRotation}deg)` }}>
                                      <div className="absolute inset-0 rounded-full" style={{ background: `conic-gradient(${activeStudents.map((_, i) => `${colors[i % colors.length]} ${i * (100 / activeStudents.length)}% ${(i + 1) * (100 / activeStudents.length)}%`).join(', ')})` }}></div>
                                      {activeStudents.map((s, i) => {
                                          const rotation = (i * anglePerSegment) + (anglePerSegment / 2);
                                          return (
                                              <div key={s.id} className="absolute w-full h-full top-0 left-0 flex justify-center pt-8 pointer-events-none" style={{ transform: `rotate(${rotation}deg)` }}>
                                                  <span className="text-white font-bold text-lg drop-shadow-md truncate max-w-[120px]" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>{s.name.split(' ')[0]}</span>
                                              </div>
                                          );
                                      })}
                                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white rounded-full shadow-inner border-4 border-slate-200 z-10 flex items-center justify-center"><div className="w-8 h-8 bg-slate-100 rounded-full"></div></div>
                                  </div>
                                  <button onClick={handleSpinRoulette} disabled={isRouletteSpinning} className="mt-12 px-12 py-4 bg-slate-800 text-white text-2xl font-bold rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed z-20">{isRouletteSpinning ? 'Girando...' : '¡Girar!'}</button>
                                  {rouletteWinner && !isRouletteSpinning && (
                                      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-30 flex items-center justify-center animate-fade-in">
                                          <div className="bg-white p-8 rounded-3xl shadow-2xl border-4 border-indigo-100 text-center scale-110 transform transition-all">
                                              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">El ganador es</p>
                                              <img src={rouletteWinner.avatar} className="w-32 h-32 rounded-full border-4 border-white shadow-lg mx-auto mb-4 object-cover" />
                                              <h2 className="text-4xl font-bold text-slate-800 mb-6">{rouletteWinner.name}</h2>
                                              <button onClick={() => setRouletteWinner(null)} className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-md hover:bg-indigo-700">Continuar</button>
                                          </div>
                                      </div>
                                  )}
                              </>
                          )}
                      </div>
                      <div className="w-full md:w-64 bg-slate-50 border-l border-slate-200 p-4 flex flex-col">
                          <div className="flex justify-between items-center mb-4">
                              <h3 className="font-bold text-slate-700 flex items-center gap-2"><Users size={18} /> Participantes</h3>
                              <span className="text-xs bg-white px-2 py-1 rounded border border-slate-200 font-medium">{activeStudents.length} / {availableStudents.length}</span>
                          </div>
                          <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                              {availableStudents.map(s => (
                                  <div key={s.id} onClick={() => toggleRouletteExclusion(s.id)} className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${excludedStudentIds.includes(s.id) ? 'bg-slate-100 opacity-60' : 'bg-white shadow-sm hover:bg-indigo-50'}`}>
                                      <div className={`text-slate-400 ${excludedStudentIds.includes(s.id) ? 'text-slate-300' : 'text-indigo-500'}`}>{excludedStudentIds.includes(s.id) ? <Square size={18} /> : <CheckSquare size={18} />}</div>
                                      <span className={`text-sm font-medium truncate ${excludedStudentIds.includes(s.id) ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{s.name}</span>
                                  </div>
                              ))}
                          </div>
                          {excludedStudentIds.length > 0 && <button onClick={() => setExcludedStudentIds([])} className="mt-4 w-full py-2 text-xs font-bold text-slate-500 hover:text-slate-800 border border-slate-200 hover:bg-white rounded-lg transition-colors">Reiniciar Filtros</button>}
                      </div>
                  </div>
              );

          case 'soundboard':
              const sounds = [
                  { id: 'correct', label: 'Correcto', emoji: '✅', color: 'bg-emerald-500' },
                  { id: 'incorrect', label: 'Incorrecto', emoji: '❌', color: 'bg-red-500' },
                  { id: 'applause', label: 'Aplausos', emoji: '👏', color: 'bg-indigo-500' },
                  { id: 'drum', label: 'Redoble', emoji: '🥁', color: 'bg-amber-500' },
                  { id: 'silence', label: 'Silencio', emoji: '🤫', color: 'bg-slate-700' },
                  { id: 'bell', label: 'Campana', emoji: '🔔', color: 'bg-yellow-400' },
                  { id: 'time', label: 'Tiempo', emoji: '⏰', color: 'bg-orange-500' },
                  { id: 'party', label: 'Fiesta', emoji: '🎉', color: 'bg-pink-500' },
              ];

              return (
                  <div className="h-full flex flex-col items-center justify-center animate-fade-in px-4">
                      <div className="mb-8 text-center">
                         <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3 justify-center mb-2">
                            <Megaphone size={32} className="text-pink-500"/> Efectos de Sonido
                         </h2>
                         <p className="text-slate-500">Feedback instantáneo para la clase</p>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-4xl">
                          {sounds.map(s => (
                              <button 
                                key={s.id}
                                onClick={() => playSoundEffect(s.label, s.label)}
                                className={`aspect-square rounded-3xl shadow-lg border-b-4 border-black/10 hover:border-b-0 hover:translate-y-1 transition-all flex flex-col items-center justify-center gap-2 group relative overflow-hidden ${s.color}`}
                              >
                                  <span className="text-5xl drop-shadow-md group-hover:scale-110 transition-transform">{s.emoji}</span>
                                  <span className="font-bold text-white text-lg drop-shadow-md">{s.label}</span>
                                  {activeSound === s.label && (
                                      <div className="absolute inset-0 bg-white/30 animate-pulse"></div>
                                  )}
                              </button>
                          ))}
                      </div>

                      {activeSound && (
                          <div className="mt-10 text-6xl font-bold text-slate-800 animate-bounce">
                              {activeSound}!
                          </div>
                      )}
                  </div>
              );

          case 'tts':
              return (
                  <div className="h-full flex flex-col animate-fade-in px-4 md:px-12">
                       <div className="mb-6 flex justify-between items-end">
                           <div>
                               <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2 mb-1">
                                   <Languages size={24} className="text-indigo-500"/> Asistente de Lectura
                               </h2>
                               <p className="text-slate-500 text-sm">Dictado y lectura en voz alta para la clase</p>
                           </div>
                           
                           {isSpeaking && (
                               <div className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-1.5 rounded-full text-xs font-bold animate-pulse border border-red-100">
                                   <div className="w-2 h-2 bg-red-500 rounded-full"></div> Leyendo...
                               </div>
                           )}
                       </div>

                       <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden flex flex-col flex-1 max-h-[600px]">
                           <textarea 
                               value={ttsText}
                               onChange={(e) => setTtsText(e.target.value)}
                               className="flex-1 w-full p-8 text-2xl text-slate-700 focus:outline-none resize-none font-medium leading-relaxed placeholder-slate-300"
                               placeholder="Escribe aquí el texto que quieres que lea la IA..."
                           />
                           
                           <div className="bg-slate-50 p-4 border-t border-slate-200 flex flex-col md:flex-row gap-6 items-center justify-between">
                               <div className="flex items-center gap-4 w-full md:w-auto">
                                   <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Velocidad</span>
                                   <input 
                                        type="range" 
                                        min="0.5" 
                                        max="2" 
                                        step="0.1" 
                                        value={ttsRate}
                                        onChange={(e) => setTtsRate(parseFloat(e.target.value))}
                                        className="flex-1 md:w-32 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                   />
                                   <span className="text-sm font-bold text-slate-600 w-8">{ttsRate}x</span>
                               </div>

                               <div className="flex gap-3 w-full md:w-auto">
                                   {isSpeaking ? (
                                       <button 
                                            onClick={handleTTSStop}
                                            className="flex-1 md:flex-none px-8 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-200 flex items-center justify-center gap-2 transition-all hover:scale-105"
                                       >
                                           <StopCircle size={20} fill="currentColor" /> Detener
                                       </button>
                                   ) : (
                                       <button 
                                            onClick={handleTTSPlay}
                                            disabled={!ttsText.trim()}
                                            className="flex-1 md:flex-none px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 transition-all hover:scale-105 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed"
                                       >
                                           <Play size={20} fill="currentColor" /> Leer Texto
                                       </button>
                                   )}
                               </div>
                           </div>
                       </div>
                  </div>
              );

          case 'checklist':
              return (
                  <div className="h-full flex flex-col animate-fade-in px-4">
                      <div className="mb-6 flex justify-between items-center">
                          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                              <ListTodo size={24} className="text-indigo-500"/> Lista de Tareas
                          </h2>
                          <button onClick={() => setChecklist([])} className="text-xs text-red-500 hover:text-red-700 font-bold hover:underline">Borrar todo</button>
                      </div>

                      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col max-w-2xl w-full mx-auto">
                          <form onSubmit={addCheckItem} className="p-4 border-b border-slate-100 flex gap-2 bg-slate-50">
                              <input 
                                type="text" 
                                value={checkInput}
                                onChange={(e) => setCheckInput(e.target.value)}
                                placeholder="Añadir nueva tarea..."
                                className="flex-1 px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/50"
                              />
                              <button type="submit" disabled={!checkInput.trim()} className="p-2 bg-primary text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50"><Plus size={24} /></button>
                          </form>
                          
                          <div className="flex-1 overflow-y-auto p-2 space-y-1">
                              {checklist.length === 0 ? (
                                  <div className="text-center py-10 text-slate-400">
                                      <p>Lista vacía. ¡Añade tareas!</p>
                                  </div>
                              ) : (
                                  checklist.map(item => (
                                      <div key={item.id} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl group transition-colors">
                                          <button 
                                            onClick={() => toggleCheckItem(item.id)}
                                            className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all ${item.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 text-transparent hover:border-primary'}`}
                                          >
                                              <Check size={16} />
                                          </button>
                                          <span className={`flex-1 text-lg font-medium transition-all ${item.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{item.text}</span>
                                          <button onClick={() => deleteCheckItem(item.id)} className="text-slate-300 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={18} /></button>
                                      </div>
                                  ))
                              )}
                          </div>
                      </div>
                  </div>
              );

          case 'qr':
              return (
                  <div className="h-full flex flex-col items-center justify-center animate-fade-in px-4">
                      <div className="mb-8 text-center">
                          <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3 justify-center mb-2">
                             <QrCode size={32} className="text-slate-700"/> Generador QR
                          </h2>
                          <p className="text-slate-500">Comparte enlaces rápidamente con tus alumnos</p>
                      </div>

                      <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200 mb-8">
                          <img 
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrValue)}`} 
                            alt="QR Code" 
                            className="w-64 h-64 mix-blend-multiply"
                          />
                      </div>

                      <div className="w-full max-w-md flex gap-2">
                          <input 
                              type="text" 
                              value={qrInput}
                              onChange={(e) => setQrInput(e.target.value)}
                              placeholder="https://..."
                              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/50 text-slate-700"
                          />
                          <button 
                              onClick={() => setQrValue(qrInput)}
                              className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors"
                          >
                              Generar
                          </button>
                      </div>
                  </div>
              );

          case 'randomnum':
              return (
                  <div className="h-full flex flex-col items-center justify-center animate-fade-in">
                       <h2 className="text-3xl font-bold text-slate-800 mb-8 flex items-center gap-3"><Hash size={32} className="text-indigo-500"/> Número Aleatorio</h2>
                       
                       <div className="bg-white w-64 h-64 rounded-full border-8 border-indigo-100 flex items-center justify-center shadow-2xl mb-10 relative overflow-hidden">
                           {rndResult !== null ? (
                               <span className="text-8xl font-bold text-indigo-600 animate-bounce">{rndResult}</span>
                           ) : (
                               <span className="text-6xl font-bold text-slate-200">?</span>
                           )}
                       </div>

                       <div className="flex gap-4 items-center mb-8 bg-slate-100 p-2 rounded-xl">
                           <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200">
                               <span className="text-xs font-bold text-slate-400">MIN</span>
                               <input type="number" value={rndMin} onChange={(e) => setRndMin(parseInt(e.target.value))} className="w-12 font-bold text-center outline-none" />
                           </div>
                           <span className="text-slate-400 font-bold">-</span>
                           <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200">
                               <span className="text-xs font-bold text-slate-400">MAX</span>
                               <input type="number" value={rndMax} onChange={(e) => setRndMax(parseInt(e.target.value))} className="w-12 font-bold text-center outline-none" />
                           </div>
                       </div>

                       <button 
                           onClick={handleGenerateRandomNumber}
                           className="px-10 py-4 bg-indigo-600 text-white text-xl font-bold rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all"
                       >
                           Generar Número
                       </button>
                  </div>
              );
      }
  };

  return (
    <div className="h-full flex flex-col space-y-6">
       <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
           <div>
              <h1 className="text-2xl font-bold text-slate-800">Herramientas de Aula</h1>
              <p className="text-slate-500">Utilidades rápidas para dinamizar la clase en vivo.</p>
           </div>
           
           {/* Class Selector */}
           <div className="relative min-w-[240px]">
               <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                   <BookOpen size={18} />
               </div>
               <select 
                   value={selectedCourseFilter}
                   onChange={(e) => handleCourseChange(e.target.value)}
                   className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer hover:border-slate-300 transition-colors"
               >
                   <option value="all">Todos los Alumnos</option>
                   <optgroup label="Mis Clases">
                       {courses.map(c => (
                           <option key={c.id} value={c.id}>
                               {c.title} ({c.grade})
                           </option>
                       ))}
                   </optgroup>
               </select>
               <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                   <ChevronDown size={16} />
               </div>
           </div>
       </div>

       <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col md:flex-row">
           {/* Sidebar Tools - Scrollable on desktop */}
           <div className="w-full md:w-64 bg-slate-50 p-4 border-r border-slate-200 flex md:flex-col gap-2 overflow-x-auto md:overflow-y-auto custom-scrollbar h-auto md:h-full shrink-0">
               {[
                   { id: 'picker', label: 'Selector', sub: 'Elegir alumno', icon: Dices, color: 'text-indigo-500' },
                   { id: 'roulette', label: 'Ruleta', sub: 'Sorteo visual', icon: Disc, color: 'text-pink-500' },
                   { id: 'timer', label: 'Temporizador', sub: 'Cuenta atrás', icon: Clock, color: 'text-amber-500' },
                   { id: 'stopwatch', label: 'Cronómetro', sub: 'Medir tiempo', icon: Timer, color: 'text-red-500' },
                   { id: 'groups', label: 'Grupos', sub: 'Equipos al azar', icon: Users, color: 'text-emerald-500' },
                   { id: 'noise', label: 'Ruido', sub: 'Semáforo', icon: Mic, color: 'text-red-500' },
                   { id: 'scoreboard', label: 'Marcador', sub: 'Puntos', icon: Trophy, color: 'text-yellow-500' },
                   { id: 'dice', label: 'Dados', sub: 'Azar (1-6)', icon: Box, color: 'text-purple-500' },
                   { id: 'poll', label: 'Votación', sub: 'Sondeo', icon: BarChart2, color: 'text-indigo-500' },
                   { id: 'traffic', label: 'Semáforo', sub: 'Control visual', icon: AlertCircle, color: 'text-green-500' },
                   { id: 'checklist', label: 'Tareas', sub: 'Lista pasos', icon: ListTodo, color: 'text-slate-600' },
                   { id: 'soundboard', label: 'Sonidos', sub: 'Efectos', icon: Megaphone, color: 'text-rose-500' },
                   { id: 'tts', label: 'Lectura', sub: 'Text to Speech', icon: Languages, color: 'text-blue-600' },
                   { id: 'qr', label: 'Código QR', sub: 'Compartir URL', icon: QrCode, color: 'text-blue-500' },
                   { id: 'randomnum', label: 'Número', sub: 'Aleatorio', icon: Hash, color: 'text-cyan-600' },
               ].map(tool => (
                   <button 
                      key={tool.id}
                      onClick={() => setActiveTool(tool.id as ToolType)}
                      className={`flex items-center gap-3 px-4 py-4 rounded-xl transition-all min-w-[160px] md:min-w-0 ${activeTool === tool.id ? 'bg-white shadow-md text-primary font-bold ring-1 ring-primary/10' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'}`}
                   >
                       <tool.icon size={24} className={activeTool === tool.id ? tool.color : 'text-slate-400'} />
                       <div className="text-left">
                           <div className="text-sm">{tool.label}</div>
                           <div className="text-[10px] opacity-60 font-normal">{tool.sub}</div>
                       </div>
                   </button>
               ))}
           </div>

           {/* Content Area */}
           <div className="flex-1 p-6 md:p-10 relative bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-50 via-white to-white overflow-y-auto">
               {renderToolContent()}
           </div>
       </div>
    </div>
  );
};

export default ClassroomTools;
