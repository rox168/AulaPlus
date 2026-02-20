
import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback } from 'react';
import { Student, Plugin, LibraryItem, CalendarEvent, Task, Post, Comment, DocumentFile, Course, Grade, ClassroomMessage } from '../types';
import { INITIAL_STUDENTS, INITIAL_PLUGINS, INITIAL_LIBRARY, INITIAL_EVENTS, INITIAL_TASKS, INITIAL_POSTS, INITIAL_DOCUMENTS, INITIAL_COURSES, INITIAL_GRADES } from '../data/mockData';

interface AppContextType {
  students: Student[];
  plugins: Plugin[];
  library: LibraryItem[];
  courses: Course[];
  activeCourseId: string | null; 
  posts: Post[];
  events: CalendarEvent[];
  tasks: Task[];
  documents: DocumentFile[];
  grades: Grade[]; 
  chatMessages: ClassroomMessage[];

  // Actions
  setActiveCourse: (id: string | null) => void;
  addCourse: (course: Course) => void;
  deleteCourse: (id: string) => void;
  
  // Enrollment Actions
  enrollStudents: (courseId: string, studentIds: string[]) => void;
  withdrawStudent: (courseId: string, studentId: string) => void;
  
  addStudent: (student: Student) => void;
  importStudents: (students: Student[]) => void;
  updateStudent: (id: string, updatedData: Partial<Student>) => void;
  removeStudent: (id: string) => void;
  
  togglePlugin: (id: string) => void;
  
  // Library Actions
  addLibraryItem: (item: LibraryItem) => void;
  removeLibraryItem: (id: string) => void;
  toggleLibraryItemVisibility: (id: string) => void;

  // Documents Actions (Legacy)
  addDocument: (doc: DocumentFile) => void;
  removeDocument: (id: string) => void;

  // Calendar/Tasks
  addEvent: (event: CalendarEvent) => void;
  removeEvent: (id: string) => void;
  updateEvent: (id: string, event: Partial<CalendarEvent>) => void;
  addTask: (task: Task) => void;
  toggleTask: (id: string) => void;
  removeTask: (id: string) => void;

  // Grades
  submitGrade: (grade: Grade) => void;

  // Social / Stream Actions
  addPost: (content: string, courseId: string) => void;
  deletePost: (id: string) => void;
  togglePostPin: (id: string) => void;
  addComment: (postId: string, content: string) => void;
  toggleReaction: (postId: string, emoji: string) => void;

  // Chat Actions
  addChatMessage: (msg: ClassroomMessage) => void;
  deleteChatMessage: (id: string) => void;
  toggleChatReaction: (id: string) => void;

