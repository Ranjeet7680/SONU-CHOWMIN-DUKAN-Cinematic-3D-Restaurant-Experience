"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { MenuItem } from "@/data/menu";
import type { SupportedLanguage } from "@/services/aiProvider";
import type { ToolActionPayload } from "@/services/restaurantTools";

export type OrbState =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "muted"
  | "error";

export interface AIMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  recommendedItems?: MenuItem[];
  showHumanSupport?: boolean;
  showOrderSummary?: boolean;
  requiresConfirmation?: "clear_cart" | "prepare_whatsapp";
  mode?: "live" | "demo";
}

export interface ConversationSession {
  id: string;
  title: string;
  updatedAt: string;
  messages: AIMessageItem[];
}

interface AIStoreState {
  isChatOpen: boolean;
  isVoiceOpen: boolean;
  isFullscreen: boolean;
  chatTheme: "dark" | "light";
  orbState: OrbState;
  language: SupportedLanguage;
  proactiveEnabled: boolean;
  memoryConsent: boolean;
  providerMode: "demo" | "live";
  activeSessionId: string;
  sessions: ConversationSession[];
  pending3DCommand: (ToolActionPayload & { seq: number }) | null;

  openChat: () => void;
  closeChat: () => void;
  openVoice: () => void;
  closeVoice: () => void;
  toggleFullscreen: () => void;
  toggleChatTheme: () => void;
  setOrbState: (state: OrbState) => void;
  setLanguage: (lang: SupportedLanguage) => void;
  setProactiveEnabled: (enabled: boolean) => void;
  setMemoryConsent: (consent: boolean) => void;
  setProviderMode: (mode: "demo" | "live") => void;
  addMessage: (msg: AIMessageItem) => void;
  updateMessageContent: (id: string, content: string, extras?: Partial<AIMessageItem>) => void;
  createNewSession: () => void;
  selectSession: (id: string) => void;
  deleteSession: (id: string) => void;
  clearAllSessions: () => void;
  dispatch3DCommand: (cmd: ToolActionPayload) => void;
}

function createWelcomeSession(): ConversationSession {
  const id = `session-${Date.now()}`;
  return {
    id,
    title: "New Food Chat",
    updatedAt: new Date().toISOString(),
    messages: [
      {
        id: "welcome-1",
        role: "assistant",
        content:
          "Namaste! 🙏 I'm Sonu AI, your personal food assistant. Aaj kya khana pasand karenge?",
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

const initialSession = createWelcomeSession();

export const useAIStore = create<AIStoreState>()(
  persist(
    (set, get) => ({
      isChatOpen: false,
      isVoiceOpen: false,
      isFullscreen: false,
      chatTheme: "dark",
      orbState: "idle",
      language: "hinglish",
      proactiveEnabled: true,
      memoryConsent: true,
      providerMode: "demo",
      activeSessionId: initialSession.id,
      sessions: [initialSession],
      pending3DCommand: null,

      openChat: () => set({ isChatOpen: true, isVoiceOpen: false }),
      closeChat: () => set({ isChatOpen: false }),
      openVoice: () => set({ isVoiceOpen: true, isChatOpen: false }),
      closeVoice: () => set({ isVoiceOpen: false, orbState: "idle" }),
      toggleFullscreen: () => set((s) => ({ isFullscreen: !s.isFullscreen })),
      toggleChatTheme: () =>
        set((s) => ({ chatTheme: s.chatTheme === "dark" ? "light" : "dark" })),
      setOrbState: (orbState) => set({ orbState }),
      setLanguage: (language) => set({ language }),
      setProactiveEnabled: (proactiveEnabled) => set({ proactiveEnabled }),
      setMemoryConsent: (memoryConsent) => set({ memoryConsent }),
      setProviderMode: (providerMode) => set({ providerMode }),

      addMessage: (msg) =>
        set((state) => ({
          sessions: state.sessions.map((s) => {
            if (s.id !== state.activeSessionId) return s;
            const nextTitle =
              s.title === "New Food Chat" && msg.role === "user"
                ? msg.content.slice(0, 34)
                : s.title;
            return {
              ...s,
              title: nextTitle,
              updatedAt: new Date().toISOString(),
              messages: [...s.messages, msg],
            };
          }),
        })),

      updateMessageContent: (id, content, extras) =>
        set((state) => ({
          sessions: state.sessions.map((s) => {
            if (s.id !== state.activeSessionId) return s;
            return {
              ...s,
              messages: s.messages.map((m) =>
                m.id === id ? { ...m, content, ...extras } : m
              ),
            };
          }),
        })),

      createNewSession: () => {
        const fresh = createWelcomeSession();
        set((state) => ({
          activeSessionId: fresh.id,
          sessions: [fresh, ...state.sessions].slice(0, 12),
        }));
      },

      selectSession: (id) => set({ activeSessionId: id }),

      deleteSession: (id) => {
        const remaining = get().sessions.filter((s) => s.id !== id);
        if (remaining.length === 0) {
          const fresh = createWelcomeSession();
          set({ activeSessionId: fresh.id, sessions: [fresh] });
          return;
        }
        set((state) => ({
          sessions: remaining,
          activeSessionId:
            state.activeSessionId === id ? remaining[0].id : state.activeSessionId,
        }));
      },

      clearAllSessions: () => {
        const fresh = createWelcomeSession();
        set({ activeSessionId: fresh.id, sessions: [fresh] });
      },

      dispatch3DCommand: (cmd) =>
        set({ pending3DCommand: { ...cmd, seq: Date.now() } }),
    }),
    {
      name: "sonu-ai-assistant-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) =>
        state.memoryConsent
          ? {
              language: state.language,
              proactiveEnabled: state.proactiveEnabled,
              memoryConsent: state.memoryConsent,
              chatTheme: state.chatTheme,
              activeSessionId: state.activeSessionId,
              sessions: state.sessions,
            }
          : {
              language: state.language,
              proactiveEnabled: state.proactiveEnabled,
              memoryConsent: false,
            },
    }
  )
);
