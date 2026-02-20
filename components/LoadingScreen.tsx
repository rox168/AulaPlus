
import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingScreen: React.FC = () => {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-slate-50/50 animate-fade-in">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
        </div>
        <div className="text-center space-y-1">
          <h3 className="text-sm font-bold text-slate-800">Cargando AulaPlus...</h3>
          <p className="text-xs text-slate-400">Preparando tu espacio de trabajo</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