  // System
  saveAll: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper to load from local storage
const loadFromStorage = <T,>(key: string, initialValue: T): T => {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      return JSON.parse(saved, (key, value) => {
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
            return new Date(value);
        }
        return value;
      });
    }
  } catch (e) {
    console.error(`Error loading ${key} from storage`, e);
  }
  return initialValue;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Initialize state
  const [students, setStudents] = useState<Student[]>(() => loadFromStorage('students', INITIAL_STUDENTS));
  const [plugins, setPlugins] = useState<Plugin[]>(() => loadFromStorage('plugins', INITIAL_PLUGINS));
  const [library, setLibrary] = useState<LibraryItem[]>(() => loadFromStorage('library', INITIAL_LIBRARY));
  
  const [courses, setCourses] = useState<Course[]>(() => {
    const fromStorage = loadFromStorage<Course[]>('courses', []);
    if (fromStorage.length > 0) return fromStorage;
    return INITIAL_COURSES.map(course => ({
      ...course,
      studentIds: INITIAL_STUDENTS.filter(s => s.grade === course.grade).map(s => s.id)
    }));
  });

  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  
  const [posts, setPosts] = useState<Post[]>(() => loadFromStorage('posts', INITIAL_POSTS));
  const [events, setEvents] = useState<CalendarEvent[]>(() => loadFromStorage('events', INITIAL_EVENTS));
  const [tasks, setTasks] = useState<Task[]>(() => loadFromStorage('tasks', INITIAL_TASKS));
  const [documents, setDocuments] = useState<DocumentFile[]>(() => loadFromStorage('documents', INITIAL_DOCUMENTS));
  const [grades, setGrades] = useState<Grade[]>(() => loadFromStorage('grades', INITIAL_GRADES));
  const [chatMessages, setChatMessages] = useState<ClassroomMessage[]>(() => loadFromStorage('chatMessages', []));

  // --- PERSISTENCE EFFECT ---
  useEffect(() => {
    localStorage.setItem('students', JSON.stringify(students));
    localStorage.setItem('courses', JSON.stringify(courses));
    localStorage.setItem('plugins', JSON.stringify(plugins));
    localStorage.setItem('library', JSON.stringify(library));
    localStorage.setItem('posts', JSON.stringify(posts));
    localStorage.setItem('events', JSON.stringify(events));
    localStorage.setItem('tasks', JSON.stringify(tasks));
    localStorage.setItem('documents', JSON.stringify(documents));
    localStorage.setItem('grades', JSON.stringify(grades));
    localStorage.setItem('chatMessages', JSON.stringify(chatMessages));
  }, [students, courses, plugins, library, posts, events, tasks, documents, grades, chatMessages]);

  const saveAll = useCallback(() => {
    const now = new Date().toLocaleTimeString();
    console.log(`Manual save triggered at ${now}`);
    alert("Todos los cambios han sido guardados en el almacenamiento local del navegador.");
  }, []);

  // --- ACTIONS (Memoized with useCallback for performance) ---

  const addStudent = useCallback((student: Student) => setStudents(prev => [student, ...prev]), []);
  const importStudents = useCallback((newStudents: Student[]) => setStudents(prev => [...prev, ...newStudents]), []);
  
  const removeStudent = useCallback((id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
    // Cascade delete: remove grades for this student
    setGrades(prev => prev.filter(g => g.studentId !== id));
  }, []);
  
  const updateStudent = useCallback((id: string, updatedData: Partial<Student>) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updatedData } : s));
  }, []);

  const addCourse = useCallback((course: Course) => setCourses(prev => [...prev, course]), []);
  
  const deleteCourse = useCallback((id: string) => {
    setCourses(prev => prev.filter(c => c.id !== id));
    if (activeCourseId === id) setActiveCourseId(null);
    // Cascade delete: Clean up related data
    setTasks(prev => prev.filter(t => t.courseId !== id));
    setPosts(prev => prev.filter(p => p.courseId !== id));
    setDocuments(prev => prev.filter(d => d.courseId !== id));
    setGrades(prev => prev.filter(g => g.courseId !== id));
    setChatMessages(prev => prev.filter(m => m.courseId !== id));
  }, [activeCourseId]);

  const enrollStudents = useCallback((courseId: string, studentIds: string[]) => {
    setCourses(prev => prev.map(c => {
      if (c.id === courseId) {
        const currentEnrolled = c.studentIds || [];
        const newEnrolled = [...new Set([...currentEnrolled, ...studentIds])];
        return { ...c, studentIds: newEnrolled };
      }
      return c;
    }));
  }, []);

  const withdrawStudent = useCallback((courseId: string, studentId: string) => {
    setCourses(prev => prev.map(c => {
       if(c.id === courseId && c.studentIds) {
           return { ...c, studentIds: c.studentIds.filter(id => id !== studentId) };
       }
       return c;
    }));
  }, []);

  const togglePlugin = useCallback((id: string) => {
    setPlugins(prev => prev.map(p => p.id === id ? { ...p, connected: !p.connected } : p));
  }, []);

  const addLibraryItem = useCallback((item: LibraryItem) => setLibrary(prev => [...prev, item]), []);
  const removeLibraryItem = useCallback((id: string) => setLibrary(prev => prev.filter(item => item.id !== id)), []);
  const toggleLibraryItemVisibility = useCallback((id: string) => {
    setLibrary(prev => prev.map(item => item.id === id ? { ...item, isPublic: !item.isPublic } : item));
  }, []);

  const addDocument = useCallback((doc: DocumentFile) => setDocuments(prev => [...prev, doc]), []);
  const removeDocument = useCallback((id: string) => setDocuments(prev => prev.filter(d => d.id !== id)), []);

  const addEvent = useCallback((event: CalendarEvent) => setEvents(prev => [...prev, event]), []);
  const removeEvent = useCallback((id: string) => setEvents(prev => prev.filter(e => e.id !== id)), []);
  const updateEvent = useCallback((id: string, updated: Partial<CalendarEvent>) => setEvents(prev => prev.map(e => e.id === id ? {...e, ...updated} : e)), []);

  const addTask = useCallback((task: Task) => setTasks(prev => [...prev, task]), []);
  const removeTask = useCallback((id: string) => {
      setTasks(prev => prev.filter(t => t.id !== id));
      // Cascade Delete: Grades
      setGrades(prev => prev.filter(g => g.taskId !== id));
  }, []);
  const toggleTask = useCallback((id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  }, []);

  const submitGrade = useCallback((grade: Grade) => {
     setGrades(prev => {
         const existing = prev.findIndex(g => g.id === grade.id || (g.studentId === grade.studentId && g.taskId === grade.taskId));
         if(existing >= 0) {
             const newGrades = [...prev];
             newGrades[existing] = { ...newGrades[existing], ...grade };
             return newGrades;
         }
         return [...prev, grade];
     });
  }, []);

  const addPost = useCallback((content: string, courseId: string) => {
    const newPost: Post = {
      id: Date.now().toString(),
      courseId,
      author: 'Prof. García',
      authorRole: 'teacher',
      date: 'Ahora mismo',
      content,
      isPinned: false,
      reactions: [],
      comments: []
    };
    setPosts(prev => [newPost, ...prev]);
  }, []);

  const deletePost = useCallback((id: string) => setPosts(prev => prev.filter(p => p.id !== id)), []);
  
  const togglePostPin = useCallback((id: string) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, isPinned: !p.isPinned } : p));
  }, []);

  const addComment = useCallback((postId: string, content: string) => {
     // Implementation placeholder
  }, []);

  const toggleReaction = useCallback((postId: string, emoji: string) => {
     // Implementation placeholder
  }, []);

  const addChatMessage = useCallback((msg: ClassroomMessage) => {
    setChatMessages(prev => [...prev, msg]);
  }, []);

  const deleteChatMessage = useCallback((id: string) => {
    setChatMessages(prev => prev.filter(m => m.id !== id));
  }, []);

  const toggleChatReaction = useCallback((id: string) => {
    setChatMessages(prev => prev.map(m => 
      m.id === id ? { ...m, reactions: m.reactions + 1 } : m
    ));
  }, []);

  // Memoize the value object to prevent unnecessary re-renders in consumers
  const value = useMemo(() => ({
    students, plugins, library, courses, activeCourseId, posts, events, tasks, documents, grades, chatMessages,
    setActiveCourse: setActiveCourseId,
    addCourse, deleteCourse,
    enrollStudents, withdrawStudent,
    addStudent, importStudents, updateStudent, removeStudent,
    togglePlugin,
    addLibraryItem, removeLibraryItem, toggleLibraryItemVisibility,
    addDocument, removeDocument,
    addEvent, removeEvent, updateEvent,
    addTask, toggleTask, removeTask,
    submitGrade,
    addPost, deletePost, togglePostPin, addComment, toggleReaction,
    addChatMessage, deleteChatMessage, toggleChatReaction,
    saveAll
  }), [
    students, plugins, library, courses, activeCourseId, posts, events, tasks, documents, grades, chatMessages,
    addCourse, deleteCourse, enrollStudents, withdrawStudent, addStudent, importStudents, updateStudent, removeStudent,
    togglePlugin, addLibraryItem, removeLibraryItem, toggleLibraryItemVisibility,
    addDocument, removeDocument, addEvent, removeEvent, updateEvent,
    addTask, toggleTask, removeTask, submitGrade,
    addPost, deletePost, togglePostPin, addComment, toggleReaction, 
    addChatMessage, deleteChatMessage, toggleChatReaction, saveAll
  ]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
