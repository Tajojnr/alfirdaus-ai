'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp, Square } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string) => void;
  isStreaming: boolean;
  onStop: () => void;
  disabled: boolean;
}

export function ChatInput({ onSend, isStreaming, onStop, disabled }: ChatInputProps) {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height =
        Math.min(textareaRef.current.scrollHeight, 220) + 'px';
    }
  }, [input]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    onSend(trimmed);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 border-t border-obsidian-800/60 bg-obsidian-950/90 backdrop-blur-xl flex-shrink-0">
      <div className="max-w-4xl mx-auto">
        <div className="relative glass-panel rounded-2xl p-2 transition-all focus-within:border-gold-500/40">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="ادخل المادة المراد ترجمتها، تحريرها، أو صياغتها..."
            rows={1}
            disabled={disabled}
            className="w-full bg-transparent border-0 resize-none px-3 py-2 text-slate-100 placeholder-slate-500 focus:ring-0 focus:outline-none font-arabic text-base leading-relaxed min-h-[48px]"
            dir="auto"
          />

          <div className="flex items-center justify-between pt-2 px-2 border-t border-obsidian-800/40 text-xs font-mono text-slate-500">
            <span>Press Enter to Submit</span>

            {isStreaming ? (
              <button
                onClick={onStop}
                className="btn-secondary flex items-center gap-1.5 text-xs py-1.5 px-3"
              >
                <Square size={12} className="fill-current text-amber-400" />
                <span>Halt</span>
              </button>
            ) : (
              <button
                onClick={handleSend}
                disabled={!input.trim() || disabled}
                className="btn-primary flex items-center justify-center p-2 rounded-lg"
                title="Send"
              >
                <ArrowUp size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}