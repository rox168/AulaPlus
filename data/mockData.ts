
import { Student, Plugin, IntegrationType, LibraryItem, CalendarEvent, Task, Post, DocumentFile, Course, Grade, StudentFile, StudentNote } from '../types';

// --- GENERATOR UTILS ---
const NAMES = ['Sofía', 'Mateo', 'Lucía', 'Hugo', 'Martina', 'Daniel', 'María', 'Pablo', 'Julia', 'Alejandro', 'Valeria', 'Álvaro', 'Paula', 'Adrián', 'Emma', 'David', 'Daniela', 'Diego', 'Carla', 'Mario', 'Leo', 'Claudia', 'Enzo', 'Vega', 'Bruno', 'Sara', 'Iker', 'Aitana', 'Lucas', 'Nora', 'Elena', 'Jorge', 'Raquel', 'Ivan'];
const SURNAMES = ['García', 'González', 'Rodríguez', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Gómez', 'Martin', 'Jiménez', 'Ruiz', 'Hernández', 'Díaz', 'Moreno', 'Muñoz', 'Álvarez', 'Romero', 'Alonso', 'Gutiérrez', 'Navarro', 'Torres', 'Domínguez', 'Vázquez', 'Ramos', 'Gil', 'Serrano', 'Molina', 'Blanco', 'Castro', 'Rubio', 'Morales'];
const GROUPS = ['Debate', 'Robótica', 'Teatro', 'Fútbol', 'Ajedrez', 'Coro', 'Apoyo', 'Olimpiadas Mat.', 'Periódico Escolar', 'Voleibol', 'Huerto Escolar', 'Programación', 'Baloncesto', 'Danza'];

// Updated grades list with new classes
const AVAILABLE_GRADES = ['3º ESO A', '3º ESO B', '4º ESO A', '4º ESO B', '1º Bach A', '1º Bach B'];

const FILE_NAMES = [
  { name: 'Redacción_Verano.pdf', type: 'pdf' },
  { name: 'Autorización_Excursión.jpg', type: 'img' },
  { name: 'Ejercicios_Algebra_Tema1.pdf', type: 'pdf' },
  { name: 'Presentación_Historia.ppt', type: 'doc' },
  { name: 'Proyecto_Ciencias.docx', type: 'doc' },
  { name: 'Certificado_Inglés.pdf', type: 'pdf' },
  { name: 'Justificante_Médico.jpg', type: 'img' },
  { name: 'Esquema_Revolución_Francesa.jpg', type: 'img' }
];

const NOTES_TEMPLATES = [
  { text: "Muestra gran interés en clase, participa activamente.", category: 'academic' },
  { text: "Olvida entregar las tareas a tiempo frecuentemente.", category: 'behavior' },
  { text: "Ha mejorado notablemente sus calificaciones este mes.", category: 'academic' },
  { text: "Reunión con los padres: comentan situación familiar complicada.", category: 'family' },
  { text: "Excelente compañerismo, ayuda a los demás en trabajos grupales.", category: 'behavior' },
  { text: "Necesita refuerzo en comprensión lectora.", category: 'academic' },
  { text: "Distraído durante las explicaciones teóricas.", category: 'behavior' }
];

const STRENGTHS_LIST = ['Liderazgo', 'Creatividad', 'Cálculo Mental', 'Oratoria', 'Dibujo', 'Redacción', 'Empatía', 'Trabajo en equipo', 'Resolución de problemas', 'Pensamiento Crítico', 'Lógica', 'Deportes'];
const WEAKNESSES_LIST = ['Puntualidad', 'Ortografía', 'Atención', 'Organización', 'Timidez', 'Gestión del tiempo', 'Caligrafía'];

const getRandomSubset = <T>(arr: T[], min: number, max: number): T[] => {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.floor(Math.random() * (max - min + 1)) + min);
};

