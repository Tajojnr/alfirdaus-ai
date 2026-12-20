// src/hooks/useConversations.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Conversation, Message, ProjectType } from '@/types';
import { storage } from '@/lib/storage';
import { DEFAULT_SYSTEM_PROMPT, PROJECT_PROMPTS } from '@/lib/constants';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const saved = storage.getConversations();
    setConversations(saved);
    if (saved.length > 0) {
      setActiveId(saved[0].id);
    }
  }, []);

  const activeConversation =
    conversations.find((c) => c.id === activeId) || null;

  const createConversation = useCallback(
    (model: string, projectType: ProjectType = 'general') => {
      const systemPrompt =
        PROJECT_PROMPTS[projectType] || DEFAULT_SYSTEM_PROMPT;
      const conv: Conversation = {
        id: generateId(),
        title: 'محادثة جديدة',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        model,
        systemPrompt,
        projectType,
      };
      setConversations((prev) => {
        const updated = [conv, ...prev];
        storage.saveConversations(updated);
        return updated;
      });
      setActiveId(conv.id);
      return conv;
    },
    []
  );

  const addMessage = useCallback(
    (
      conversationId: string,
      message: Omit<Message, 'id' | 'timestamp'>
    ) => {
      const newMessage: Message = {
        ...message,
        id: generateId(),
        timestamp: Date.now(),
      };

      setConversations((prev) => {
        const updated = prev.map((c) => {
          if (c.id !== conversationId) return c;
          return {
            ...c,
            messages: [...c.messages, newMessage],
            updatedAt: Date.now(),
            title:
              c.messages.length === 0 && message.role === 'user'
                ? message.content.slice(0, 50) +
                  (message.content.length > 50 ? '...' : '')
                : c.title,
          };
        });
        storage.saveConversations(updated);
        return updated;
      });

      return newMessage;
    },
    []
  );

  const updateLastAssistantMessage = useCallback(
    (conversationId: string, content: string) => {
      setConversations((prev) => {
        const updated = prev.map((c) => {
          if (c.id !== conversationId) return c;
          const messages = [...c.messages];
          const lastIdx = messages.length - 1;
          if (lastIdx >= 0 && messages[lastIdx].role === 'assistant') {
            messages[lastIdx] = { ...messages[lastIdx], content };
          }
          return { ...c, messages, updatedAt: Date.now() };
        });
        storage.saveConversations(updated);
        return updated;
      });
    },
    []
  );

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => {
        const updated = prev.filter((c) => c.id !== id);
        storage.saveConversations(updated);
        return updated;
      });
      if (activeId === id) setActiveId(null);
    },
    [activeId]
  );

  const updateConversation = useCallback(
    (id: string, updates: Partial<Conversation>) => {
      setConversations((prev) => {
        const updated = prev.map((c) =>
          c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c
        );
        storage.saveConversations(updated);
        return updated;
      });
    },
    []
  );

  const updateMessage = useCallback(
    (conversationId: string, messageId: string, content: string) => {
      setConversations((prev) => {
        const updated = prev.map((conversation) => {
          if (conversation.id !== conversationId) return conversation;
          return {
            ...conversation,
            updatedAt: Date.now(),
            messages: conversation.messages.map((message) =>
              message.id === messageId ? { ...message, content } : message
            ),
          };
        });
        storage.saveConversations(updated);
        return updated;
      });
    },
    []
  );

  const removeMessagesFrom = useCallback(
    (conversationId: string, messageId: string) => {
      setConversations((prev) => {
        const updated = prev.map((conversation) => {
          if (conversation.id !== conversationId) return conversation;
          const index = conversation.messages.findIndex(
            (message) => message.id === messageId
          );
          if (index === -1) return conversation;
          return {
            ...conversation,
            updatedAt: Date.now(),
            messages: conversation.messages.slice(0, index),
          };
        });
        storage.saveConversations(updated);
        return updated;
      });
    },
    []
  );

  return {
    conversations,
    activeConversation,
    activeId,
    setActiveId,
    createConversation,
    addMessage,
    updateLastAssistantMessage,
    deleteConversation,
    updateConversation,
    updateMessage,
    removeMessagesFrom,
  };
}