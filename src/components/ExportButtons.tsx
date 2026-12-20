'use client';

import React, { useEffect, useState } from 'react';
import { Message, ExportOptions } from '@/types';
import { exportToPDF } from '@/lib/export-pdf';
import { exportToDocx } from '@/lib/export-docx';
import { FileText, FileDown, Download, X } from 'lucide-react';

interface ExportButtonsProps {
  messages: Message[];
  title: string;
}

export function ExportButtons({ messages, title }: ExportButtonsProps) {
  const [showModal, setShowModal] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [options, setOptions] = useState<ExportOptions>({
    format: 'pdf',
    includeSystemPrompt: false,
    includeTimestamps: true,
    title: title || 'Alfirdaus AI Document',
    author: '',
    direction: 'auto',
    fontSize: 12,
    onlyAssistant: false,
  });

  useEffect(() => {
    if (!showModal) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowModal(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showModal]);

  const handleExport = async (format: 'pdf' | 'docx') => {
    setExporting(true);
    try {
      const exportOpts = { ...options, format };
      if (format === 'pdf') await exportToPDF(messages, exportOpts);
      else await exportToDocx(messages, exportOpts);
    } catch (err) {
      console.error('Export error:', err);
      alert('Export failed. Please try again.');
    }
    setExporting(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className="premium-control flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.035] px-3 py-2 text-xs text-slate-200 hover:bg-white/[0.07]"
        title="Export Document"
      >
        <Download size={14} className="text-emerald-400" />
        <span>Export</span>
      </button>

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 font-sans backdrop-blur-md"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowModal(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Export document"
            className="emerald-card premium-enter flex w-full max-w-md flex-col overflow-hidden rounded-[1.4rem]"
          >
            <div className="flex items-center justify-between border-b border-white/[0.07] bg-black/10 p-5">
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <FileDown size={18} className="text-emerald-400" /> Export Document
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-obsidian-800 rounded-lg text-slate-400">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5">Document Title</label>
                <input
                  type="text"
                  value={options.title}
                  onChange={(e) => setOptions({ ...options, title: e.target.value })}
                  className="w-full bg-obsidian-950 border border-obsidian-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none focus:border-emerald-500/50"
                  dir="auto"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5">Author / Scholar Name</label>
                <input
                  type="text"
                  value={options.author}
                  onChange={(e) => setOptions({ ...options, author: e.target.value })}
                  className="w-full bg-obsidian-950 border border-obsidian-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none focus:border-emerald-500/50"
                  placeholder="e.g. Prof. Ahmad"
                />
              </div>

              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.onlyAssistant}
                    onChange={(e) => setOptions({ ...options, onlyAssistant: e.target.checked })}
                    className="accent-emerald-500 rounded"
                  />
                  Export assistant responses only (Clean Manuscript)
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.includeTimestamps}
                    onChange={(e) => setOptions({ ...options, includeTimestamps: e.target.checked })}
                    className="accent-emerald-500 rounded"
                  />
                  Include date & timestamp headers
                </label>
              </div>
            </div>

            <div className="flex gap-3 border-t border-white/[0.07] bg-black/10 p-4 sm:p-5">
              <button
                onClick={() => handleExport('pdf')}
                disabled={exporting}
                className="flex-1 btn-emerald flex items-center justify-center gap-2 text-xs py-2.5"
              >
                <FileText size={14} />
                {exporting ? 'Generating PDF...' : 'Download PDF'}
              </button>
              <button
                onClick={() => handleExport('docx')}
                disabled={exporting}
                className="premium-control flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
              >
                <FileDown size={14} className="text-emerald-400" />
                {exporting ? 'Generating Word...' : 'Download DOCX'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}