// src/lib/storage.ts

import { Conversation, Settings } from '@/types';
import { DEFAULT_SETTINGS } from './constants';

const SETTINGS_KEY = 'arabic-expert-settings';
const CONVERSATIONS_KEY = 'arabic-expert-conversations';

export const storage = {
  getSettings(): Settings {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (!stored) return DEFAULT_SETTINGS;
      const parsed: unknown = JSON.parse(stored);
      if (typeof parsed !== 'object' || parsed === null) {
        return DEFAULT_SETTINGS;
      }

      const saved = parsed as Partial<Settings>;
      return {
        ...DEFAULT_SETTINGS,
        ...saved,
        apiKeys: {
          ...DEFAULT_SETTINGS.apiKeys,
          ...(saved.apiKeys || {}),
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: Settings): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  getConversations(): Conversation[] {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(CONVERSATIONS_KEY);
      if (!stored) return [];
      return JSON.parse(stored);
    } catch {
      return [];
    }
  },

  saveConversations(conversations: Conversation[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations));
  },

  deleteConversation(id: string): void {
    const conversations = this.getConversations();
    this.saveConversations(conversations.filter((c) => c.id !== id));
  },
};