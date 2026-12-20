'use client';

import React, { useEffect, useState } from 'react';
import { ProjectType } from '@/types';
import { PROJECT_PROMPTS } from '@/lib/constants';
import { X, RotateCcw, Save, SlidersHorizontal } from 'lucide-react';

interface SystemPromptEditorProps {
  prompt: string;
  projectType: ProjectType;
  onSave: (prompt: string) => void;
  onClose: () => void;
}

const presets: { type: ProjectType; label: string }[] = [
  { type: 'general', label: 'عام' },
  { type: 'quran_tafsir', label: 'تفسير القرآن' },
  { type: 'translation', label: 'الترجمة' },
  { type: 'thesis', label: 'الرسائل العلمية' },
];

export function SystemPromptEditor({ prompt, projectType, onSave, onClose }: SystemPromptEditorProps) {
  const [value, setValue] = useState(prompt);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 font-sans backdrop-blur-md"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="System instructions"
        className="emerald-card premium-enter flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[1.4rem]"
      >
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-obsidian-700/60 bg-obsidian-950/60">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-100">System Instructions (Prompt Rules)</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-obsidian-800 rounded-lg text-slate-400 hover:text-slate-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-7">
          <div>
            <label className="block text-xs font-mono text-slate-400 uppercase mb-2">Preset Instructions:</label>
            <div className="flex flex-wrap gap-2.5">
              {presets.map(({ type, label }) => (
                <button
                  key={type}
                  onClick={() => setValue(PROJECT_PROMPTS[type] || PROJECT_PROMPTS.general)}
                  className={`premium-control rounded-xl border px-3.5 py-2 text-xs font-arabic ${
                    projectType === type
                      ? 'bg-emerald-950 border-emerald-500/50 text-emerald-300'
                      : 'bg-obsidian-950 border-obsidian-700/60 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="h-64 w-full resize-none rounded-xl border border-white/[0.09] bg-[#101113] p-4 font-arabic text-sm leading-8 text-slate-100 outline-none transition-[border-color,box-shadow] focus:border-emerald-300/40 focus:shadow-[0_0_0_3px_rgba(108,200,167,0.08)]"
            dir="auto"
          />
        </div>

        {/* Footer */}
        <div className="flex gap-3 border-t border-white/[0.07] bg-black/10 p-4 sm:p-5">
          <button
            onClick={() => setValue(PROJECT_PROMPTS[projectType] || PROJECT_PROMPTS.general)}
            className="px-4 py-2 rounded-xl bg-obsidian-850 hover:bg-obsidian-800 border border-obsidian-700 text-xs text-slate-300 flex items-center gap-1.5 transition-all"
          >
            <RotateCcw size={13} /> Reset
          </button>
          <div className="flex-1" />
          <button onClick={onClose} className="px-4 py-2 rounded-xl bg-obsidian-850 hover:bg-obsidian-800 text-xs text-slate-300 transition-all">
            Cancel
          </button>
          <button onClick={() => onSave(value)} className="btn-emerald flex items-center gap-1.5 py-2 px-5 text-xs">
            <Save size={13} /> Save Rules
          </button>
        </div>
      </div>
    </div>
  );
}