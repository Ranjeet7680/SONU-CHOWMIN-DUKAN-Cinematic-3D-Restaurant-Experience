"use client";

import { useEffect, useState } from "react";
import { X, Send } from "lucide-react";
import { useAIStore } from "@/store/aiStore";
import { useVoiceSession } from "@/hooks/useVoiceSession";
import { AudioVisualizer } from "@/components/ai/AudioVisualizer";
import { LiveTranscript } from "@/components/ai/LiveTranscript";
import { VoiceControls } from "@/components/ai/VoiceControls";
import { LanguageSelector } from "@/components/ai/LanguageSelector";

const VOICE_QUICK_PROMPTS = [
  "Menu dikhao",
  "₹100 mein kuch batao",
  "Chicken Chowmin price",
  "Ek Egg Roll add karo",
];

export function VoiceConversation() {
  const isVoiceOpen = useAIStore((s) => s.isVoiceOpen);
  const closeVoice = useAIStore((s) => s.closeVoice);
  const openChat = useAIStore((s) => s.openChat);
  const language = useAIStore((s) => s.language);
  const setLanguage = useAIStore((s) => s.setLanguage);

  const {
    mic,
    audioLevel,
    orbState,
    voiceActive,
    isRecordingFallback,
    speakerEnabled,
    setSpeakerEnabled,
    liveTranscript,
    sttSupported,
    sessionMode,
    messages,
    startVoiceSession,
    stopSession,
    interruptAndListen,
    toggleRecordFallback,
    sendTextFallback,
  } = useVoiceSession();

  const [fallbackText, setFallbackText] = useState("");

  useEffect(() => {
    if (!isVoiceOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        stopSession();
        closeVoice();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isVoiceOpen, stopSession, closeVoice]);

  if (!isVoiceOpen) return null;

  const statusLabel =
    mic.permission === "denied"
      ? "Microphone blocked. Enable mic in browser settings or tap quick prompts below."
      : !sttSupported
      ? "Voice recognition unavailable in this browser — type or tap prompts below (AI will still speak)."
      : orbState === "listening"
      ? "Listening... speak naturally (tap orb to interrupt anytime)"
      : orbState === "thinking"
      ? "Thinking..."
      : orbState === "speaking"
      ? "Speaking... tap orb or speak to interrupt"
      : orbState === "muted"
      ? "Microphone Muted"
      : "Tap the golden orb or button below to start talking";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sonu AI Voice Mode"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[radial-gradient(circle_at_center,#111927_0%,#080B10_75%)] px-4 py-5 text-[#FFF5E1] sm:px-6 sm:py-6"
    >
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-lg font-bold text-[#FFD166] sm:text-xl">
            Sonu AI Voice
          </h2>
          <span className="border border-[#D4AF37]/40 px-2 py-0.5 text-[9px] uppercase tracking-wider text-[#D4AF37] sm:text-[10px]">
            {sessionMode === "live" ? "Live Voice" : "Demo Voice"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSelector value={language} onChange={setLanguage} />
          <button
            type="button"
            aria-label="Close voice mode"
            onClick={() => {
              stopSession();
              closeVoice();
            }}
            className="flex h-10 w-10 items-center justify-center border border-[#D4AF37]/40 hover:border-[#FFD166]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center Audio-Reactive 3D Liquid Orb (Tap to Start / Interrupt) */}
      <div className="mx-auto my-auto flex w-full max-w-3xl flex-col items-center justify-center gap-4 py-4">
        <button
          type="button"
          onClick={
            !sttSupported && sessionMode === "live"
              ? () => void toggleRecordFallback()
              : interruptAndListen
          }
          aria-label={voiceActive ? "Tap orb to interrupt and listen" : "Tap orb to start voice"}
          className="rounded-full transition active:scale-95 focus-visible:outline-2 focus-visible:outline-[#FFD166]"
        >
          <AudioVisualizer orbState={orbState} audioLevel={audioLevel} size="lg" />
        </button>

        {!sttSupported && sessionMode === "live" && (
          <button
            type="button"
            onClick={() => void toggleRecordFallback()}
            className={`border px-4 py-2 text-xs font-semibold uppercase tracking-wider ${
              isRecordingFallback
                ? "border-[#D93824] bg-[#D93824] text-white"
                : "border-[#D4AF37]/50 bg-[#0B121D] text-[#FFD166]"
            }`}
          >
            {isRecordingFallback ? "Stop & Send Recording" : "Record Voice Message"}
          </button>
        )}

        <p className="max-w-md text-center text-[11px] uppercase tracking-[0.18em] text-[#A5A5A5] sm:text-xs">
          {statusLabel}
        </p>

        <LiveTranscript liveTranscript={liveTranscript} messages={messages} />

        {/* Quick Tap Chips & Mobile-Safe Input (works even if mic is denied/unsupported) */}
        <div className="flex w-full max-w-md flex-wrap justify-center gap-1.5">
          {VOICE_QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void sendTextFallback(prompt)}
              className="border border-[#D4AF37]/30 bg-[#0B121D]/90 px-3 py-1.5 text-[11px] text-[#FFF5E1] active:scale-95 hover:border-[#FFD166]"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!fallbackText.trim()) return;
            const t = fallbackText;
            setFallbackText("");
            void sendTextFallback(t);
          }}
          className="flex w-full max-w-md items-center gap-2 border border-[#D4AF37]/35 bg-[#080B10] px-3 py-2"
        >
          <input
            type="text"
            value={fallbackText}
            onChange={(e) => setFallbackText(e.target.value)}
            placeholder="Or type here & Sonu AI will reply aloud..."
            className="min-w-0 flex-1 bg-transparent text-base focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            aria-label="Send message to voice assistant"
            className="bg-[#D4AF37] p-2.5 text-[#080B10] active:scale-95"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Bottom Controls */}
      <div className="mx-auto w-full max-w-4xl">
        <VoiceControls
          voiceActive={voiceActive}
          muted={mic.muted}
          speakerEnabled={speakerEnabled}
          onStartMic={() => void startVoiceSession()}
          onToggleMute={mic.toggleMute}
          onToggleSpeaker={() => setSpeakerEnabled((v) => !v)}
          onSwitchToChat={() => {
            stopSession();
            openChat();
          }}
          onEnd={() => {
            stopSession();
            closeVoice();
          }}
        />
      </div>
    </div>
  );
}
