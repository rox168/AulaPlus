
import React, { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';

const MainLayout: React.FC = () => {
  const navigate = useNavigate();

  // Global Shortcut: Press 'ñ' to go to Dashboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input field, textarea or content editable element
      const target = e.target as HTMLElement;
      const isTyping = target.tagName === 'INPUT' || 
                       target.tagName === 'TEXTAREA' || 
                       target.isContentEditable;

      if (isTyping) return;

      if (e.key === 'ñ' || e.key === 'Ñ') {
        navigate('/');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  return (
    <div className="flex h-screen bg-background text-slate-800 font-sans overflow-hidden">
      {/* Fixed Sidebar */}
      <Sidebar />

      {/* Main Content Area - Isolated Scroll Context */}
      <main className="flex-1 ml-64 relative flex flex-col h-full overflow-hidden bg-slate-50/50">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto h-full min-h-[calc(100vh-4rem)]">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
