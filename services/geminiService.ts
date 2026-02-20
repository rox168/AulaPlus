
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AIContext, Student, Course } from "../types";

// Ensure API key is available
const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

const MODEL_NAME = 'gemini-3-flash-preview';

const BASE_SYSTEM_INSTRUCTION = `Eres "AulaPlus Copilot", un asistente pedagógico experto diseñado para ayudar a profesores.
Tus respuestas deben ser:
1. **Prácticas y Directas**: Evita la teoría excesiva, ve al grano.
2. **Formateadas**: Usa Markdown, Negritas, Listas y Tablas siempre que sea posible para facilitar la lectura rápida.
3. **Empáticas pero Profesionales**: Mantén un tono de apoyo al docente.

ROLES Y CAPACIDADES:
- **Planificación**: Creación de unidades didácticas, rúbricas y adaptación curricular.
- **Evaluación**: Generación de exámenes, quizzes y criterios de evaluación.
- **Análisis de Datos**: Si recibes datos JSON, analízalos buscando patrones ocultos (asistencia vs notas).
- **Comunicación**: Redacción de correos a familias con tono constructivo (método "Sandwich": positivo-mejora-positivo).

IMPORTANTE: Si se te proporcionan datos de alumnos o cursos, ÚSALOS explícitamente en tu respuesta. No inventes datos.`;

export const generateAIResponse = async (prompt: string, context?: AIContext & { selectedCourse?: Course | null, selectedStudent?: Student | null }): Promise<string> => {
  if (!apiKey) {
    return "⚠️ **Error de Configuración**: API Key no encontrada. Por favor, configura tu entorno local.";
  }

  try {
    let fullPrompt = prompt;
    let dataContext = "";

    // 1. Build Context String based on what is selected
    if (context?.selectedStudent) {
        // Specific Student Context
        const s = context.selectedStudent;
        dataContext = `
        [CONTEXTO ACTIVO: ALUMNO INDIVIDUAL]
        Nombre: ${s.name}
        Curso: ${s.grade}
        Rendimiento: ${s.performance}/100
        Asistencia: ${s.attendance}%
        Fortalezas: ${s.strengths?.join(', ') || 'No registradas'}
        Áreas de mejora: ${s.weaknesses?.join(', ') || 'No registradas'}
        Notas recientes: ${JSON.stringify(s.notes?.slice(0, 3) || [])}
        `;
    } else if (context?.selectedCourse && context?.students) {
        // Specific Course Context
        const c = context.selectedCourse;
        // Filter students belonging to this course
        const classStudents = context.students.filter(s => 
            c.studentIds?.includes(s.id) || s.grade === c.grade
        );
        
        const classStats = {
            total: classStudents.length,
            avgPerformance: Math.round(classStudents.reduce((acc, s) => acc + s.performance, 0) / (classStudents.length || 1)),
            avgAttendance: Math.round(classStudents.reduce((acc, s) => acc + s.attendance, 0) / (classStudents.length || 1)),
            studentsList: classStudents.map(s => ({ n: s.name, p: s.performance, a: s.attendance }))
        };

        dataContext = `
        [CONTEXTO ACTIVO: CLASE COMPLETA]
        Asignatura: ${c.title}
        Nivel: ${c.grade}
        Horario: ${c.schedule}
        Estadísticas Clase: ${JSON.stringify(classStats)}
        `;
    } else if (context?.students) {
        // General Context (Summary of all)
        const summary = context.students.map(s => ({
            n: s.name,
            g: s.grade,
            p: s.performance
        })).slice(0, 50); // Limit to avoid token limit in huge lists

        dataContext = `
        [CONTEXTO GENERAL: LISTADO RESUMIDO]
        ${JSON.stringify(summary)}
        `;
    }

    // 2. Combine Prompt
    fullPrompt = `
    ${dataContext ? `DATOS DEL SISTEMA PARA ANÁLISIS:\n${dataContext}\n----------------\n` : ''}
    
    SOLICITUD DEL USUARIO:
    "${prompt}"
    
    INSTRUCCIONES ADICIONALES:
    - Si la solicitud pide crear un EXAMEN o QUIZ, devuélvelo en formato Markdown limpio con las respuestas correctas en negrita al final.
    - Si la solicitud pide un EMAIL, redacta el asunto y el cuerpo claramente.
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: fullPrompt,
      config: {
        systemInstruction: BASE_SYSTEM_INSTRUCTION,
        temperature: 0.7, // Balance creativity and precision
      }
    });

    return response.text || "La IA no devolvió respuesta. Inténtalo de nuevo.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "❌ **Error de Conexión**: No pude conectar con el servicio de IA. Verifica tu conexión a internet o la cuota de la API.";
  }
};

export const generateStudentReport = async (studentName: string, studentData: any): Promise<string> => {
  const prompt = `Genera un informe formal de tutoría para los padres de ${studentName}.
  Datos: Rendimiento ${studentData.performance}/100, Asistencia ${studentData.attendance}%.
  Fortalezas: ${studentData.strengths?.join(', ')}. Debilidades: ${studentData.weaknesses?.join(', ')}.
  
  IMPORTANTE PARA EL TONO:
  - El informe debe ser constructivo y empático.
  - Usa el método "Sandwich": Comienza con aspectos positivos, aborda las áreas de mejora y cierra con optimismo.
  - Recuerda que este es un borrador informativo basado únicamente en los datos académicos proporcionados.
  - Evita lenguaje que suene a diagnóstico clínico o sentencia definitiva. Usa frases como "hemos observado", "parece que", "se recomienda".
  `;
  
  return generateAIResponse(prompt);
};

export const generateQuiz = async (topic: string, difficulty: 'Fácil' | 'Medio' | 'Difícil'): Promise<string> => {
  const prompt = `Crea un examen tipo test de 5 preguntas sobre "${topic}" (Dificultad: ${difficulty}). 
  Formato Markdown. Incluye tabla de respuestas al final.`;
  return generateAIResponse(prompt);
};

export const generateLessonPlan = async (topic: string, duration: string): Promise<string> => {
  const prompt = `Crea una planificación de clase ("Lesson Plan") para "${topic}" (${duration}). 
  Usa una tabla para distribuir los tiempos. Incluye: Objetivos, Materiales, Actividad de "Enganche" (Hook), Desarrollo y Cierre.`;
  return generateAIResponse(prompt);
};

export const generateRubricContent = async (topic: string, gradeLevel: string): Promise<string> => {
  const prompt = `Genera una tabla de Rúbrica de Evaluación para "${topic}" dirigida a alumnos de ${gradeLevel}.
  
  Estructura de respuesta requerida (Markdown Table):
  | Criterio (Peso %) | Excelente (10-9) | Bueno (8-7) | Mejorable (6-5) | Insuficiente (4-0) |
  | --- | --- | --- | --- | --- |
  | [Nombre Criterio] | [Descripción] | [Descripción] | [Descripción] | [Descripción] |
  
  Genera 4 criterios clave. Asegúrate de que los descriptores sean concretos y observables.`;
  
  return generateAIResponse(prompt);
};
