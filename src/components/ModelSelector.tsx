'use client';

import React, { useState, useRef, useEffect } from 'react';
import { AI_MODELS } from '@/lib/constants';
import { ChevronDown, Check, Key, Cpu } from 'lucide-react';

interface ModelSelectorProps {
  selectedModel: string;
  onSelect: (model: string) => void;
  apiKeys: Record<string, string>;
}

const providerColors: Record<string, string> = {
  openai: 'text-emerald-400',
  anthropic: 'text-amber-400',
  google: 'text-sky-400',
  groq: 'text-orange-300',
};

const providerLabels: Record<string, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Google AI',
  groq: 'Groq',
};

export function ModelSelector({ selectedModel, onSelect, apiKeys }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const selected = AI_MODELS.find((m) => m.id === selectedModel);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const grouped = AI_MODELS.reduce(
    (acc, model) => {
      if (!acc[model.provider]) acc[model.provider] = [];
      acc[model.provider].push(model);
      return acc;
    },
    {} as Record<string, typeof AI_MODELS>
  );

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="premium-control flex items-center gap-2 rounded-xl border border-white/[0.09] bg-gradient-to-b from-white/[0.055] to-white/[0.025] px-3.5 py-2.5 text-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] hover:border-white/[0.15] hover:from-white/[0.08] hover:to-white/[0.035]"
      >
        <Cpu size={14} className="text-emerald-400" />
        <span className={`font-mono font-semibold ${providerColors[selected?.provider || 'openai']}`}>
          {providerLabels[selected?.provider || 'openai']}
        </span>
        <span className="text-slate-200 font-medium">{selected?.name || selectedModel}</span>
        <ChevronDown size={14} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div role="menu" className="premium-enter absolute left-0 top-full z-50 mt-2 max-h-[min(70vh,520px)] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#191B1E] p-1 shadow-[0_28px_80px_-30px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.06)]">
          {Object.entries(grouped).map(([provider, models]) => (
            <div key={provider} className="border-b border-white/[0.06] px-1 pb-1 last:border-0">
              <div className="flex items-center justify-between px-3 pb-2 pt-3">
                <span className={`text-[11px] font-mono font-semibold uppercase tracking-wider ${providerColors[provider]}`}>
                  {providerLabels[provider]}
                </span>
                {!apiKeys[provider] && (
                  <span className="text-[10px] text-amber-400 flex items-center gap-1 font-mono">
                    <Key size={10} /> No key set
                  </span>
                )}
              </div>
              {models.map((model) => (
                <button
                  key={model.id}
                  onClick={() => {
                    onSelect(model.id);
                    setOpen(false);
                  }}
                  className={`premium-control flex w-full items-center justify-between rounded-xl px-3 py-3 text-left ${
                               model.id === selectedModel ? 'bg-emerald-950/40 text-emerald-300' : 'text-slate-300'
                             } ${!apiKeys[model.provider] ? 'opacity-50' : ''}`}
                >
                  <div>
                    <p className="text-xs font-medium">{model.name}</p>
                    <p className="text-[10px] text-slate-500">{model.description}</p>
                  </div>
                  {model.id === selectedModel && <Check size={14} className="text-emerald-400" />}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}