
'use client';

import { useState, useCallback, useRef } from 'react';
import { generateAIResponse } from '@/lib/ai-providers';
import { AI_MODELS } from '@/lib/constants';

interface UseChatOptions {
  onChunk: (text: string) => void;
  onDone: () => void;
  onError: (error: string) => void;
}

export function useChat(options: UseChatOptions) {
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef(false);
  const runningRef = useRef(false);
  const controllerRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (
      messages: Array<{
        role: string;
        content: string;
      }>,
      model: string,
      apiKeys: Record<string, string>
    ) => {
      if (runningRef.current) return;

      const modelInfo = AI_MODELS.find((item) => item.id === model);

      if (!modelInfo) {
        options.onError('Model not found');
        return;
      }

      // Support either "google" or "gemini" in existing settings.
      const keys = {
        openai: apiKeys.openai,
        anthropic: apiKeys.anthropic,
        gemini: apiKeys.gemini ?? apiKeys.google,
        groq: apiKeys.groq,
      };

      const normalizedProvider =
        modelInfo.provider === 'google'
          ? 'gemini'
          : modelInfo.provider;

      const apiKey = keys[normalizedProvider as keyof typeof keys];

      if (!apiKey) {
        options.onError(
          `Please add your ${normalizedProvider} API key in Settings.`
        );
        return;
      }

      runningRef.current = true;
      abortRef.current = false;
      controllerRef.current = new AbortController();
      setIsStreaming(true);

      let finished = false;

      const finish = () => {
        if (finished) return;
        finished = true;
        runningRef.current = false;
        setIsStreaming(false);
      };

      try {
        await generateAIResponse({
          messages: messages.map((message) => ({
            role: message.role as 'user' | 'assistant' | 'system',
            content: message.content,
          })),
          model,
          apiKeys: keys,
          signal: controllerRef.current.signal,
          onChunk: (chunk) => {
            if (!abortRef.current) {
              options.onChunk(chunk);
            }
          },
        });

        if (!abortRef.current) {
          options.onDone();
        }
      } catch (error) {
        if (!abortRef.current) {
          options.onError(
            error instanceof Error
              ? error.message
              : 'An unexpected error occurred.'
          );
        }
      } finally {
        controllerRef.current = null;
        finish();
      }
    },
    [options]
  );

  const stopStreaming = useCallback(() => {
    abortRef.current = true;
    controllerRef.current?.abort();
    setIsStreaming(false);
  }, []);

  return {
    sendMessage,
    isStreaming,
    stopStreaming,
  };
}
