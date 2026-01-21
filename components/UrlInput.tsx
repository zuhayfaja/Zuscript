import React, { useState } from 'react';
import { Search, Plus, ListPlus } from 'lucide-react';

interface UrlInputProps {
  onAddUrls: (urls: string[]) => void;
}

export const UrlInput: React.FC<UrlInputProps> = ({ onAddUrls }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    // Split by new lines or commas and filter empty strings
    const urls = text.split(/[\n,]+/).map(u => u.trim()).filter(u => u.length > 0);
    
    if (urls.length > 0) {
      onAddUrls(urls);
      setText('');
    }
  };

  return (
    <div className="w-full bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <div className="relative">
          <div className="absolute top-4 left-4 pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <textarea
            className="block w-full pl-11 pr-4 py-3 bg-transparent border-0 text-slate-900 placeholder:text-slate-400 focus:ring-0 text-lg resize-none"
            placeholder="Paste YouTube URLs here (one per line to process multiple)..."
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        
        <div className="flex justify-between items-center px-4 pb-3">
          <p className="text-xs text-slate-400 font-medium">
            Supports Queueing & Multi-link
          </p>
          <button
            type="submit"
            disabled={!text.trim()}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-medium rounded-xl transition-all flex items-center gap-2 shadow-sm"
          >
            <ListPlus className="w-4 h-4" />
            <span>Add to Queue</span>
          </button>
        </div>
      </form>
    </div>
  );
};