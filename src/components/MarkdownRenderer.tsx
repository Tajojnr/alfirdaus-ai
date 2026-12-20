// src/components/MarkdownRenderer.tsx
'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy } from 'lucide-react';

export function MarkdownRenderer({ content }: { content: string }) {
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        pre({ children }) {
          return <>{children}</>;
        },
        code({ className, children, ...props }) {
          const isInline = !className;
          if (isInline) {
            return (
              <code
                className="rounded-md border border-white/[0.07] bg-white/[0.06] px-1.5 py-0.5 font-mono text-[0.9em] text-emerald-200"
                {...props}
              >
                {children}
              </code>
            );
          }
          const code = String(children).replace(/\n$/, '');
          const language = className?.replace('language-', '') || 'Code';
          return (
            <div className="relative my-4 overflow-hidden rounded-xl border border-white/[0.08] bg-[#0D0F11]">
              <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {language}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(code);
                    setCopiedCode(code);
                    window.setTimeout(() => setCopiedCode(null), 1500);
                  }}
                  className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"
                >
                  {copiedCode === code ? <Check size={12} /> : <Copy size={12} />}
                  {copiedCode === code ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="overflow-x-auto p-4">
                <code className={`${className || ''} font-mono`} {...props}>
                  {children}
                </code>
              </pre>
            </div>
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
}