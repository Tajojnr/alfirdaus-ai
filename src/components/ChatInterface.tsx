'use client';

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';
import Image from 'next/image';

import { ChatSkeleton } from '@/components/Skeleton';
import { Sidebar } from './Sidebar';
import { ChatMessage } from './ChatMessage';
import { SettingsModal } from './SettingsModal';
import { ModelSelector } from './ModelSelector';
import { ExportButtons } from './ExportButtons';
import { SystemPromptEditor } from './SystemPromptEditor';

import { useSettings } from '@/hooks/useSettings';
import { useConversations } from '@/hooks/useConversations';
import { useChat } from '@/hooks/useChat';
import type { Conversation, ProjectType } from '@/types';
import { AI_MODELS } from '@/lib/constants';

import {
  ArrowUp,
  StopCircle,
  Languages,
  BookOpen,
  GraduationCap,
  PenTool,
  KeyRound,
  SlidersHorizontal,
  Settings,
  Sparkles,
  Menu,
  PanelLeft,
} from 'lucide-react';

const providerLabels: Record<string, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  gemini: 'Google AI',
  groq: 'Groq',
};

function ExpertMark({ size = 'lg' }: { size?: 'sm' | 'lg' }) {
  const dimension = size === 'lg' ? 'h-14 w-14' : 'h-10 w-10';

  return (
    <Image
      src="/alfirdaus-logo.png"
      alt="Alfirdaus AI"
      width={56}
      height={56}
      className={`${dimension} shrink-0 object-contain drop-shadow-[0_18px_30px_rgba(11,46,120,0.28)]`}
    />
  );
}

const quickActions = [
  {
    label: 'ترجمة أكاديمية دقيقة',
    description: 'Translate Arabic and English',
    icon: Languages,
    type: 'translation' as ProjectType,
  },
  {
    label: 'تفسير القرآن',
    description: 'Explore verses and tafsir',
    icon: BookOpen,
    type: 'quran_tafsir' as ProjectType,
  },
  {
    label: 'البحث الأكاديمي',
    description: 'Research and academic writing',
    icon: GraduationCap,
    type: 'thesis' as ProjectType,
  },
  {
    label: 'تحرير وصياغة النصوص',
    description: 'Improve clarity and style',
    icon: PenTool,
    type: 'general' as ProjectType,
  },
];

