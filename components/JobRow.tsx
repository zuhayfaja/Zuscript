import React, { useMemo } from 'react';
import { Job, JobStatus } from '../types';
import { 
  Loader2, CheckCircle2, XCircle, 
  Download, Eye, RefreshCw, Trash2, Clock, Timer, FileText
} from 'lucide-react';
import { generatePdf } from '../utils/pdfGenerator';

interface JobRowProps {
  job: Job;
  viewMode: 'list' | 'grid';
  estimatedWaitTime?: number;
  isSelected?: boolean;
  onToggleSelect?: (id: string) => void;
  onView: (job: Job) => void;
  onRetry: (id: string) => void;
  onDelete: (id: string) => void;
}

export const JobRow: React.FC<JobRowProps> = ({ 
  job, 
  viewMode,
  estimatedWaitTime, 
  isSelected = false, 
  onToggleSelect, 
  onView, 
  onRetry, 
  onDelete 
}) => {
  
  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (job.result) {
      generatePdf(job.result.title, job.result.content, job.result.url, job.result.isExact);
    }
  };

  const duration = useMemo(() => {
    if (job.status === JobStatus.COMPLETED && job.completedAt && job.createdAt) {
      const ms = new Date(job.completedAt).getTime() - new Date(job.createdAt).getTime();
      const seconds = Math.round(ms / 1000);
      if (seconds < 60) return `${seconds}s`;
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}m ${secs}s`;
    }
    return null;
  }, [job.completedAt, job.createdAt, job.status]);

  const StatusIcon = () => {
    switch (job.status) {
      case JobStatus.QUEUED: return <Clock className="w-5 h-5 text-slate-400" />;
      case JobStatus.PROCESSING: return <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />;
      case JobStatus.COMPLETED: return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case JobStatus.FAILED: return <XCircle className="w-5 h-5 text-red-500" />;
    }
  };

  // --- GRID VIEW ---
  if (viewMode === 'grid') {
    return (
      <div 
        className={`
          group relative flex flex-col justify-between p-5 rounded-2xl border transition-all duration-300 ease-out
          ${isSelected 
            ? 'border-indigo-400 bg-indigo-50/50 shadow-md ring-1 ring-indigo-400' 
            : 'border-slate-200 bg-white hover:border-indigo-200 hover:shadow-lg hover:-translate-y-1'
          }
        `}
      >
        {/* Selection Overlay for Grid */}
        {job.status === JobStatus.COMPLETED && onToggleSelect && (
          <div className="absolute top-4 right-4 z-10">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => onToggleSelect(job.id)}
              className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shadow-sm transition-transform active:scale-95"
            />
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${
              job.status === JobStatus.COMPLETED ? 'bg-emerald-50' : 
              job.status === JobStatus.FAILED ? 'bg-red-50' : 'bg-slate-50'
            }`}>
              <StatusIcon />
            </div>
            {job.status === JobStatus.QUEUED && estimatedWaitTime && (
               <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                 Wait: ~{estimatedWaitTime}s
               </span>
            )}
          </div>

          <div className="space-y-1">
            <h4 className="font-semibold text-slate-900 line-clamp-2 leading-tight min-h-[2.5rem]" title={job.result?.title || job.url}>
              {job.result?.title || job.url}
            </h4>
            <div className="text-xs text-slate-400 truncate">{new Date(job.createdAt).toLocaleDateString()}</div>
          </div>

          {/* Progress / Status Area */}
          <div className="min-h-[1.5rem]">
            {job.status === JobStatus.PROCESSING && (
              <div className="space-y-2">
                 <div className="flex justify-between items-center text-[10px] uppercase font-bold text-indigo-600 tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                      </span>
                      Processing
                    </span>
                    <span>{job.progress}%</span>
                 </div>
                 <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
                    <div 
                       className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-300 relative overflow-hidden shadow-[0_0_10px_rgba(99,102,241,0.3)]" 
                       style={{ width: `${job.progress}%` }} 
                    >
                       <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent w-full -translate-x-full animate-shimmer"></div>
                    </div>
                 </div>
              </div>
            )}
            {job.status === JobStatus.FAILED && (
               <p className="text-xs text-red-500 bg-red-50 p-1.5 rounded border border-red-100 line-clamp-2">
                 {job.error}
               </p>
            )}
            {job.status === JobStatus.COMPLETED && job.result && (
              <div className="flex flex-wrap gap-2">
                 <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                    {job.result.content.length.toLocaleString()} chars
                 </span>
                 {!job.result.isExact && (
                    <span className="text-[10px] text-yellow-700 bg-yellow-50 px-2 py-0.5 rounded border border-yellow-200">Summary</span>
                 )}
              </div>
            )}
          </div>
        </div>

        {/* Actions Footer */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
           {job.status === JobStatus.COMPLETED ? (
             <>
                <button 
                  onClick={() => onView(job)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" /> View
                </button>
                <div className="w-px h-4 bg-slate-200"></div>
                <button 
                  onClick={handleDownload}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> PDF
                </button>
             </>
           ) : (
             <div className="flex w-full justify-end">
                <button 
                  onClick={() => onDelete(job.id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
             </div>
           )}
           {job.status === JobStatus.FAILED && (
              <button 
                onClick={() => onRetry(job.id)}
                className="absolute bottom-4 left-4 p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
           )}
        </div>
      </div>
    );
  }

  // --- LIST VIEW (Default) ---
  return (
    <div className={`
      group bg-white border rounded-xl p-4 transition-all duration-200
      ${isSelected 
        ? 'border-indigo-400 bg-indigo-50/40 ring-1 ring-indigo-400/50' 
        : 'border-slate-200 hover:shadow-md hover:border-indigo-200'
      }
    `}>
      <div className="flex items-center gap-4">
        
        {/* Selection Checkbox */}
        <div className="flex items-center justify-center w-6">
          {job.status === JobStatus.COMPLETED && onToggleSelect ? (
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => onToggleSelect(job.id)}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer transition-transform active:scale-90"
            />
          ) : (
            <div className="w-4 h-4" /> // Spacer
          )}
        </div>

        {/* Icon Status */}
        <div className="flex-shrink-0">
          <StatusIcon />
        </div>

        {/* Content Info */}
        <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          
          {/* Title Section */}
          <div className="md:col-span-5 pr-4">
            <h4 className="font-medium text-slate-900 truncate" title={job.result?.title || job.url}>
              {job.result?.title || job.url}
            </h4>
            <div className="flex items-center gap-2 mt-0.5">
               <span className="text-xs text-slate-400">{new Date(job.createdAt).toLocaleTimeString()}</span>
               {job.status === JobStatus.FAILED && <span className="text-xs text-red-500 truncate max-w-[200px]">{job.error}</span>}
            </div>
          </div>

          {/* Status Details / Progress */}
          <div className="md:col-span-4">
            {job.status === JobStatus.QUEUED && (
              <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 w-fit px-2 py-1 rounded-full">
                <span>Waiting...</span>
                {estimatedWaitTime !== undefined && (
                  <span className="font-medium text-slate-700">~{estimatedWaitTime}s</span>
                )}
              </div>
            )}
            
            {job.status === JobStatus.PROCESSING && (
              <div className="w-full max-w-[180px] space-y-1.5">
                <div className="flex justify-between items-center text-[10px] text-indigo-600 font-bold uppercase tracking-wide">
                  <span className="flex items-center gap-1.5">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-500"></span>
                      </span>
                      Processing
                  </span>
                  <span>{job.progress}%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-300 ease-out relative overflow-hidden"
                    style={{ width: `${job.progress}%` }}
                  >
                     <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent w-full -translate-x-full animate-shimmer"></div>
                  </div>
                </div>
              </div>
            )}

            {job.status === JobStatus.COMPLETED && job.result && (
              <div className="flex items-center gap-2">
                {duration && (
                  <div className="flex items-center gap-1 text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                     <Timer className="w-3 h-3" />
                     {duration}
                  </div>
                )}
                <span className="text-xs text-slate-500 px-2 py-1 bg-slate-50 rounded-md border border-slate-100">
                  {job.result.content.length.toLocaleString()} chars
                </span>
                {!job.result.isExact && (
                  <span className="text-[10px] font-medium text-yellow-700 bg-yellow-50 px-2 py-1 rounded border border-yellow-200">
                    Summary
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="md:col-span-3 flex justify-end items-center gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            {job.status === JobStatus.FAILED ? (
              <button 
                onClick={() => onRetry(job.id)}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 rounded-lg transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            ) : job.status === JobStatus.COMPLETED ? (
              <>
                <button 
                  onClick={() => onView(job)}
                  className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
                  title="View Text"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button 
                  onClick={handleDownload}
                  className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Download PDF"
                >
                  <Download className="w-4 h-4" />
                </button>
              </>
            ) : null}
            
            <button 
              onClick={() => onDelete(job.id)}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Remove"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};