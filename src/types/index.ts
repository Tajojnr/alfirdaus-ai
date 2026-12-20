// src/types/index.ts

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  model?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  model: string;
  systemPrompt: string;
  projectType?: ProjectType;
  pinned?: boolean;
}

export type ProjectType =
  | 'translation'
  | 'quran_tafsir'
  | 'book'
  | 'thesis'
  | 'research'
  | 'article'
  | 'general';

export type AIProvider = 'openai' | 'anthropic' | 'google' | 'groq';

export interface AIModel {
  id: string;
  name: string;
  provider: AIProvider;
  description: string;
}

export interface Settings {
  apiKeys: {
    openai: string;
    anthropic: string;
    google: string;
    groq: string;
  };
  defaultModel: string;
  defaultProvider: AIProvider;
  theme: 'light' | 'dark';
  fontSize: number;
  defaultSystemPrompt: string;
  language: 'ar' | 'en' | 'both';
  autoExport: boolean;
}

export interface ExportOptions {
  format: 'pdf' | 'docx';
  includeSystemPrompt: boolean;
  includeTimestamps: boolean;
  title: string;
  author: string;
  direction: 'rtl' | 'ltr' | 'auto';
  fontSize: number;
  onlyAssistant: boolean;
}