// Generate more students to fill the new classes (Increased to 100)
const generateStudents = (count: number): Student[] => {
  return Array.from({ length: count }, (_, i) => {
    const name = NAMES[Math.floor(Math.random() * NAMES.length)];
    const surname1 = SURNAMES[Math.floor(Math.random() * SURNAMES.length)];
    const surname2 = SURNAMES[Math.floor(Math.random() * SURNAMES.length)];
    const fullName = `${name} ${surname1} ${surname2}`;
    
    // Distribute students among the new grades
    const gradeGroup = AVAILABLE_GRADES[i % AVAILABLE_GRADES.length]; 
    
    // Generate Rich Files
    const numFiles = Math.floor(Math.random() * 4) + 1; // 1 to 4 files
    const studentFiles: StudentFile[] = getRandomSubset(FILE_NAMES, 1, 4).map((f, idx) => ({
      id: `f_${i}_${idx}`,
      name: f.name,
      type: f.type as any,
      url: '#',
      uploadDate: new Date(2024, 8 + Math.floor(Math.random() * 3), Math.floor(Math.random() * 28) + 1),
      size: `${(Math.random() * 5 + 0.5).toFixed(1)} MB`
    }));

    // Generate Rich Notes
    const studentNotes: StudentNote[] = getRandomSubset(NOTES_TEMPLATES, 1, 3).map((n, idx) => ({
      id: `n_${i}_${idx}`,
      date: new Date(2024, 9 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 28) + 1),
      text: n.text,
      category: n.category as any,
      author: 'Prof. García'
    }));

    return {
      id: `st_${i + 1}`,
      name: fullName,
      grade: gradeGroup,
      attendance: Math.floor(Math.random() * (100 - 65) + 65), // 65-100
      performance: Math.floor(Math.random() * (100 - 50) + 50), // 50-100
      email: `${name.toLowerCase()}.${surname1.toLowerCase()}@edu.com`,
      parentContact: `+34 600 ${Math.floor(100000 + Math.random() * 900000)}`,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random&color=fff&size=128`,
      strengths: getRandomSubset(STRENGTHS_LIST, 1, 3),
      weaknesses: getRandomSubset(WEAKNESSES_LIST, 0, 2),
      notes: studentNotes,
      files: studentFiles,
      groups: getRandomSubset(GROUPS, 0, 2),
      bio: `Estudiante de ${gradeGroup}. ${getRandomSubset(STRENGTHS_LIST, 1, 1)[0]} destacado.`
    };
  });
};

export const INITIAL_STUDENTS: Student[] = generateStudents(100);

export const INITIAL_COURSES: Course[] = [
  {
    id: 'c1',
    title: 'Matemáticas Avanzadas',
    grade: '3º ESO A',
    code: 'MAT-301',
    schedule: 'Lunes y Miércoles 09:00',
    themeColor: 'from-blue-600 to-indigo-600'
  },
  {
    id: 'c2',
    title: 'Historia Universal',
    grade: '3º ESO B',
    code: 'HIS-202',
    schedule: 'Martes y Jueves 11:30',
    themeColor: 'from-amber-600 to-orange-600'
  },
  {
    id: 'c3',
    title: 'Biología y Geología',
    grade: '4º ESO A',
    code: 'BIO-401',
    schedule: 'Viernes 10:00',
    themeColor: 'from-emerald-600 to-teal-600'
  },
  {
    id: 'c4',
    title: 'Robótica y Tecnología',
    grade: '4º ESO B',
    code: 'TEC-402',
    schedule: 'Lunes y Viernes 12:30',
    themeColor: 'from-slate-700 to-slate-900'
  },
  {
    id: 'c5',
    title: 'Literatura Universal',
    grade: '1º Bach A',
    code: 'LIT-101',
    schedule: 'Miércoles y Jueves 08:30',
    themeColor: 'from-rose-600 to-pink-600'
  },
  // NEW CLASS: Programming
  {
    id: 'c6',
    title: 'Programación Full Stack',
    grade: '1º Bach B',
    code: 'DEV-101',
    schedule: 'Martes y Jueves 16:00',
    themeColor: 'from-cyan-600 to-blue-600'
  },
  // NEW CLASS: PE
  {
    id: 'c7',
    title: 'Educación Física',
    grade: '3º ESO A',
    code: 'EFI-301',
    schedule: 'Viernes 09:00',
    themeColor: 'from-lime-500 to-green-600'
  }
];

export const INITIAL_PLUGINS: Plugin[] = [
  { 
    id: '1', 
    name: IntegrationType.MICROSOFT, 
    icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Microsoft_365_%282022%29.svg/1200px-Microsoft_365_%282022%29.svg.png', 
    connected: true, 
    description: 'Suite completa de productividad. Sincroniza documentos de Word, Excel y OneDrive.',
    category: 'Productividad',
    tags: ['Ofimática', 'Nube', 'Popular']
  },
  { 
    id: '2', 
    name: IntegrationType.GOOGLE, 
    icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Google_Drive_icon_%282020%29.svg/2048px-Google_Drive_icon_%282020%29.svg.png', 
    connected: false, 
    description: 'Acceso directo a Drive, Classroom y Docs para gestión de tareas.',
    category: 'Productividad',
    tags: ['Gratis', 'Almacenamiento']
  },
  { 
    id: '3', 
    name: IntegrationType.CANVA, 
    icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Canva_icon_2021.svg/600px-Canva_icon_2021.svg.png', 
    connected: false, 
    description: 'Crea presentaciones y diseños visuales impactantes directamente.',
    category: 'Recursos',
    tags: ['Diseño', 'Creatividad']
  },
  { 
    id: '4', 
    name: IntegrationType.NOTION, 
    icon: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png', 
    connected: true, 
    description: 'Espacio de trabajo todo en uno. Importa tus bases de datos y wikis.',
    category: 'Utilidades',
    tags: ['Organización', 'Notas', 'Premium']
  },
  { 
    id: '5', 
    name: IntegrationType.ZOOM, 
    icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Zoom_Communications_Logo.svg/1200px-Zoom_Communications_Logo.svg.png', 
    connected: false, 
    description: 'Programa videoconferencias para tus clases online.',
    category: 'Comunicación',
    tags: ['Video', 'Reuniones']
  },
];

export const INITIAL_LIBRARY: LibraryItem[] = [
  { id: 'f1', parentId: null, name: 'Unidad 1: Álgebra', type: 'folder', uploadDate: new Date('2024-08-20'), isPublic: true, tags: ['matemáticas', 'trimestre 1'] },
  { id: 'f2', parentId: null, name: 'Unidad 2: Biología Celular', type: 'folder', uploadDate: new Date('2024-09-01'), isPublic: false, tags: ['planificación'] },
  { id: 'f3', parentId: null, name: 'Recursos Literatura', type: 'folder', uploadDate: new Date('2024-08-15'), isPublic: true, tags: ['lecturas'] },
  { id: 'd1', parentId: 'f1', name: 'Teoría_Polinomios.pdf', type: 'pdf', size: '2.4 MB', uploadDate: new Date('2024-08-22'), isPublic: true, tags: [] },
  { id: 'd2', parentId: 'f1', name: 'Ejercicios_Práctica.docx', type: 'doc', size: '1.1 MB', uploadDate: new Date('2024-08-23'), isPublic: true, tags: ['deberes'] },
  { id: 'd3', parentId: 'f2', name: 'Examen_Borrador_Célula.doc', type: 'doc', size: '0.5 MB', uploadDate: new Date('2024-09-10'), isPublic: false, tags: ['confidencial'] },
  { id: 'd4', parentId: null, name: 'Syllabus_General.pdf', type: 'pdf', size: '1.5 MB', uploadDate: new Date('2024-08-10'), isPublic: true, tags: ['info'] },
];

export const INITIAL_POSTS: Post[] = [
  { 
    id: 'p1', 
    courseId: 'c1',
    author: 'Prof. García', 
    authorRole: 'teacher',
    date: 'Hace 2 horas', 
    content: '🚨 Recordad que el examen del Tema 2 se ha movido al viernes para daros más tiempo de estudio. ¡Aprovechad para repasar polinomios!', 
    isPinned: true,
    reactions: [
      { emoji: '👍', count: 12, userReacted: true },
      { emoji: '❤️', count: 5, userReacted: false }
    ],
    comments: [
      { id: 'c1', author: 'Lucía G.', date: 'Hace 1 hora', content: '¡Gracias profe! Nos viene genial.', authorRole: 'student' },
      { id: 'c2', author: 'Marcos R.', date: 'Hace 50 min', content: '¿Entran las identidades notables?', authorRole: 'student' },
    ]
  },
  { 
    id: 'p2', 
    courseId: 'c3', 
    author: 'Prof. García', 
    authorRole: 'teacher',
    date: 'Ayer', 
    content: 'Para la práctica de laboratorio de mañana, recordad traer bata blanca. No se permitirá el acceso sin ella.', 
    reactions: [
      { emoji: '🔬', count: 8, userReacted: false }
    ],
    comments: []
  },
  { 
    id: 'p3', 
    courseId: 'c6', 
    author: 'Prof. García', 
    authorRole: 'teacher',
    date: 'Hace 30 min', 
    content: 'Bienvenidos al curso de Programación Full Stack. Por favor, instalad VS Code y Node.js para la próxima clase.', 
    reactions: [
      { emoji: '💻', count: 15, userReacted: true }
    ],
    comments: []
  },
];

const today = new Date();
export const INITIAL_EVENTS: CalendarEvent[] = [
  { id: '1', courseId: 'c1', title: 'Examen de Álgebra', date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2), time: '10:00', type: 'exam' },
  { id: '2', courseId: 'c3', title: 'Entrega Informe Lab', date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5), time: '23:59', type: 'assignment' },
  { id: '3', courseId: 'c5', title: 'Comentario de Texto', date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3), time: '09:00', type: 'class' },
];

export const INITIAL_TASKS: Task[] = [
  { id: 't1', courseId: 'c1', title: 'Examen Unidad 1', dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5), completed: true, maxPoints: 10 },
  { id: 't2', courseId: 'c1', title: 'Ejercicios Polinomios', dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2), completed: true, maxPoints: 10 },
  { id: 't3', courseId: 'c3', title: 'Dibujo Célula Vegetal', dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1), completed: false, maxPoints: 10 },
  { id: 't4', courseId: 'c4', title: 'Diseño Circuito Básico', dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 4), completed: false, maxPoints: 20 },
  { id: 't5', courseId: 'c5', title: 'Lectura Capítulos 1-3', dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2), completed: false, maxPoints: 5 },
  { id: 't6', courseId: 'c6', title: 'Instalación Entorno', dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1), completed: false, maxPoints: 5 },
];

export const INITIAL_DOCUMENTS: DocumentFile[] = [
    { id: '1', courseId: 'c1', name: 'Guía_Curso.pdf', size: '1.2 MB', type: 'pdf', uploadDate: '12 Ago 2024' },
    { id: '2', courseId: 'c3', name: 'Manual_Laboratorio.pdf', size: '3.5 MB', type: 'pdf', uploadDate: '10 Sep 2024' },
];

// --- GENERATE MOCK GRADES FOR ALL STUDENTS ---
export const INITIAL_GRADES: Grade[] = [];

INITIAL_STUDENTS.forEach(student => {
  // Determine which course the student belongs to based on grade
  const course = INITIAL_COURSES.find(c => c.grade === student.grade);
  if (course) {
     const courseTasks = INITIAL_TASKS.filter(t => t.courseId === course.id);
     courseTasks.forEach(task => {
        // 90% chance of having a grade
        if (Math.random() > 0.1) {
            // Generate a realistic score based on student's performance stat
            const baseScore = student.performance / 10; // e.g. 8.5
            const variance = (Math.random() * 2) - 1; // -1 to +1
            let finalScore = Math.round((baseScore + variance) * 10) / 10;
            
            // Adjust to max points
            const max = task.maxPoints || 10;
            if (max !== 10) {
               finalScore = Math.round((finalScore / 10) * max);
            }
            
            // Clamp
            finalScore = Math.max(0, Math.min(finalScore, max));

            INITIAL_GRADES.push({
                id: `g_${student.id}_${task.id}`,
                studentId: student.id,
                courseId: course.id,
                taskId: task.id,
                score: finalScore,
                date: new Date()
            });
        }
     });
  }
});
