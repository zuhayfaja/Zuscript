import { useState, useEffect, useCallback } from 'react';
import { Job, JobStatus } from '../types';
import { findTranscript } from '../services/gemini';

const CONCURRENT_LIMIT = 2;
const DEFAULT_DURATION = 8;
const STATS_KEY = 'tubescript_avg_processing_time';
const JOBS_STORAGE_KEY = 'tubescript_jobs_data_v1';

export const useJobQueue = () => {
  // Initialize jobs from localStorage
  const [jobs, setJobs] = useState<Job[]>(() => {
    try {
      const saved = localStorage.getItem(JOBS_STORAGE_KEY);
      if (!saved) return [];
      
      const parsed = JSON.parse(saved);
      // Hydrate dates and reset any stuck 'PROCESSING' jobs back to 'QUEUED'
      return parsed.map((job: any) => ({
        ...job,
        createdAt: new Date(job.createdAt),
        startedAt: job.startedAt ? new Date(job.startedAt) : undefined,
        completedAt: job.completedAt ? new Date(job.completedAt) : undefined,
        status: job.status === JobStatus.PROCESSING ? JobStatus.QUEUED : job.status,
        progress: job.status === JobStatus.PROCESSING ? 0 : job.progress,
        result: job.result ? {
          ...job.result,
          fetchedAt: new Date(job.result.fetchedAt)
        } : undefined
      }));
    } catch (error) {
      console.warn('Failed to load jobs from storage:', error);
      return [];
    }
  });
  
  // Adaptive Learning: Initialize average duration from history or default
  const [averageDuration, setAverageDuration] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STATS_KEY);
      return saved ? parseFloat(saved) : DEFAULT_DURATION;
    } catch {
      return DEFAULT_DURATION;
    }
  });

  // Save jobs to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(jobs));
    } catch (error) {
      console.error('Failed to save jobs to storage:', error);
    }
  }, [jobs]);

  // Algorithm: Exponential Moving Average (EMA)
  const updateLearningModel = useCallback((actualDuration: number) => {
    setAverageDuration(prev => {
      const validDuration = Math.max(2, Math.min(actualDuration, 60));
      const alpha = 0.3;
      const newAverage = (validDuration * alpha) + (prev * (1 - alpha));
      const rounded = Math.round(newAverage * 10) / 10;
      localStorage.setItem(STATS_KEY, rounded.toString());
      return rounded;
    });
  }, []);

  const addJobs = useCallback((urls: string[]) => {
    setJobs(prev => {
      const newJobs: Job[] = urls.map(url => ({
        id: Math.random().toString(36).substr(2, 9),
        url,
        status: JobStatus.QUEUED,
        progress: 0,
        createdAt: new Date(),
        estimatedSecondsRemaining: averageDuration
      }));
      return [...prev, ...newJobs];
    });
  }, [averageDuration]);

  const retryJob = useCallback((id: string) => {
    setJobs(prev => prev.map(job => 
      job.id === id 
        ? { 
            ...job, 
            status: JobStatus.QUEUED, 
            error: undefined, 
            progress: 0, 
            createdAt: new Date(),
            estimatedSecondsRemaining: averageDuration 
          } 
        : job
    ));
  }, [averageDuration]);

  const removeJob = useCallback((id: string) => {
    setJobs(prev => prev.filter(job => job.id !== id));
  }, []);

  const updateJob = useCallback((id: string, updates: Partial<Job>) => {
    setJobs(prev => prev.map(job => job.id === id ? { ...job, ...updates } : job));
  }, []);

  // Queue Processor
  useEffect(() => {
    const processingCount = jobs.filter(j => j.status === JobStatus.PROCESSING).length;
    const queuedJobs = jobs.filter(j => j.status === JobStatus.QUEUED);

    if (processingCount < CONCURRENT_LIMIT && queuedJobs.length > 0) {
      const nextJob = queuedJobs[0];
      processJob(nextJob);
    }
  }, [jobs, averageDuration]);

  const processJob = async (job: Job) => {
    const startTime = new Date();
    updateJob(job.id, { 
      status: JobStatus.PROCESSING,
      startedAt: startTime
    });

    let progress = 0;
    const targetDuration = averageDuration; 
    
    const interval = setInterval(() => {
      const step = 100 / (targetDuration * 10);
      progress += step;
      if (progress > 90) progress = 90;
      
      const percentRemaining = (100 - progress) / 100;
      const remainingSeconds = Math.ceil(targetDuration * percentRemaining);
      
      updateJob(job.id, { 
        progress: Math.round(progress),
        estimatedSecondsRemaining: remainingSeconds
      });
    }, 100);

    try {
      const result = await findTranscript(job.url);
      
      clearInterval(interval);
      
      const endTime = new Date();
      const actualDuration = (endTime.getTime() - startTime.getTime()) / 1000;
      updateLearningModel(actualDuration);

      updateJob(job.id, {
        status: JobStatus.COMPLETED,
        progress: 100,
        completedAt: endTime,
        result: {
          ...result,
          url: job.url,
          fetchedAt: endTime,
          isExact: result.isExact
        },
        estimatedSecondsRemaining: 0
      });

    } catch (error: any) {
      clearInterval(interval);
      updateJob(job.id, {
        status: JobStatus.FAILED,
        progress: 0,
        error: error.message || "Failed to process",
        estimatedSecondsRemaining: 0
      });
    }
  };

  return { jobs, addJobs, retryJob, removeJob, averageDuration };
};