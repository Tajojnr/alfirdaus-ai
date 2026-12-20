'use client';

import React, { useEffect, useState } from 'react';
import { Settings } from '@/types';
import { X, Eye, EyeOff, Key, Type, ShieldCheck, BadgeCheck } from 'lucide-react';

interface SettingsModalProps {
  settings: Settings;
  onUpdate: (updates: Partial<Settings>) => void;
  onUpdateApiKey: (provider: keyof Settings['apiKeys'], key: string) => void;
  onClose: () => void;
}

export function SettingsModal({ settings, onUpdate, onUpdateApiKey, onClose }: SettingsModalProps) {
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<'api' | 'appearance'>('api');

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const providers = [
    {
      id: 'openai' as const,
      name: 'OpenAI',
      color: 'text-emerald-400',
      desc: 'GPT-4o, GPT-4o Mini, GPT-4 Turbo',
      placeholder: 'sk-proj-...',
    },
    {
      id: 'anthropic' as const,
      name: 'Anthropic',
      color: 'text-amber-400',
      desc: 'Claude Sonnet 4, Claude 3.5 Haiku',
      placeholder: 'sk-ant-...',
    },
    {
      id: 'google' as const,
      name: 'Google AI',
      color: 'text-sky-400',
      desc: 'Gemini 2.0 Flash, Gemini 1.5 Pro',
      placeholder: 'AIzaSy...',
    },
    {
      id: 'groq' as const,
      name: 'Groq',
      color: 'text-orange-300',
      desc: 'Llama models',
      placeholder: 'gsk_...',
    },
  ];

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
        aria-label="System configuration"
        className="emerald-card premium-enter flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-[1.4rem]"
      >
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-obsidian-700/60 bg-obsidian-950/60">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-300/10 bg-emerald-300/[0.07] text-emerald-200">
              <ShieldCheck size={18} strokeWidth={1.7} />
            </div>
            <h2 className="text-base font-semibold tracking-tight text-slate-100">System Configuration</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-obsidian-800 rounded-lg text-slate-400 hover:text-slate-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/[0.07] bg-black/10 px-5">
          <button
            onClick={() => setActiveTab('api')}
            className={`premium-control flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-medium tracking-wide ${
              activeTab === 'api' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Key size={14} /> API Credentials
          </button>
          <button
            onClick={() => setActiveTab('appearance')}
            className={`premium-control flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-medium tracking-wide ${
              activeTab === 'appearance' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Type size={14} /> Typography
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-7 overflow-y-auto p-5 sm:p-6">
          {activeTab === 'api' && (
            <>
              <div className="flex gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 text-xs leading-6 text-slate-400">
                <ShieldCheck size={17} strokeWidth={1.7} className="mt-0.5 shrink-0 text-emerald-300" />
                <span>API keys are stored in this browser and sent through this app to the selected AI provider when you send a message. The app does not save them on its server.</span>
              </div>

              {providers.map((p) => (
                <div key={p.id} className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className={`text-xs font-semibold tracking-wide ${p.color}`}>{p.name}</label>
                    <span className="text-[10px] text-slate-500">{p.desc}</span>
                  </div>
                  <div className="relative">
                    <input
                      type={showKeys[p.id] ? 'text' : 'password'}
                      value={settings.apiKeys[p.id]}
                      onChange={(e) => onUpdateApiKey(p.id, e.target.value)}
                      placeholder={p.placeholder}
                      className="w-full rounded-xl border border-white/[0.09] bg-[#101113] px-4 py-3 pr-10 text-xs font-mono text-slate-100 outline-none transition-[border-color,box-shadow] focus:border-emerald-300/40 focus:shadow-[0_0_0_3px_rgba(108,200,167,0.08)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKeys((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                      aria-label={showKeys[p.id] ? `Hide ${p.name} API key` : `Show ${p.name} API key`}
                      className="premium-control absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:text-slate-200"
                    >
                      {showKeys[p.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {settings.apiKeys[p.id] && (
                    <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
                      <BadgeCheck size={14} strokeWidth={1.8} />
                      Key connected
                    </span>
                  )}
                </div>
              ))}
            </>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-mono text-slate-400 uppercase">Arabic Font Size</label>
                  <span className="text-xs font-mono text-emerald-400">{settings.fontSize}px</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={24}
                  value={settings.fontSize}
                  onChange={(e) => onUpdate({ fontSize: parseInt(e.target.value) })}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-2">Live Preview</label>
                <div
                  className="p-4 rounded-xl bg-obsidian-950 border border-obsidian-700/60 font-arabic text-slate-100"
                  style={{ fontSize: `${settings.fontSize}px` }}
                  dir="rtl"
                >
                  بسم الله الرحمن الرحيم - معاينة تنسيق الخط الأكاديمي والتشكيل
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-obsidian-700/60 bg-obsidian-950/60">
          <button onClick={onClose} className="w-full btn-emerald py-2.5">
            Save & Apply
          </button>
        </div>
      </div>
    </div>
  );
}