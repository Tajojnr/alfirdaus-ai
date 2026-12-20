'use client';

import React from 'react';
import Image from 'next/image';
import { Message } from '@/types';
import { MarkdownRenderer } from './MarkdownRenderer';
import { Copy, Check, User, RotateCcw, Pencil, ThumbsUp, ThumbsDown } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
  fontSize: number;
  onRegenerate?: () => void;
  onEdit?: (content: string) => void;
}

export function ChatMessage({ message, fontSize, onRegenerate, onEdit }: ChatMessageProps) {
  const [copied, setCopied] = React.useState(false);
  const [feedback, setFeedback] = React.useState<'up' | 'down' | null>(null);
  const isUser = message.role === 'user';
  const isArabic = /[\u0600-\u06FF]/.test(message.content);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (message.role === 'system') return null;

  return (
    <div className={`premium-enter mb-8 flex w-full items-start ${isUser ? 'justify-end' : 'justify-start'}`}>
      
      {!isUser && (
        <Image
          src="/alfirdaus-logo.png"
          alt=""
          width={36}
          height={36}
          className="mr-3 mt-1 h-9 w-9 shrink-0 object-contain"
        />
      )}

      <div
        className={`group relative min-w-0 max-w-[88%] rounded-2xl px-4 py-3.5 sm:max-w-[82%] ${
          isUser
            ? 'rounded-[1.25rem] rounded-tr-md border border-white/[0.09] bg-gradient-to-br from-[#282a2e] to-[#1c1e21] text-slate-100 shadow-[0_12px_30px_-22px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.055)]'
            : 'text-slate-100'
        }`}
      >
        <div
          className={`prose prose-invert max-w-none leading-7 sm:leading-8 ${isArabic ? 'arabic-text' : ''}`}
          style={{ fontSize: `${fontSize}px` }}
          dir={isArabic ? 'rtl' : 'ltr'}
        >
          {message.content ? (
            <MarkdownRenderer content={message.content} />
          ) : (
            <span className="text-slate-500 italic">جاري التفكير...</span>
          )}
        </div>

        {!isUser && message.content && (
          <div className="mt-3 flex items-center gap-1 border-t border-white/[0.07] pt-2 text-xs">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-slate-500 transition-colors hover:bg-white/[0.05] hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            {onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                title="Regenerate response"
                className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-slate-500 transition-colors hover:bg-white/[0.05] hover:text-slate-200"
              >
                <RotateCcw size={12} />
                <span>Regenerate</span>
              </button>
            )}
            <div className="ml-auto flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => setFeedback(feedback === 'up' ? null : 'up')}
                aria-label="Good response"
                aria-pressed={feedback === 'up'}
                className={`rounded-lg p-1.5 ${feedback === 'up' ? 'bg-emerald-400/10 text-emerald-300' : 'text-slate-500 hover:bg-white/[0.05] hover:text-slate-200'}`}
              >
                <ThumbsUp size={12} />
              </button>
              <button
                type="button"
                onClick={() => setFeedback(feedback === 'down' ? null : 'down')}
                aria-label="Poor response"
                aria-pressed={feedback === 'down'}
                className={`rounded-lg p-1.5 ${feedback === 'down' ? 'bg-amber-400/10 text-amber-300' : 'text-slate-500 hover:bg-white/[0.05] hover:text-slate-200'}`}
              >
                <ThumbsDown size={12} />
              </button>
            </div>
          </div>
        )}

        {isUser && onEdit && (
          <button
            type="button"
            onClick={() => {
              const content = window.prompt('Edit message', message.content);
              if (content?.trim() && content.trim() !== message.content) onEdit(content.trim());
            }}
            title="Edit message"
            className="mt-2 flex items-center gap-1 rounded-lg px-1.5 py-1 text-[11px] text-slate-400 opacity-0 transition-opacity hover:text-white group-hover:opacity-100"
          >
            <Pencil size={11} />
            Edit
          </button>
        )}
      </div>

      {isUser && (
        <div className="ml-3 mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-gradient-to-br from-[#25272a] to-[#151719] text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          <User size={15} strokeWidth={1.7} />
        </div>
      )}
    </div>
  );
}