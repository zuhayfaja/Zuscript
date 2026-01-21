import React from 'react';
import { FileText, Youtube } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-red-600 p-1.5 rounded-lg">
            <Youtube className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800">TubeScript</span>
        </div>
        <div className="flex items-center gap-4">
          <a href="#" className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors hidden sm:block">
            How it works
          </a>
          <div className="h-4 w-px bg-slate-200 hidden sm:block"></div>
          <div className="flex items-center gap-1.5 text-sm font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
            <FileText className="w-4 h-4" />
            <span>PDF Generator</span>
          </div>
        </div>
      </div>
    </header>
  );
};