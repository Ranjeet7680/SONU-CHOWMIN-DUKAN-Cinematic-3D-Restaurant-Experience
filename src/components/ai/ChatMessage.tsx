"use client";

import { useState } from "react";
import { Copy, Check, RotateCcw, Volume2 } from "lucide-react";
import type { AIMessageItem } from "@/store/aiStore";
import type { SupportedLanguage } from "@/services/aiProvider";
import { speakText } from "@/services/voiceProvider";
import { FoodRecommendationCard } from "@/components/ai/FoodRecommendationCard";
import { HumanSupport } from "@/components/ai/HumanSupport";
import { AIOrderSummary } from "@/components/ai/AIOrderSummary";

interface ChatMessageProps {
  message: AIMessageItem;
  language: SupportedLanguage;
  light?: boolean;
  isLastAssistant?: boolean;
  onRegenerate?: () => void;
}

export function ChatMessage({
  message,
  language,
  light = false,
  isLastAssistant = false,
  onRegenerate,
}: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const timeLabel = new Date(message.timestamp).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[90%] border px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "border-[#D4AF37] bg-[#D4AF37] text-[#03070D]"
            : light
            ? "border-[#D4AF37]/35 bg-white text-[#061426]"
            : "border-[#D4AF37]/25 bg-[#0C1C32] text-[#FFF5DF]"
        }`}
      >
        {message.content ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="flex items-center gap-1.5 py-1">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#FFD166]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#FFD166] [animation-delay:0.15s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#FFD166] [animation-delay:0.3s]" />
          </div>
        )}

        {message.recommendedItems && message.recommendedItems.length > 0 && (
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {message.recommendedItems.map((item) => (
              <FoodRecommendationCard key={item.id} item={item} light={light} />
            ))}
          </div>
        )}

        {message.showHumanSupport && <HumanSupport light={light} />}

        {(message.showOrderSummary || message.requiresConfirmation) && (
          <AIOrderSummary
            requiresConfirmation={message.requiresConfirmation}
            light={light}
          />
        )}
      </div>

      {/* Meta & Action Row */}
      <div className="mt-1 flex items-center gap-2.5 px-1 text-[10px] opacity-65">
        <span>{timeLabel}</span>
        {!isUser && message.content && (
          <>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy response"
              className="inline-flex items-center gap-1 hover:text-[#FFD166]"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
            <button
              type="button"
              onClick={() => speakText(message.content, language)}
              aria-label="Read aloud"
              className="inline-flex items-center gap-1 hover:text-[#FFD166]"
            >
              <Volume2 className="h-3 w-3" />
              <span>Speak</span>
            </button>
            {isLastAssistant && onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                aria-label="Regenerate response"
                className="inline-flex items-center gap-1 hover:text-[#FFD166]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Retry</span>
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
