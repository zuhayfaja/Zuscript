import React, { useState } from 'react';
import { UrlInput } from './UrlInput';
import { JobRow } from './JobRow';
import { Job, JobStatus } from '../types';
import { Layers, CheckCircle2, Clock, FileDown, X, Zap, LayoutGrid, List, CheckSquare } from 'lucide-react';
import { generateCombinedMarkdown } from '../utils/markdownGenerator';

interface DashboardProps {
  jobs: Job[];
  averageProcessingTime: number;
  onAddUrls: (urls: string[]) => void;
  onViewJob: (job: Job) => void;
  onRetryJob: (id: string) => void;
  onDeleteJob: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  jobs, 
  averageProcessingTime,
  onAddUrls, 
  onViewJob, 
  onRetryJob,
  onDeleteJob 
}) => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const completedJobs = jobs.filter(j => j.status === JobStatus.COMPLETED);
  const completedCount = completedJobs.length;
  const processingCount = jobs.filter(j => j.status === JobStatus.PROCESSING || j.status === JobStatus.QUEUED).length;

  const handleToggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === completedJobs.length && completedJobs.length > 0) {
      // Deselect All
      setSelectedIds(new Set());
    } else {
      // Select All Completed
      const allIds = completedJobs.map(j => j.id);
      setSelectedIds(new Set(allIds));
    }
  };

  const handleCombineMarkdown = () => {
    const selectedJobs = jobs.filter(j => selectedIds.has(j.id) && j.status === JobStatus.COMPLETED);
    if (selectedJobs.length > 0) {
      generateCombinedMarkdown(selectedJobs);
      setSelectedIds(new Set()); 
    }
  };

  let queuedIndex = 0;
  const getEstimatedWait = (job: Job) => {
    if (job.status === JobStatus.QUEUED) {
      queuedIndex++;
      return Math.round(queuedIndex * averageProcessingTime); 
    }
    return undefined;
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Top Section: Input and Stats */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
            <p className="text-slate-500 text-lg">Add YouTube links to the queue to generate transcripts.</p>
          </div>
          <UrlInput onAddUrls={onAddUrls} />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
          <div className="group bg-white/50 backdrop-blur-sm border border-indigo-100 p-5 rounded-2xl flex flex-col justify-center relative overflow-hidden transition-all hover:bg-white hover:shadow-md hover:border-indigo-200">
            <div className="flex items-center gap-2 text-indigo-900 font-semibold mb-1 relative z-10">
              <div className="p-1.5 bg-indigo-100 rounded-lg group-hover:bg-indigo-200 transition-colors">
                 <Clock className="w-4 h-4 text-indigo-600" />
              </div>
              <span>In Queue</span>
            </div>
            <div className="text-4xl font-bold text-indigo-700 relative z-10 mt-2">{processingCount}</div>
            <div className="text-xs text-indigo-600/80 mt-1 relative z-10">Files processing</div>
            
            <div className="absolute top-3 right-3 flex flex-col items-end opacity-60">
               <div className="flex items-center gap-1 text-[10px] bg-indigo-50 px-2 py-1 rounded-full text-indigo-500 font-mono">
                 <Zap className="w-3 h-3" />
                 <span>~{averageProcessingTime}s/job</span>
               </div>
            </div>
          </div>

          <div className="group bg-white/50 backdrop-blur-sm border border-emerald-100 p-5 rounded-2xl flex flex-col justify-center transition-all hover:bg-white hover:shadow-md hover:border-emerald-200">
            <div className="flex items-center gap-2 text-emerald-900 font-semibold mb-1">
              <div className="p-1.5 bg-emerald-100 rounded-lg group-hover:bg-emerald-200 transition-colors">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <span>Completed</span>
            </div>
            <div className="text-4xl font-bold text-emerald-700 mt-2">{completedCount}</div>
            <div className="text-xs text-emerald-600/80 mt-1">Ready to download</div>
          </div>
        </div>
      </div>

      {/* File Manager Section */}
      <div className="space-y-6">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2 self-start sm:self-center">
            <Layers className="w-5 h-5 text-indigo-600" />
            <span>Files & Queue</span>
            <span className="ml-2 px-2.5 py-0.5 rounded-full bg-slate-100 text-xs font-medium text-slate-500">
              {jobs.length}
            </span>
          </h2>
          
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
             {/* Bulk Actions */}
             <div className="flex items-center gap-2 mr-2">
                {completedCount > 0 && (
                   <button
                     onClick={handleSelectAll}
                     className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border ${
                       selectedIds.size === completedCount && completedCount > 0
                         ? 'bg-indigo-50 text-indigo-600 border-indigo-200'
                         : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                     }`}
                   >
                     <CheckSquare className="w-3.5 h-3.5" />
                     {selectedIds.size === completedCount && completedCount > 0 ? 'Deselect All' : 'Select All'}
                   </button>
                )}
                
                {selectedIds.size > 0 && (
                  <button 
                    onClick={handleCombineMarkdown}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 hover:shadow-md hover:-translate-y-0.5 rounded-lg transition-all animate-in zoom-in-95"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    Combine ({selectedIds.size})
                  </button>
                )}
             </div>

             {/* View Toggle */}
             <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-md transition-all ${
                    viewMode === 'list' 
                      ? 'bg-white text-indigo-600 shadow-sm' 
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                  title="List View"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-md transition-all ${
                    viewMode === 'grid' 
                      ? 'bg-white text-indigo-600 shadow-sm' 
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
             </div>
          </div>
        </div>

        {/* Content Area */}
        {jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 group hover:border-indigo-200 transition-colors">
            <div className="bg-white p-4 rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform duration-300">
               <Layers className="w-8 h-8 text-slate-300 group-hover:text-indigo-300" />
            </div>
            <p className="text-slate-500 font-medium">Your queue is empty</p>
            <p className="text-slate-400 text-sm mt-1">Add a YouTube link above to start processing</p>
          </div>
        ) : (
          <div className={`
             ${viewMode === 'grid' 
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' 
                : 'flex flex-col gap-3'
             }
          `}>
            {jobs.map(job => (
              <JobRow 
                key={job.id} 
                job={job}
                viewMode={viewMode}
                estimatedWaitTime={getEstimatedWait(job)}
                isSelected={selectedIds.has(job.id)}
                onToggleSelect={handleToggleSelect}
                onView={onViewJob}
                onRetry={onRetryJob}
                onDelete={onDeleteJob}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};