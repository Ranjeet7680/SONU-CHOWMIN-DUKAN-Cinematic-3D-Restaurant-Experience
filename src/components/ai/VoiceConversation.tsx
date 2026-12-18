"use client";

import { useEffect, useState } from "react";
import { X, Send } from "lucide-react";
import { useAIStore } from "@/store/aiStore";
import { useVoiceSession } from "@/hooks/useVoiceSession";
import { AudioVisualizer } from "@/components/ai/AudioVisualizer";
import { LiveTranscript } from "@/components/ai/LiveTranscript";
import { VoiceControls } from "@/components/ai/VoiceControls";
import { LanguageSelector } from "@/components/ai/LanguageSelector";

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
    speakerEnabled,
    setSpeakerEnabled,
    liveTranscript,
    sttSupported,
    sessionMode,
    messages,
    startVoiceSession,
    stopSession,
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
      ? "Microphone permission denied. Enable mic in browser settings or use text below."
      : mic.permission === "unsupported" || !sttSupported
      ? "Browser speech recognition unavailable on this device — using text fallback."
      : orbState === "listening"
      ? "Listening... speak naturally (tap or speak to interrupt anytime)"
      : orbState === "thinking"
      ? "Thinking..."
      : orbState === "speaking"
      ? "Speaking... speak anytime to interrupt"
      : orbState === "muted"
      ? "Microphone Muted"
      : "Tap Allow Microphone to begin talking with Sonu AI";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sonu AI Voice Mode"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[radial-gradient(circle_at_center,#0C1C32_0%,#03070D_75%)] px-5 py-6 text-[#FFF5DF]"
    >
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-xl font-bold text-[#FFD166]">
            Sonu AI Voice
          </h2>
          <span className="border border-[#D4AF37]/40 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#D4AF37]">
            {sessionMode === "live" ? "Live Voice" : "Demo Voice (Web Speech)"}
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

      {/* Center Audio-Reactive 3D Liquid Orb + Live Transcript */}
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center gap-5">
        <AudioVisualizer orbState={orbState} audioLevel={audioLevel} size="lg" />

        <p className="text-center text-xs uppercase tracking-[0.2em] text-[#B8BDC7]">
          {statusLabel}
        </p>

        <LiveTranscript liveTranscript={liveTranscript} messages={messages} />

        {(mic.permission === "denied" ||
          mic.permission === "unsupported" ||
          !sttSupported) && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!fallbackText.trim()) return;
              const t = fallbackText;
              setFallbackText("");
              void sendTextFallback(t);
            }}
            className="flex w-full max-w-md items-center gap-2 border border-[#D4AF37]/40 bg-[#03070D] px-3 py-2"
          >
            <input
              type="text"
              value={fallbackText}
              onChange={(e) => setFallbackText(e.target.value)}
              placeholder="Type your order or question..."
              className="flex-1 bg-transparent text-sm focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send voice fallback text"
              className="bg-[#D4AF37] p-2 text-[#03070D]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="mx-auto w-full max-w-4xl">
        <VoiceControls
          micGranted={mic.permission === "granted"}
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
