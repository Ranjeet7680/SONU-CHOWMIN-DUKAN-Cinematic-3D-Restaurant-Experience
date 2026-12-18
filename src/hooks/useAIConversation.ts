"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useAIStore, type AIMessageItem } from "@/store/aiStore";
import { useCartStore } from "@/store/cartStore";
import { useCartActions } from "@/hooks/useCartActions";
import { useLanguageDetection } from "@/hooks/useLanguageDetection";
import type { ToolActionPayload } from "@/services/restaurantTools";
import type { MenuItem } from "@/data/menu";

export function useAIConversation() {
  const sessions = useAIStore((s) => s.sessions);
  const activeSessionId = useAIStore((s) => s.activeSessionId);
  const addMessage = useAIStore((s) => s.addMessage);
  const updateMessageContent = useAIStore((s) => s.updateMessageContent);
  const createNewSession = useAIStore((s) => s.createNewSession);
  const selectSession = useAIStore((s) => s.selectSession);
  const deleteSession = useAIStore((s) => s.deleteSession);
  const clearAllSessions = useAIStore((s) => s.clearAllSessions);
  const setOrbState = useAIStore((s) => s.setOrbState);
  const setProviderMode = useAIStore((s) => s.setProviderMode);

  const cartItems = useCartStore((s) => s.items);
  const pushToast = useCartStore((s) => s.pushToast);
  const { executeActions } = useCartActions();
  const { language, detectAndSync } = useLanguageDetection();

  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? sessions[0],
    [sessions, activeSessionId]
  );

  const stopGenerating = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
    setOrbState("idle");
  }, [setOrbState]);

  const sendMessage = useCallback(
    async (
      rawText: string,
      options: {
        onCompleteText?: (finalText: string) => void;
        skipUserBubble?: boolean;
      } = {}
    ): Promise<string> => {
      const text = rawText.trim();
      if (!text) return "";

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        pushToast("Connection lost. Please try again.", undefined, "warn");
        return "";
      }

      const detectedLang = detectAndSync(text);

      if (!options.skipUserBubble) {
        const userMsg: AIMessageItem = {
          id: `u-${Date.now()}`,
          role: "user",
          content: text,
          timestamp: new Date().toISOString(),
        };
        addMessage(userMsg);
      }

      const assistantId = `a-${Date.now() + 1}`;
      addMessage({
        id: assistantId,
        role: "assistant",
        content: "",
        timestamp: new Date().toISOString(),
      });

      setIsStreaming(true);
      setOrbState("thinking");

      const controller = new AbortController();
      abortRef.current = controller;

      let fullReply = "";

      try {
        const historyPayload = (activeSession?.messages ?? [])
          .slice(-8)
          .map((m) => ({ role: m.role, content: m.content }));

        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            message: text,
            language: detectedLang || language,
            cart: cartItems,
            history: historyPayload,
          }),
        });

        if (!res.ok || !res.body) {
          throw new Error("Assistant response failed");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const payload = JSON.parse(line.slice(6));

            if (payload.type === "meta") {
              if (payload.mode === "live" || payload.mode === "demo") {
                setProviderMode(payload.mode);
              }
              const actions = (payload.actions ?? []) as ToolActionPayload[];
              if (actions.length > 0) {
                executeActions(actions);
              }
              updateMessageContent(assistantId, fullReply, {
                mode: payload.mode,
                recommendedItems: (payload.recommendedItems ?? []) as MenuItem[],
                showHumanSupport: Boolean(payload.showHumanSupport),
                showOrderSummary: Boolean(payload.showOrderSummary),
                requiresConfirmation: payload.requiresConfirmation,
              });
            } else if (payload.type === "token") {
              fullReply += payload.token;
              updateMessageContent(assistantId, fullReply);
            }
          }
        }

        setOrbState("idle");
        setIsStreaming(false);
        options.onCompleteText?.(fullReply);
        return fullReply;
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          setIsStreaming(false);
          setOrbState("idle");
          return fullReply;
        }
        setOrbState("error");
        setIsStreaming(false);
        updateMessageContent(
          assistantId,
          "Connection lost. Please try again."
        );
        pushToast("Connection lost. Please try again.", undefined, "warn");
        return "";
      }
    },
    [
      activeSession?.messages,
      addMessage,
      cartItems,
      detectAndSync,
      executeActions,
      language,
      pushToast,
      setOrbState,
      setProviderMode,
      updateMessageContent,
    ]
  );

  const regenerateLast = useCallback(() => {
    const msgs = activeSession?.messages ?? [];
    const lastUser = [...msgs].reverse().find((m) => m.role === "user");
    if (lastUser) {
      void sendMessage(lastUser.content, { skipUserBubble: true });
    }
  }, [activeSession?.messages, sendMessage]);

  return {
    sessions,
    activeSession,
    messages: activeSession?.messages ?? [],
    isStreaming,
    sendMessage,
    stopGenerating,
    regenerateLast,
    createNewSession,
    selectSession,
    deleteSession,
    clearAllSessions,
  };
}
