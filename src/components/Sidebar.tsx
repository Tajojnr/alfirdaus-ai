
'use client';

import React from 'react';
import Image from 'next/image';
import { Conversation, ProjectType } from '@/types';
import {
  MessageSquare,
  Plus,
  BookOpen,
  Languages,
  GraduationCap,
  Settings,
  ChevronRight,
  ShieldCheck,
  PanelLeft,
  Search,
  Pin,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';

interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewChat: (type?: ProjectType) => void;
  onOpenSettings: () => void;
  isOpen: boolean;
  isVisible: boolean;
  onClose: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onPin: (id: string, pinned: boolean) => void;
}

/**
 * Uses the official Alfirdaus logo to keep the product identity consistent.
 */
function BrandMark() {
  return (
    <Image
      src="/alfirdaus-logo.png"
      alt="Alfirdaus AI"
      width={44}
      height={44}
      className="h-11 w-11 shrink-0 object-contain"
    />
  );
}

const modes: {
  label: string;
  type: ProjectType;
  icon: typeof BookOpen;
}[] = [
  {
    label: 'Tafsir & Quran',
    type: 'quran_tafsir',
    icon: BookOpen,
  },
  {
    label: 'Translation',
    type: 'translation',
    icon: Languages,
  },
  {
    label: 'Academic Research',
    type: 'thesis',
    icon: GraduationCap,
  },
];

