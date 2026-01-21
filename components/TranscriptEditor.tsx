import React, { useState, useEffect } from 'react';
import { Download, Edit2, Check, X } from 'lucide-react';
import { TranscriptData } from '../types';

interface TranscriptEditorProps {
  data: TranscriptData;
  onDownload: (title: string, content: string) => void;
  onClose: () => void;
}

export const TranscriptEditor: React.FC<TranscriptEditorProps> = ({ data, onDownload, onClose }) => {
  const [editableContent, setEditableContent] = useState(data.content);
  const [editableTitle, setEditableTitle] = useState(data.title);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setEditableContent(data.content);
    setEditableTitle(data.title);
  }, [data]);

  const handleDownload = () => {
    onDownload(editableTitle, editableContent);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex-1 mr-4">
              {isEditing ? (
                   <input 
                      type="text" 
                      value={editableTitle}
                      onChange={(e) => setEditableTitle(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-lg font-semibold text-slate-800"
                   />
              ) : (
                  <h2 className="text-lg font-semibold text-slate-800 truncate" title={editableTitle}>
                      {editableTitle}
                  </h2>
              )}
              <div className="text-xs text-slate-400 mt-1">
                {data.isExact ? 'Exact Transcript' : 'AI Summary'} • {data.url}
              </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`p-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                isEditing 
                  ? 'bg-indigo-50 text-indigo-700' 
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isEditing ? <Check className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{isEditing ? 'Done' : 'Edit'}</span>
            </button>
            
            <div className="h-6 w-px bg-slate-200 mx-1"></div>

            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm shadow-indigo-200 flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>

             <button
              onClick={onClose}
              className="ml-2 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 relative bg-slate-50">
          {isEditing ? (
            <textarea
              value={editableContent}
              onChange={(e) => setEditableContent(e.target.value)}
              className="w-full h-full p-8 resize-none focus:outline-none focus:ring-inset focus:ring-2 focus:ring-indigo-500/10 bg-white font-serif text-slate-700 leading-relaxed text-lg custom-scrollbar"
              spellCheck={false}
            />
          ) : (
            <div className="w-full h-full p-8 overflow-y-auto custom-scrollbar bg-white">
              <div className="max-w-3xl mx-auto prose prose-slate prose-lg">
                  <p className="whitespace-pre-wrap font-serif text-slate-700 leading-relaxed">
                      {editableContent}
                  </p>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="px-6 py-2 bg-white border-t border-slate-100 text-xs text-slate-400 flex justify-between">
          <span>{editableContent.length} characters</span>
          <span>Press Esc to close</span>
        </div>
      </div>
    </div>
  );
};