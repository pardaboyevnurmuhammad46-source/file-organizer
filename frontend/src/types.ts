export type FileStatus = 'pending' | 'processing' | 'done' | 'error';

export interface UploadedFile {
  id: number;
  file: string;
  original_name: string;
  status: FileStatus;
  raw: string[];
  columns: string[];
  rows: Record<string, any>[];
  error_message?: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
