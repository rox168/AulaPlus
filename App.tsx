
import React, { Suspense, lazy } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import MainLayout from './components/MainLayout';
import LoadingScreen from './components/LoadingScreen';

// --- Lazy Load Components (Code Splitting) ---
// This ensures the user only downloads the code for the page they are visiting.
const Dashboard = lazy(() => import('./components/Dashboard'));
const StudentList = lazy(() => import('./components/StudentList'));
const CourseManager = lazy(() => import('./components/CourseManager'));
const AIAssistant = lazy(() => import('./components/AIAssistant'));
const PluginStore = lazy(() => import('./components/PluginStore'));
const LibraryManager = lazy(() => import('./components/LibraryManager'));
const CalendarManager = lazy(() => import('./components/CalendarManager'));
const Gradebook = lazy(() => import('./components/Gradebook'));
const AttendanceManager = lazy(() => import('./components/AttendanceManager'));
const ClassroomTools = lazy(() => import('./components/ClassroomTools'));
const RubricsManager = lazy(() => import('./components/RubricsManager'));

const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            {/* Main Application Layout */}
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Dashboard />} />
              
              {/* Module Routes */}
              <Route path="students" element={<StudentList />}>
                 <Route path=":studentId" element={<StudentList />} />
              </Route>
              
              <Route path="attendance" element={<AttendanceManager />} />
              <Route path="gradebook" element={<Gradebook />} />
              <Route path="rubrics" element={<RubricsManager />} />
              <Route path="calendar" element={<CalendarManager />} />
              <Route path="courses" element={<CourseManager />} />
              <Route path="library" element={<LibraryManager />} />
              <Route path="tools" element={<ClassroomTools />} />
              <Route path="ai-assistant" element={<AIAssistant />} />
              <Route path="plugins" element={<PluginStore />} />
              
              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
            
            {/* Future: Add AuthLayout for /login here */}
          </Routes>
        </Suspense>
      </HashRouter>
    </AppProvider>
  );
};

export default App;
