import React, { useState } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { TranscriptEditor } from './components/TranscriptEditor';
import { generatePdf } from './utils/pdfGenerator';
import { Job } from './types';
import { useJobQueue } from './hooks/useJobQueue';

const App: React.FC = () => {
  const { jobs, addJobs, retryJob, removeJob, averageDuration } = useJobQueue();
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const handleDownload = (title: string, content: string) => {
    if (!selectedJob?.result) return;
    generatePdf(title, content, selectedJob.result.url, selectedJob.result.isExact);
  };

  const handleCloseEditor = () => {
    setSelectedJob(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8">
        <Dashboard 
          jobs={jobs}
          averageProcessingTime={averageDuration}
          onAddUrls={addJobs}
          onViewJob={setSelectedJob}
          onRetryJob={retryJob}
          onDeleteJob={removeJob}
        />
      </main>
      
      {selectedJob && selectedJob.result && (
        <TranscriptEditor 
          data={selectedJob.result}
          onDownload={handleDownload}
          onClose={handleCloseEditor}
        />
      )}

      <footer className="py-6 text-center text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} TubeScript PDF. Powered by Google Gemini.</p>
      </footer>
    </div>
  );
};

export default App;