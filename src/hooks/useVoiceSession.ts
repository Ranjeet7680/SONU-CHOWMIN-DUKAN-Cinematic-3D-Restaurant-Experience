"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAIStore } from "@/store/aiStore";
import { useMicrophone } from "@/hooks/useMicrophone";
import { useAudioVisualizer } from "@/hooks/useAudioVisualizer";
import { useAIConversation } from "@/hooks/useAIConversation";
import {
  getBcp47ForLanguage,
  isBrowserSpeechRecognitionSupported,
  speakText,
  stopSpeaking,
} from "@/services/voiceProvider";

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

export function useVoiceSession() {
  const isVoiceOpen = useAIStore((s) => s.isVoiceOpen);
  const language = useAIStore((s) => s.language);
  const orbState = useAIStore((s) => s.orbState);
  const setOrbState = useAIStore((s) => s.setOrbState);
  const closeVoice = useAIStore((s) => s.closeVoice);

  const mic = useMicrophone();
  const audioLevel = useAudioVisualizer(mic.stream, isVoiceOpen && !mic.muted);
  const { sendMessage, messages } = useAIConversation();

  const [speakerEnabled, setSpeakerEnabled] = useState(true);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [sttSupported, setSttSupported] = useState(true);
  const [sessionMode, setSessionMode] = useState<"demo" | "live">("demo");

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const activeRef = useRef(false);
  const inactivityTimerRef = useRef<number | null>(null);

  const resetInactivityTimeout = useCallback(() => {
    if (inactivityTimerRef.current) {
      window.clearTimeout(inactivityTimerRef.current);
    }
    inactivityTimerRef.current = window.setTimeout(() => {
      stopSpeaking();
      recognitionRef.current?.stop();
      mic.stopMicrophone();
      closeVoice();
    }, 5 * 60 * 1000); // 5-minute automatic session timeout
  }, [closeVoice, mic]);

  const stopSession = useCallback(() => {
    activeRef.current = false;
    stopSpeaking();
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already-stopped recognition
    }
    recognitionRef.current = null;
    mic.stopMicrophone();
    if (inactivityTimerRef.current) {
      window.clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
    setLiveTranscript("");
    setOrbState("idle");
  }, [mic, setOrbState]);

  const startRecognitionLoop = useCallback(() => {
    if (!activeRef.current) return;
    if (!isBrowserSpeechRecognitionSupported()) {
      setSttSupported(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) return;

    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }

    const rec = new Rec();
    rec.lang = getBcp47ForLanguage(language);
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (event) => {
      resetInactivityTimeout();
      // User interruption: immediately halt AI speech if user begins speaking
      stopSpeaking();

      let interim = "";
      let finalText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalText += res[0].transcript;
        } else {
          interim += res[0].transcript;
        }
      }

      if (interim) {
        setLiveTranscript(interim);
        setOrbState("listening");
      }

      if (finalText.trim()) {
        const spoken = finalText.trim();
        setLiveTranscript(spoken);
        void sendMessage(spoken, {
          onCompleteText: (reply) => {
            if (!activeRef.current) return;
            if (speakerEnabled && reply) {
              speakText(
                reply,
                language,
                () => setOrbState("speaking"),
                () => {
                  if (activeRef.current) setOrbState("listening");
                }
              );
            } else {
              setOrbState("listening");
            }
          },
        });
      }
    };

    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setOrbState("error");
      }
    };

    rec.onend = () => {
      if (activeRef.current && !mic.muted) {
        try {
          rec.start();
        } catch {
          // Avoid rapid restart exceptions
        }
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
      setOrbState("listening");
    } catch {
      setOrbState("error");
    }
  }, [
    language,
    mic.muted,
    resetInactivityTimeout,
    sendMessage,
    setOrbState,
    speakerEnabled,
  ]);

  const startVoiceSession = useCallback(async () => {
    activeRef.current = true;
    resetInactivityTimeout();

    // Check backend realtime capability cleanly
    try {
      const res = await fetch("/api/ai/realtime-session", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setSessionMode(data.mode === "live" ? "live" : "demo");
      }
    } catch {
      setSessionMode("demo");
    }

    const media = await mic.requestMicrophone();
    if (!media) {
      setOrbState("error");
      return;
    }

    setSttSupported(isBrowserSpeechRecognitionSupported());
    startRecognitionLoop();
  }, [mic, resetInactivityTimeout, setOrbState, startRecognitionLoop]);

  useEffect(() => {
    if (mic.muted) {
      setOrbState("muted");
      stopSpeaking();
    } else if (isVoiceOpen && mic.permission === "granted") {
      setOrbState("listening");
    }
  }, [mic.muted, mic.permission, isVoiceOpen, setOrbState]);

  useEffect(() => {
    if (!isVoiceOpen) {
      stopSession();
    }
  }, [isVoiceOpen, stopSession]);

  return {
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
    sendTextFallback: (text: string) =>
      sendMessage(text, {
        onCompleteText: (reply) => {
          if (speakerEnabled && reply) {
            speakText(
              reply,
              language,
              () => setOrbState("speaking"),
              () => setOrbState("listening")
            );
          }
        },
      }),
  };
}
