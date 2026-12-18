"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAIStore } from "@/store/aiStore";
import { useMicrophone } from "@/hooks/useMicrophone";
import { useAudioVisualizer } from "@/hooks/useAudioVisualizer";
import { useAIConversation } from "@/hooks/useAIConversation";
import {
  getBcp47ForLanguage,
  isBrowserSpeechRecognitionSupported,
  preloadMobileVoices,
  speakText,
  stopSpeaking,
  unlockMobileTTS,
} from "@/services/voiceProvider";

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives?: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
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
  const [voiceActive, setVoiceActive] = useState(false);
  const [isRecordingFallback, setIsRecordingFallback] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    preloadMobileVoices();
  }, []);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const activeRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const lastSpokenRef = useRef<{ text: string; time: number }>({ text: "", time: 0 });
  const inactivityTimerRef = useRef<number | null>(null);

  const resetInactivityTimeout = useCallback(() => {
    if (inactivityTimerRef.current) {
      window.clearTimeout(inactivityTimerRef.current);
    }
    inactivityTimerRef.current = window.setTimeout(() => {
      stopSpeaking();
      try {
        recognitionRef.current?.abort?.();
      } catch {
        // Ignore
      }
      mic.stopMicrophone();
      setVoiceActive(false);
      closeVoice();
    }, 5 * 60 * 1000);
  }, [closeVoice, mic]);

  const stopSession = useCallback(() => {
    activeRef.current = false;
    isSpeakingRef.current = false;
    setVoiceActive(false);
    stopSpeaking();
    try {
      recognitionRef.current?.abort?.();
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

  const startRecognitionTurn = useCallback(() => {
    if (!activeRef.current || isSpeakingRef.current) return;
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
      recognitionRef.current?.abort?.();
    } catch {
      // Ignore
    }

    const isMobileDevice =
      typeof window !== "undefined" &&
      (window.innerWidth < 1024 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent));

    const rec = new Rec();
    rec.lang = getBcp47ForLanguage(language);
    // Single-turn continuous loop on mobile prevents Android/iOS SpeechRecognition buffer bugs
    rec.continuous = !isMobileDevice;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      resetInactivityTimeout();
      // Interrupt AI speech immediately if user starts talking
      if (isSpeakingRef.current) {
        isSpeakingRef.current = false;
        stopSpeaking();
      }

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

      const trimmed = finalText.trim();
      if (trimmed) {
        const now = Date.now();
        // Deduplicate rapid repeated final events emitted by Android Chrome
        if (
          trimmed === lastSpokenRef.current.text &&
          now - lastSpokenRef.current.time < 1800
        ) {
          return;
        }
        lastSpokenRef.current = { text: trimmed, time: now };
        setLiveTranscript(trimmed);

        // Pause recognition while AI speaks on mobile to prevent speaker echo feedback
        if (isMobileDevice) {
          try {
            rec.stop();
          } catch {
            // Ignore
          }
        }

        void sendMessage(trimmed, {
          onCompleteText: (reply) => {
            if (!activeRef.current) return;
            if (speakerEnabled && reply) {
              isSpeakingRef.current = true;
              speakText(
                reply,
                language,
                () => setOrbState("speaking"),
                () => {
                  isSpeakingRef.current = false;
                  if (activeRef.current) {
                    setOrbState("listening");
                    window.setTimeout(() => startRecognitionTurn(), 180);
                  }
                }
              );
            } else {
              setOrbState("listening");
              if (isMobileDevice) {
                window.setTimeout(() => startRecognitionTurn(), 200);
              }
            }
          },
        });
      }
    };

    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setOrbState("error");
      } else if (e.error === "audio-capture") {
        // Release conflicting MediaStream on iOS Safari so SpeechRecognition can own the mic
        mic.stopMicrophone();
      }
    };

    rec.onend = () => {
      if (activeRef.current && !mic.muted && !isSpeakingRef.current) {
        window.setTimeout(() => {
          if (activeRef.current && !mic.muted && !isSpeakingRef.current) {
            startRecognitionTurn();
          }
        }, 260);
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
      setOrbState("listening");
    } catch {
      // Ignore if already started
    }
  }, [
    language,
    mic,
    resetInactivityTimeout,
    sendMessage,
    setOrbState,
    speakerEnabled,
  ]);

  const startVoiceSession = useCallback(async () => {
    // Synchronous TTS unlock inside user click gesture for iOS Safari & Android Chrome
    unlockMobileTTS();

    activeRef.current = true;
    setVoiceActive(true);
    resetInactivityTimeout();

    const supported = isBrowserSpeechRecognitionSupported();
    setSttSupported(supported);

    const isIOS =
      typeof navigator !== "undefined" &&
      /iPhone|iPad|iPod/i.test(navigator.userAgent);

    // On iOS Safari, SpeechRecognition owns the mic directly; avoid conflicting getUserMedia stream
    if (!isIOS) {
      const media = await mic.requestMicrophone();
      if (!media && !supported) {
        setOrbState("error");
        return;
      }
    }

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

    if (supported) {
      startRecognitionTurn();
    } else {
      setOrbState("idle");
    }
  }, [mic, resetInactivityTimeout, setOrbState, startRecognitionTurn]);

  const interruptAndListen = useCallback(() => {
    unlockMobileTTS();
    isSpeakingRef.current = false;
    stopSpeaking();
    if (!activeRef.current) {
      void startVoiceSession();
      return;
    }
    setOrbState("listening");
    startRecognitionTurn();
  }, [setOrbState, startRecognitionTurn, startVoiceSession]);

  useEffect(() => {
    if (mic.muted) {
      setOrbState("muted");
      isSpeakingRef.current = false;
      stopSpeaking();
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
    } else if (isVoiceOpen && activeRef.current) {
      setOrbState("listening");
      startRecognitionTurn();
    }
  }, [mic.muted, isVoiceOpen, setOrbState, startRecognitionTurn]);

  useEffect(() => {
    if (!isVoiceOpen) {
      stopSession();
    }
  }, [isVoiceOpen, stopSession]);

    return {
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
    toggleRecordFallback: async () => {
      unlockMobileTTS();
      if (isRecordingFallback && mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
        setIsRecordingFallback(false);
        return;
      }
      const stream = mic.stream ?? (await mic.requestMicrophone());
      if (!stream || typeof MediaRecorder === "undefined") {
        setOrbState("error");
        return;
      }
      audioChunksRef.current = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      rec.onstop = async () => {
        setOrbState("thinking");
        const blob = new Blob(audioChunksRef.current, { type: rec.mimeType || "audio/webm" });
        const form = new FormData();
        form.append("audio", blob, "voice.webm");
        try {
          const res = await fetch("/api/ai/transcribe", { method: "POST", body: form });
          const data = await res.json();
          if (data.supported && data.text) {
            setLiveTranscript(data.text);
            void sendMessage(data.text, {
              onCompleteText: (reply) => {
                if (speakerEnabled && reply) {
                  isSpeakingRef.current = true;
                  speakText(reply, language, () => setOrbState("speaking"), () => {
                    isSpeakingRef.current = false;
                    setOrbState("idle");
                  });
                }
              },
            });
          } else {
            setLiveTranscript(
              data.message || "Tap any quick chip or type below — Sonu AI will speak aloud."
            );
            setOrbState("idle");
          }
        } catch {
          setOrbState("error");
        }
      };
      mediaRecorderRef.current = rec;
      rec.start();
      setIsRecordingFallback(true);
      setOrbState("listening");
    },
    sendTextFallback: (text: string) => {
      unlockMobileTTS();
      return sendMessage(text, {
        onCompleteText: (reply) => {
          if (speakerEnabled && reply) {
            isSpeakingRef.current = true;
            speakText(
              reply,
              language,
              () => setOrbState("speaking"),
              () => {
                isSpeakingRef.current = false;
                setOrbState(activeRef.current ? "listening" : "idle");
              }
            );
          }
        },
      });
    },
  };
}
