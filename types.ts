export interface Note {
  id: string;
  lineStart: number;
  lineEnd: number; // For future block selection
  content: string;
  createdAt: number;
  type: 'manual' | 'ai';
  isEditing: boolean;
}

export interface CodeFile {
  name: string;
  language: string;
  content: string;
}

export interface AIState {
  isLoading: boolean;
  error: string | null;
}