export function Sidebar({
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onOpenSettings,
  isOpen,
  isVisible,
  onClose,
  onDelete,
  onRename,
  onPin,
}: SidebarProps) {
  const [query, setQuery] = React.useState('');
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null);

  const filteredConversations = conversations.filter((conversation) =>
    `${conversation.title} ${conversation.projectType || ''}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );

  const groupedConversations = filteredConversations.reduce(
    (groups, conversation) => {
      const age = Date.now() - conversation.updatedAt;
      const day = 24 * 60 * 60 * 1000;
      const label = conversation.pinned
        ? 'Pinned'
        : age < day
          ? 'Today'
          : age < 2 * day
            ? 'Yesterday'
            : age < 7 * day
              ? 'Previous 7 Days'
              : 'Older';
      groups[label] = [...(groups[label] || []), conversation];
      return groups;
    },
    {} as Record<string, Conversation[]>
  );

  const groupOrder = ['Pinned', 'Today', 'Yesterday', 'Previous 7 Days', 'Older'];

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 flex h-dvh w-[280px] min-w-0 flex-col overflow-hidden border-r border-white/[0.07] bg-[#111214] text-sm text-slate-300 shadow-2xl shadow-black/30 transition-[width,transform,opacity] duration-300 ease-out sm:relative sm:z-auto sm:h-full sm:shrink-0 sm:translate-x-0 sm:shadow-none ${isOpen ? 'translate-x-0 opacity-100' : 'invisible -translate-x-full opacity-0 sm:visible sm:translate-x-0 sm:opacity-100'} ${isVisible ? 'sm:w-[260px]' : 'sm:invisible sm:w-0 sm:border-r-0'}`}>
      {/* Brand */}
      <div className="px-5 pb-5 pt-6">
        <div className="flex items-center gap-3.5">
          <BrandMark />

          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-semibold tracking-[-0.025em] text-white">
              Alfirdaus AI
            </h1>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#E1B84A]">
              Academic Intelligence
            </p>
          </div>
        </div>

        {/* New conversation */}
        <button
          type="button"
          onClick={() => {
            onNewChat('general');
            onClose();
          }}
          className="premium-control mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/[0.1] bg-gradient-to-b from-[#282a2e] to-[#1d1f22] px-4 py-3 font-medium text-white shadow-[0_8px_20px_-15px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-white/[0.16] hover:from-[#303236] hover:to-[#222428] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111214]"
        >
          <Plus size={18} strokeWidth={2.2} />
          <span>New Session</span>
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Assistant modes" className="px-3 pt-1">
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Workspace
        </p>

        <button
          type="button"
          onClick={() => {
            onNewChat('general');
            onClose();
          }}
          className="premium-control group mb-1 flex w-full items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.055] px-3.5 py-3 text-left text-slate-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <MessageSquare size={18} strokeWidth={1.8} />
          <span className="flex-1 font-medium">Chat</span>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </button>

        <div className="mb-2 mt-5 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          Specialized Tools
        </div>

        <div className="space-y-1">
          {modes.map(({ label, type, icon: Icon }) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                onNewChat(type);
                onClose();
              }}
              className="premium-control group flex w-full items-center gap-3 rounded-xl border border-transparent px-3.5 py-3 text-left text-slate-400 hover:border-white/[0.08] hover:bg-white/[0.045] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Icon
                size={18}
                strokeWidth={1.7}
                className="shrink-0 text-slate-500 transition-colors group-hover:text-emerald-300"
              />
              <span className="flex-1">{label}</span>
              <ChevronRight
                size={15}
                className="text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-400"
              />
            </button>
          ))}
        </div>
      </nav>

      {/* Conversation history */}
      <section
        aria-label="Conversation history"
        className="mt-7 flex min-h-0 flex-1 flex-col px-3"
      >
        <div className="mb-3 px-1">
          <label className="relative block">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search conversations"
              className="w-full rounded-xl border border-white/[0.07] bg-white/[0.035] py-2.5 pl-9 pr-8 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-emerald-400/30"
              dir="auto"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:text-slate-200"
              >
                <X size={12} />
              </button>
            )}
          </label>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pb-3">
          {conversations.length === 0 ? (
            <div className="mx-1 mt-2 rounded-xl border border-dashed border-slate-800/90 px-4 py-8 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/70">
                <MessageSquare
                  size={19}
                  strokeWidth={1.5}
                  className="text-slate-500"
                />
              </div>

              <p className="text-xs font-medium text-slate-300">
                No conversations yet
              </p>
              <p className="mx-auto mt-2 max-w-[180px] text-[11px] leading-6 text-slate-500">
                Your recent chats will appear here when you start a session.
              </p>
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="mx-1 mt-2 rounded-xl border border-dashed border-slate-800/90 px-4 py-8 text-center">
              <Search size={20} className="mx-auto mb-3 text-slate-500" />
              <p className="text-xs font-medium text-slate-300">No matching conversations</p>
              <p className="mt-2 text-[11px] leading-5 text-slate-500">Try a different title or topic.</p>
            </div>
          ) : (
            groupOrder.map((group) =>
              groupedConversations[group]?.length ? (
                <div key={group}>
                  <h3 className="mb-1 px-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                    {group}
                  </h3>
                  <div className="space-y-1">
                    {groupedConversations[group].map((conv) => {
                      const isActive = conv.id === activeId;
                      const menuOpen = openMenuId === conv.id;

                      return (
                        <div key={conv.id} className="group relative">
                          <button
                            type="button"
                            onClick={() => {
                              onSelect(conv.id);
                              onClose();
                            }}
                            title={conv.title}
                            aria-current={isActive ? 'page' : undefined}
                            className={`premium-control group flex w-full min-w-0 items-center gap-3 rounded-xl border px-3 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                              isActive
                                ? 'border-white/[0.08] bg-white/[0.06] text-slate-100'
                                : 'border-transparent text-slate-400 hover:border-slate-800 hover:bg-slate-800/50 hover:text-slate-200'
                            }`}
                          >
                            <MessageSquare
                              size={16}
                              strokeWidth={1.7}
                              className={`shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-300'}`}
                            />
                            <span dir="auto" className="min-w-0 flex-1 truncate text-xs">
                              {conv.title}
                            </span>
                            {conv.pinned ? (
                              <Pin size={11} className="shrink-0 text-emerald-400" />
                            ) : isActive ? (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                            ) : null}
                          </button>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setOpenMenuId(menuOpen ? null : conv.id);
                            }}
                            aria-label={`Actions for ${conv.title}`}
                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-500 opacity-0 hover:bg-slate-700/80 hover:text-white group-hover:opacity-100 focus:opacity-100"
                          >
                            <span className="block text-sm leading-none">•••</span>
                          </button>
                          {menuOpen && (
                            <div className="absolute right-1 top-[calc(100%-2px)] z-20 w-40 rounded-xl border border-white/[0.09] bg-[#1B1D20] p-1 shadow-2xl">
                              <button
                                type="button"
                                onClick={() => onPin(conv.id, !conv.pinned)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-300 hover:bg-white/[0.06]"
                              >
                                <Pin size={13} /> {conv.pinned ? 'Unpin' : 'Pin'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const title = window.prompt('Rename conversation', conv.title);
                                  if (title?.trim()) onRename(conv.id, title.trim());
                                  setOpenMenuId(null);
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-300 hover:bg-white/[0.06]"
                              >
                                <Pencil size={13} /> Rename
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Delete "${conv.title}"? This cannot be undone.`)) {
                                    onDelete(conv.id);
                                  }
                                  setOpenMenuId(null);
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-red-300 hover:bg-red-400/10"
                              >
                                <Trash2 size={13} /> Delete
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null
            )
          )}
        </div>
      </section>

      {/* Bottom settings */}
      <footer className="border-t border-slate-800/80 bg-[#080E13] p-3">
        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onClose();
          }}
          className="flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-3 text-slate-400 transition-colors hover:border-slate-800 hover:bg-slate-800/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <Settings size={18} strokeWidth={1.7} />

          <span className="flex-1 text-left font-medium">
            API Settings
          </span>

          <ShieldCheck
            size={16}
            strokeWidth={1.7}
            className="text-emerald-500/80"
          />
        </button>

        <div className="mt-2 flex items-center justify-center gap-2 px-3 pb-1 pt-2 text-[10px] text-slate-600">
          <PanelLeft size={12} />
          <span>Alfirdaus AI</span>
          <span>·</span>
          <span>Academic Intelligence</span>
        </div>
      </footer>
    </aside>
  );
}