export function ChatInterface() {
  const {
    settings,
    updateSettings,
    updateApiKey,
    loaded,
  } = useSettings();

  const {
    conversations,
    activeConversation,
    activeId,
    setActiveId,
    createConversation,
    addMessage,
    updateLastAssistantMessage,
    updateConversation,
    deleteConversation,
    removeMessagesFrom,
  } = useConversations();

  const [showSettings, setShowSettings] = useState(false);
  const [showSystemPrompt, setShowSystemPrompt] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [selectedModel, setSelectedModel] = useState(
    settings.defaultModel
  );
  const [input, setInput] = useState('');
  const [chatError, setChatError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const streamRef = useRef('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeConversationIdRef = useRef<string | null>(activeId);

  useEffect(() => {
    activeConversationIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    if (loaded && settings.defaultModel) {
      setSelectedModel(settings.defaultModel);
    }
  }, [loaded, settings.defaultModel]);

  const { sendMessage, isStreaming, stopStreaming } = useChat({
    onChunk: (text) => {
      streamRef.current += text;

      const conversationId = activeConversationIdRef.current;

      if (conversationId) {
        updateLastAssistantMessage(
          conversationId,
          streamRef.current
        );
      }
    },

    onDone: () => {
      streamRef.current = '';
    },

    onError: (error) => {
      streamRef.current = '';
      console.error('Chat request failed:', error);
      setChatError(error);
    },
  });

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'auto',
      block: 'end',
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [
    activeConversation?.messages,
    scrollToBottom,
  ]);

  const resizeTextarea = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(
      textarea.scrollHeight,
      180
    )}px`;
  };

  const handleSend = async (
    content: string,
    type: ProjectType = 'general'
  ) => {
    const trimmedContent = content.trim();

    if (!trimmedContent || isStreaming) return;

    const modelInfo = AI_MODELS.find((model) => model.id === selectedModel);
    const provider = modelInfo?.provider === 'google' ? 'gemini' : modelInfo?.provider;
    const providerKey =
      provider === 'gemini'
        ? settings.apiKeys.google
        : provider
          ? settings.apiKeys[provider as 'openai' | 'anthropic' | 'groq']
          : '';

    if (!providerKey) {
      setChatError(
        `${providerLabels[provider || ''] || 'The provider'} API key is required. Open Settings to connect it.`
      );
      setShowSettings(true);
      return;
    }

    setChatError(null);

    let conversation: Conversation | null =
      activeConversation ?? null;

    let conversationId = activeId;

    if (!conversation) {
      conversation = createConversation(
        selectedModel,
        type
      );

      conversationId = conversation.id;
      activeConversationIdRef.current = conversationId;
    }

    if (!conversationId) return;

    // Keep the streaming callback pointed at this conversation.
    activeConversationIdRef.current = conversationId;

    addMessage(conversationId, {
      role: 'user',
      content: trimmedContent,
      model: selectedModel,
    });

    addMessage(conversationId, {
      role: 'assistant',
      content: '',
      model: selectedModel,
    });

    setInput('');
    streamRef.current = '';

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    const messages = [
      {
        role: 'system' as const,
        content: conversation.systemPrompt,
      },
      ...conversation.messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
      {
        role: 'user' as const,
        content: trimmedContent,
      },
    ];

    try {
      await sendMessage(
        messages,
        selectedModel,
        settings.apiKeys
      );
    } catch (error) {
      console.error('Unable to send message:', error);
    }
  };

  const handleNewChat = (type?: ProjectType) => {
    streamRef.current = '';

    if (type) {
      const conversation = createConversation(
        selectedModel,
        type
      );

      activeConversationIdRef.current = conversation.id;
    } else {
      activeConversationIdRef.current = null;
      setActiveId(null);
    }

    setInput('');
  };

  const hasKeys = Boolean(
    settings.apiKeys.openai ||
    settings.apiKeys.anthropic ||
    settings.apiKeys.google ||
    settings.apiKeys.groq
  );

  if (!loaded) {
    return <ChatSkeleton />;
  }

  const isEmpty =
    !activeConversation ||
    activeConversation.messages.length === 0;

  return (
    <div className="flex h-dvh min-h-0 overflow-hidden bg-[#090A0B] font-sans text-slate-100">
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/45 backdrop-blur-[2px] sm:hidden"
        />
      )}
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        isOpen={isSidebarOpen}
        isVisible={isSidebarVisible}
        onClose={() => setIsSidebarOpen(false)}
        onSelect={(id) => {
          activeConversationIdRef.current = id;
          setActiveId(id);
        }}
        onNewChat={handleNewChat}
        onOpenSettings={() => setShowSettings(true)}
        onDelete={deleteConversation}
        onRename={(id, title) => updateConversation(id, { title })}
        onPin={(id, pinned) => updateConversation(id, { pinned })}
      />

      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#090A0B]">
        {/* Header */}
        <header className="relative z-20 flex h-[64px] shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#090A0B]/85 px-4 backdrop-blur-2xl sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:hidden"
            >
              <Menu size={19} />
            </button>
            <button
              type="button"
              onClick={() => setIsSidebarVisible((visible) => !visible)}
              aria-label={isSidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
              aria-expanded={isSidebarVisible}
              title={isSidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:flex"
            >
              <PanelLeft size={18} />
            </button>
            <ModelSelector
              selectedModel={selectedModel}
              onSelect={(model) => {
                setSelectedModel(model);

                if (activeConversation) {
                  updateConversation(
                    activeConversation.id,
                    { model }
                  );
                }
              }}
              apiKeys={settings.apiKeys}
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {!hasKeys && (
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.08]"
              >
                <KeyRound size={14} />
                <span className="hidden sm:inline">
                  Configure Keys
                </span>
              </button>
            )}

            {activeConversation &&
              activeConversation.messages.length > 0 && (
                <ExportButtons
                  messages={activeConversation.messages}
                  title={activeConversation.title}
                />
              )}

            <button
              type="button"
              onClick={() => setShowSystemPrompt(true)}
              disabled={!activeConversation}
              aria-label="System instructions"
              title="System instructions"
              className="rounded-xl border border-transparent p-2.5 text-slate-400 transition-colors hover:border-white/[0.07] hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SlidersHorizontal size={16} />
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              aria-label="Settings"
              title="Settings"
              className="rounded-xl border border-transparent p-2.5 text-slate-400 transition-colors hover:border-white/[0.07] hover:bg-white/[0.05] hover:text-white"
            >
              <Settings size={16} />
            </button>
          </div>
        </header>

        {/* Main conversation area */}
        <section className="relative z-0 flex min-h-0 flex-1 flex-col overflow-y-auto">
          {isEmpty ? (
            <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
              <div className="w-full max-w-[790px]">
                <div className="mb-9 flex flex-col items-center text-center">
                  <ExpertMark />

                  <p className="mb-4 mt-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-emerald-300">
                    Alfirdaus AI
                  </p>

                  <h1
                    dir="rtl"
                    className="font-arabic text-2xl font-semibold leading-[1.65] tracking-tight text-[#F5F5F7] sm:text-[2.6rem]"
                  >
                    الفردوس الذكي للأكاديميين
                  </h1>

                  <p className="mt-4 max-w-lg text-sm leading-7 text-slate-400 sm:text-base sm:leading-8 font-arabic">
                    ترجمة، كتابة أكاديمية، دراسات قرآنية، وبحث علمي محرر
                  </p>
                </div>

                {/* Welcome composer */}
                {chatError && (
                  <div role="alert" className="premium-enter mb-3 flex items-center justify-between rounded-xl border border-amber-400/20 bg-amber-400/[0.07] px-3 py-2.5 text-xs text-amber-200">
                    <span>{chatError}</span>
                    <button type="button" onClick={() => setChatError(null)} className="ml-3 rounded-md p-1" aria-label="Dismiss error">×</button>
                  </div>
                )}
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    void handleSend(input);
                  }}
                  className="premium-surface premium-enter rounded-[1.35rem] p-3.5 transition-[border-color,box-shadow] focus-within:border-white/[0.17] focus-within:shadow-[0_24px_70px_-30px_rgba(0,0,0,0.9)] sm:p-5"
                >
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(event) => {
                      setInput(event.target.value);
                      resizeTextarea();
                    }}
                    onKeyDown={(event) => {
                      if (
                        event.key === 'Enter' &&
                        !event.shiftKey &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault();
                        void handleSend(input);
                      }
                    }}
                    placeholder="اكتب سؤالك أو أضف النص الذي تريد ترجمته أو تحريره..."
                    aria-label="Write your question"
                    dir="auto"
                    rows={3}
                    className="max-h-[180px] min-h-[112px] w-full resize-none bg-transparent px-2 py-2 font-arabic text-base leading-8 text-slate-100 outline-none placeholder:text-slate-500 sm:px-3"
                  />

                  <div className="mt-2 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          void handleSend(input, 'translation')
                        }
                        disabled={!input.trim() || isStreaming}
                        className="premium-control flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-400 hover:bg-white/[0.06] hover:text-slate-100 disabled:opacity-40"
                      >
                        <Languages
                          size={15}
                          className="text-emerald-400"
                        />
                        <span>الترجمة</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          void handleSend(input, 'quran_tafsir')
                        }
                        disabled={!input.trim() || isStreaming}
                        className="premium-control flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-400 hover:bg-white/[0.06] hover:text-slate-100 disabled:opacity-40"
                      >
                        <BookOpen
                          size={15}
                          className="text-emerald-400"
                        />
                        <span>تفسير القرآن</span>
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={!input.trim() || isStreaming}
                      aria-label="Send message"
                      className="btn-emerald premium-control flex h-10 w-10 shrink-0 items-center justify-center rounded-xl p-0 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowUp size={20} strokeWidth={2.2} />
                    </button>
                  </div>
                </form>

                {/* Suggested actions */}
                <div className="quick-actions mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {quickActions.map(
                    ({ label, description, icon: Icon, type }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          void handleSend(label, type);
                        }}
                        disabled={isStreaming}
                        className="premium-surface premium-control premium-enter group flex min-w-0 items-center gap-3.5 rounded-2xl p-4 text-left hover:border-white/[0.15] hover:bg-[#202226] disabled:opacity-50"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.95rem] border border-white/[0.08] bg-gradient-to-br from-white/[0.08] to-white/[0.025] text-emerald-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] transition-colors group-hover:text-white">
                          <Icon size={19} strokeWidth={1.6} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            dir="auto"
                            className="font-arabic text-[0.92rem] font-medium leading-7 text-slate-100 transition-colors group-hover:text-white"
                          >
                            {label}
                          </p>
                          <p className="mt-1.5 text-xs leading-5 text-slate-400 font-sans">
                            {description}
                          </p>
                        </div>
                      </button>
                    )
                  )}
                </div>

                <p className="mt-9 flex items-center justify-center gap-2.5 text-center text-[11px] tracking-wide text-slate-500">
                  <Sparkles size={13} />
                  معاً نحو فهم أعمق للغة والمعرفة
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-9 sm:py-10">
              {activeConversation.messages.map((message, index) => {
                const precedingUser =
                  message.role === 'assistant'
                    ? [...activeConversation.messages.slice(0, index)]
                        .reverse()
                        .find((item) => item.role === 'user')
                    : null;

                return (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    fontSize={settings.fontSize}
                    onRegenerate={
                      message.role === 'assistant' && precedingUser
                        ? () => {
                            removeMessagesFrom(activeConversation.id, precedingUser.id);
                            void handleSend(precedingUser.content);
                          }
                        : undefined
                    }
                    onEdit={
                      message.role === 'user'
                        ? (content) => {
                            removeMessagesFrom(activeConversation.id, message.id);
                            void handleSend(content);
                          }
                        : undefined
                    }
                  />
                );
              })}

              {isStreaming && (
                <div
                  role="status"
                  className="my-4 flex items-center gap-3 px-2 text-xs text-emerald-400"
                >
                  <div className="flex items-center gap-1">
                    <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  </div>
                  <span>جاري توليد الإجابة...</span>

                  <button
                    type="button"
                    onClick={stopStreaming}
                    className="ml-auto flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-amber-300"
                  >
                    <StopCircle size={15} />
                    إيقاف
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </section>

        {/* Composer for ongoing conversations */}
        {!isEmpty && (
          <div className="relative z-10 shrink-0 border-t border-white/[0.06] bg-[#090A0B]/90 px-4 pb-5 pt-4 backdrop-blur-2xl sm:px-7 sm:pb-6">
            {chatError && (
              <div role="alert" className="mx-auto mb-3 flex w-full max-w-4xl items-center justify-between rounded-xl border border-amber-400/20 bg-amber-400/[0.07] px-3 py-2 text-xs text-amber-200">
                <span>{chatError}</span>
                <button
                  type="button"
                  onClick={() => setChatError(null)}
                  className="ml-3 rounded-md p-1 text-amber-300/70 hover:text-amber-100"
                  aria-label="Dismiss error"
                >
                  ×
                </button>
              </div>
            )}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void handleSend(input);
              }}
              className="premium-surface mx-auto w-full max-w-4xl rounded-[1.35rem] p-3 transition-[border-color,box-shadow] focus-within:border-white/[0.17] focus-within:shadow-[0_22px_60px_-32px_rgba(0,0,0,0.9)] sm:p-4"
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  resizeTextarea();
                }}
                onKeyDown={(event) => {
                  if (
                    event.key === 'Enter' &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    void handleSend(input);
                  }
                }}
                placeholder="اكتب سؤالك أو رسالتك التالية..."
                aria-label="Write a message"
                dir="auto"
                rows={1}
                className="max-h-[180px] min-h-[48px] w-full resize-none bg-transparent px-3 py-3 font-arabic text-base leading-8 text-slate-100 outline-none placeholder:text-slate-500"
              />

              <div className="flex items-center justify-between border-t border-white/[0.07] pt-2">
                <div className="flex items-center gap-1 px-1 text-slate-500">
                  <span className="text-[11px] font-mono">
                    Academic workspace
                  </span>
                </div>

                {isStreaming ? (
                  <button
                    type="button"
                    onClick={stopStreaming}
                    aria-label="Stop generating"
                    className="premium-control flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.05] text-slate-200 hover:bg-white/[0.1]"
                  >
                    <StopCircle size={19} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    aria-label="Send message"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ArrowUp size={19} strokeWidth={2.2} />
                  </button>
                )}
              </div>
            </form>

            <p className="mt-2 text-center text-[10px] text-slate-600">
              إجابات الذكاء الاصطناعي قد تحتمل الخطأ. يرجى توثيق المراجع العلمية والشرعية دائماً.
            </p>
          </div>
        )}
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdate={updateSettings}
          onUpdateApiKey={updateApiKey}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* System prompt */}
      {showSystemPrompt && activeConversation && (
        <SystemPromptEditor
          prompt={activeConversation.systemPrompt}
          projectType={activeConversation.projectType || 'general'}
          onSave={(prompt) => {
            updateConversation(activeConversation.id, {
              systemPrompt: prompt,
            });
            setShowSystemPrompt(false);
          }}
          onClose={() => setShowSystemPrompt(false)}
        />
      )}
    </div>
  );
}

export default ChatInterface;