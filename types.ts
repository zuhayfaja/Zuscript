export interface TranscriptData {
  title: string;
  content: string;
  url: string;
  fetchedAt: Date;
  isExact: boolean;
}

export enum JobStatus {
  QUEUED = 'QUEUED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface Job {
  id: string;
  url: string;
  status: JobStatus;
  progress: number; // 0 to 100
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  result?: TranscriptData;
  error?: string;
  estimatedSecondsRemaining?: number;
}