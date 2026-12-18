"use client";

import { useEffect, useRef, useState } from "react";
import {
  X,
  Send,
  Mic,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
  History,
  Square,
  Trash2,
} from "lucide-react";
import { useAIStore } from "@/store/aiStore";
import { useAIConversation } from "@/hooks/useAIConversation";
import { ChatMessage } from "@/components/ai/ChatMessage";
import { LanguageSelector } from "@/components/ai/LanguageSelector";
import { ConversationHistory } from "@/components/ai/ConversationHistory";

const QUICK_SUGGESTIONS = [
  "Show me the menu",
  "Recommend something under ₹100",
  "Show vegetarian food",
  "What can I order for ₹50?",
  "Show chicken dishes",
  "Talk in Hindi",
  "Help me place an order",
  "Where is your shop?",
];

export function AIChatWindow() {
  const isOpen = useAIStore((s) => s.isChatOpen);
  const closeChat = useAIStore((s) => s.closeChat);
  const openVoice = useAIStore((s) => s.openVoice);
  const isFullscreen = useAIStore((s) => s.isFullscreen);
  const toggleFullscreen = useAIStore((s) => s.toggleFullscreen);
  const chatTheme = useAIStore((s) => s.chatTheme);
  const toggleChatTheme = useAIStore((s) => s.toggleChatTheme);
  const language = useAIStore((s) => s.language);
  const setLanguage = useAIStore((s) => s.setLanguage);
  const providerMode = useAIStore((s) => s.providerMode);

  const {
    sessions,
    activeSession,
    messages,
    isStreaming,
    sendMessage,
    stopGenerating,
    regenerateLast,
    createNewSession,
    selectSession,
    deleteSession,
    clearAllSessions,
  } = useAIConversation();

  const [input, setInput] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isStreaming]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeChat();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeChat]);

  if (!isOpen) return null;

  const light = chatTheme === "light";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    const msg = input;
    setInput("");
    void sendMessage(msg);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sonu AI Text Chat"
      className={`fixed z-50 flex flex-col border border-[#D4AF37]/40 shadow-2xl transition-all ${
        isFullscreen
          ? "inset-2 sm:inset-6"
          : "right-2 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] left-2 h-[84dvh] sm:right-6 sm:bottom-6 sm:left-auto sm:h-[620px] sm:w-[440px]"
      } ${light ? "bg-[#FAF6EE] text-[#061426]" : "bg-[#061426] text-[#FFF5DF]"}`}
    >
      {/* Top Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 ${
          light ? "border-[#D4AF37]/30 bg-[#FFF8EB]" : "border-[#D4AF37]/25 bg-[#03070D]"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Toggle conversation history"
            onClick={() => setShowHistory((v) => !v)}
            className="p-1.5 hover:text-[#D4AF37]"
          >
            <History className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-bold">Sonu AI</h2>
              <span className="border border-[#D4AF37]/40 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                {providerMode === "live" ? "Live AI" : "Demo Mode (Local Engine)"}
              </span>
            </div>
            <p className="text-[10px] opacity-70">Your Personal Food Companion</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <LanguageSelector value={language} onChange={setLanguage} light={light} />

          <button
            type="button"
            aria-label="Toggle light or dark chat mode"
            onClick={toggleChatTheme}
            className="p-1.5 hover:text-[#D4AF37]"
          >
            {light ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          <button
            type="button"
            aria-label="Clear conversation"
            onClick={createNewSession}
            className="p-1.5 hover:text-[#D4AF37]"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen chat"}
            onClick={toggleFullscreen}
            className="p-1.5 hover:text-[#D4AF37]"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            aria-label="Close Sonu AI chat"
            onClick={closeChat}
            className="p-1.5 hover:text-[#D4AF37]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex min-h-0 flex-1">
        {showHistory && (
          <div className="w-56 shrink-0">
            <ConversationHistory
              sessions={sessions}
              activeId={activeSession?.id ?? ""}
              onSelect={(id) => {
                selectSession(id);
                setShowHistory(false);
              }}
              onNew={() => {
                createNewSession();
                setShowHistory(false);
              }}
              onDelete={deleteSession}
              onClearAll={clearAllSessions}
              light={light}
            />
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Messages Scroll Area */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.map((m, idx) => {
              const isLastAssistant =
                m.role === "assistant" && idx === messages.length - 1;
              return (
                <ChatMessage
                  key={m.id}
                  message={m}
                  language={language}
                  light={light}
                  isLastAssistant={isLastAssistant}
                  onRegenerate={regenerateLast}
                />
              );
            })}
            <div ref={bottomRef} />
          </div>

          {/* Quick Reply Suggestions */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-[#D4AF37]/15 px-3 py-2">
            {QUICK_SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                disabled={isStreaming}
                onClick={() => void sendMessage(s)}
                className={`shrink-0 border px-2.5 py-1 text-[11px] transition ${
                  light
                    ? "border-[#D4AF37]/40 bg-white text-[#061426] hover:bg-[#D4AF37]/20"
                    : "border-[#D4AF37]/30 bg-[#03070D]/80 text-[#FFF5DF] hover:border-[#FFD166]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className={`flex items-center gap-2 border-t px-3 py-2.5 ${
              light ? "border-[#D4AF37]/30 bg-[#FFF8EB]" : "border-[#D4AF37]/25 bg-[#03070D]"
            }`}
          >
            <button
              type="button"
              aria-label="Open Voice Conversation"
              onClick={openVoice}
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#D4AF37]/40 text-[#D4AF37] hover:border-[#FFD166]"
            >
              <Mic className="h-4 w-4" />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in Hinglish, Hindi, English..."
              aria-label="Message Sonu AI"
              className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-base focus:outline-none sm:text-sm"
            />

            {isStreaming ? (
              <button
                type="button"
                onClick={stopGenerating}
                aria-label="Stop generating"
                className="flex h-9 items-center gap-1 border border-rose-400 px-3 text-xs font-semibold text-rose-400"
              >
                <Square className="h-3 w-3" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="submit"
                aria-label="Send message"
                disabled={!input.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#D4AF37] text-[#03070D] disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
