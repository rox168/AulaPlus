
import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, BookOpen, Bot, Settings, Plug, LogOut, FolderOpen, Calendar, Save, TableProperties, ClipboardCheck, PenTool, ClipboardList } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const Sidebar: React.FC = () => {
  const { saveAll } = useAppContext();
  
  const navClasses = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      isActive
        ? 'bg-primary text-white shadow-md'
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <aside className="w-64 bg-surface h-screen border-r border-slate-200 flex flex-col fixed left-0 top-0 z-20">
      <div className="p-6 flex items-center gap-3 border-b border-slate-100">
        <div className="w-8 h-8 bg-gradient-to-tr from-primary to-accent rounded-lg flex items-center justify-center text-white font-bold">
          A
        </div>
        <span className="text-xl font-bold text-slate-800 tracking-tight">AulaPlus</span>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto custom-scrollbar">
        <NavLink to="/" className={navClasses}>
          <LayoutDashboard size={20} />
          <span>Panel de Control</span>
        </NavLink>
        <NavLink to="/students" className={navClasses}>
          <Users size={20} />
          <span>Mis Alumnos</span>
        </NavLink>
        <NavLink to="/attendance" className={navClasses}>
          <ClipboardCheck size={20} />
          <span>Asistencia</span>
        </NavLink>
        <NavLink to="/gradebook" className={navClasses}>
          <TableProperties size={20} />
          <span>Cuaderno Notas</span>
        </NavLink>
        <NavLink to="/rubrics" className={navClasses}>
          <ClipboardList size={20} />
          <span>Rúbricas</span>
        </NavLink>
        <NavLink to="/calendar" className={navClasses}>
          <Calendar size={20} />
          <span>Calendario</span>
        </NavLink>
        <NavLink to="/courses" className={navClasses}>
          <BookOpen size={20} />
          <span>Aula Virtual</span>
        </NavLink>
        <NavLink to="/library" className={navClasses}>
          <FolderOpen size={20} />
          <span>Material del Profesor</span>
        </NavLink>
        <NavLink to="/tools" className={navClasses}>
          <PenTool size={20} />
          <span>Herramientas Aula</span>
        </NavLink>
        <NavLink to="/ai-assistant" className={navClasses}>
          <Bot size={20} />
          <span>Copiloto IA</span>
          <span className="ml-auto bg-accent/10 text-accent text-xs px-2 py-0.5 rounded-full font-medium">BETA</span>
        </NavLink>
        <NavLink to="/plugins" className={navClasses}>
          <Plug size={20} />
          <span>Integraciones</span>
        </NavLink>
      </nav>

      <div className="p-4 border-t border-slate-100 space-y-2">
        <button 
          onClick={saveAll}
          className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:text-primary hover:bg-slate-50 rounded-lg w-full transition-colors font-medium"
        >
          <Save size={20} />
          <span>Guardar Cambios</span>
        </button>
        <button className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-lg w-full transition-colors">
          <LogOut size={20} />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
