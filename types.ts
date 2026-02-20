
export interface StudentNote {
  id: string;
  date: Date;
  text: string;
  category: 'behavior' | 'academic' | 'family' | 'other';
  author: string;
}

export interface StudentActivity {
  id: string;
  type: 'submission' | 'grade' | 'attendance' | 'note' | 'system';
  title: string;
  date: Date;
  description?: string;
}

export interface StudentFile {
  id: string;
  name: string;
  url: string;
  type: 'pdf' | 'doc' | 'img';
  uploadDate: Date;
  size: string;
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  attendance: number;
  performance: number; // 0-100
  email: string;
  parentContact: string;
  avatar: string;
  coverImage?: string; // New: Customizable profile cover
  groups?: string[];
  strengths?: string[];
  weaknesses?: string[];
  notes?: StudentNote[];
  activityLog?: StudentActivity[]; // New: Timeline
  files?: StudentFile[]; // New: Student specific files
  bio?: string; // New: Personal bio/observations
}

export interface Course {
  id: string;
  title: string;
  grade: string; // e.g. "3º ESO A"
  code: string;
  schedule: string;
  themeColor: string; 
  description?: string;
  studentIds?: string[]; // New: Explicit enrollment list
}

// --- RUBRIC TYPES ---
export interface RubricCell {
  levelId: string;
  description: string;
}

export interface RubricCriterion {
  id: string;
  title: string;
  weight: number; // Percentage
  cells: Record<string, string>; // levelId -> description
}

export interface RubricLevel {
  id: string;
  label: string;
  score: number;
  color: string;
}

export interface Rubric {
  id: string;
  title: string;
  subject?: string;
  lastModified: Date;
  levels: RubricLevel[];
  criteria: RubricCriterion[];
}

// --- LIBRARY TYPES ---
export type FileType = 'folder' | 'pdf' | 'doc' | 'ppt' | 'img' | 'video' | 'other';

export interface LibraryItem {
  id: string;
  parentId: string | null; // null = root
  name: string;
  type: FileType;
  size?: string;
  uploadDate: Date;
  isPublic: boolean; // Permission: Visible to students?
  tags: string[];
}

// Legacy type for CourseManager specific documents
export interface DocumentFile {
  id: string;
  courseId: string; // Added link to course
  folderId?: string; // New: Folder organization within course
  name: string;
  size: string;
  type: 'pdf' | 'doc' | 'ppt' | 'img' | 'folder' | 'other';
  uploadDate: string;
  author?: string;
}

// --- CALENDAR TYPES ---
export type EventType = 'exam' | 'class' | 'assignment' | 'presentation' | 'personal' | 'meeting';

export interface CalendarEvent {
  id: string;
  courseId?: string; // Optional link to course
  title: string;
  date: Date;
  time: string; // Start time
  endTime?: string; // End time
  type: EventType;
  description?: string;
  color?: string; // Hex or tailwind class
  location?: string;
}

export interface Task {
  id: string;
  courseId?: string;
  title: string;
  description?: string;
  dueDate: Date;
  completed: boolean;
  maxPoints?: number; // For grading
}

export interface Grade {
  id: string;
  studentId: string;
  courseId: string;
  taskId: string; // Links to a Task (assignment/exam)
  score: number;
  feedback?: string;
  date: Date;
}

// --- SOCIAL / STREAM TYPES ---
export interface Reaction {
  emoji: string;
  count: number;
  userReacted: boolean;
}

export interface Comment {
  id: string;
  author: string;
  authorRole?: 'teacher' | 'student';
  avatar?: string;
  date: string; // ISO or relative string
  content: string;
}

export interface Post {
  id: string;
  courseId: string; // Added link to course
  author: string;
  authorRole: 'teacher' | 'student';
  date: string;
  content: string;
  isPinned?: boolean;
  reactions: Reaction[];
  comments: Comment[];
}

// --- CLASSROOM CHAT TYPES ---
export interface ClassroomMessage {
  id: string;
  courseId: string; // To segregate chats by class
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  role: 'teacher' | 'student';
  text: string;
  timestamp: Date;
  reactions: number; // Count of likes/thumbs up
}

// --- INTEGRATION TYPES ---
export enum IntegrationType {
  MICROSOFT = 'Microsoft 365',
  GOOGLE = 'Google Workspace',
  CANVA = 'Canva',
  NOTION = 'Notion',
  SLACK = 'Slack',
  ZOOM = 'Zoom'
}

export type PluginCategory = 'Todas' | 'Comunicación' | 'Productividad' | 'Recursos' | 'Utilidades';

export interface Plugin {
  id: string;
  name: IntegrationType;
  icon: string;
  connected: boolean;
  description: string;
  category?: PluginCategory;
  tags?: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isError?: boolean;
}

export interface AIContext {
  students?: Student[];
  currentScreen?: string;
}
