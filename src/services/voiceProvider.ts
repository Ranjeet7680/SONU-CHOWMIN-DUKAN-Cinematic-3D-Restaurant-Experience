import type { SupportedLanguage } from "@/services/aiProvider";

export interface LanguageOption {
  id: SupportedLanguage;
  label: string;
  nativeLabel: string;
  bcp47: string;
  speechSupportedHint: boolean;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { id: "hinglish", label: "Hinglish", nativeLabel: "Hinglish", bcp47: "en-IN", speechSupportedHint: true },
  { id: "english", label: "English", nativeLabel: "English", bcp47: "en-IN", speechSupportedHint: true },
  { id: "hindi", label: "Hindi", nativeLabel: "हिन्दी", bcp47: "hi-IN", speechSupportedHint: true },
  { id: "bengali", label: "Bengali", nativeLabel: "বাংলা", bcp47: "bn-IN", speechSupportedHint: true },
  { id: "bhojpuri", label: "Bhojpuri", nativeLabel: "भोजपुरी", bcp47: "hi-IN", speechSupportedHint: true },
  { id: "tamil", label: "Tamil", nativeLabel: "தமிழ்", bcp47: "ta-IN", speechSupportedHint: true },
  { id: "telugu", label: "Telugu", nativeLabel: "తెలుగు", bcp47: "te-IN", speechSupportedHint: true },
  { id: "kannada", label: "Kannada", nativeLabel: "ಕನ್ನಡ", bcp47: "kn-IN", speechSupportedHint: true },
  { id: "marathi", label: "Marathi", nativeLabel: "मराठी", bcp47: "mr-IN", speechSupportedHint: true },
  { id: "punjabi", label: "Punjabi", nativeLabel: "ਪੰਜਾਬੀ", bcp47: "pa-IN", speechSupportedHint: true },
  { id: "gujarati", label: "Gujarati", nativeLabel: "ગુજરાતી", bcp47: "gu-IN", speechSupportedHint: true },
  { id: "odia", label: "Odia", nativeLabel: "ଓଡ଼ିଆ", bcp47: "or-IN", speechSupportedHint: false },
  { id: "urdu", label: "Urdu", nativeLabel: "اردو", bcp47: "ur-IN", speechSupportedHint: true },
  { id: "malayalam", label: "Malayalam", nativeLabel: "മലയാളം", bcp47: "ml-IN", speechSupportedHint: true },
];

export function getBcp47ForLanguage(lang: SupportedLanguage): string {
  return SUPPORTED_LANGUAGES.find((l) => l.id === lang)?.bcp47 ?? "en-IN";
}

export function detectLanguageFromText(text: string): SupportedLanguage {
  if (/[\u0900-\u097F]/.test(text)) return "hindi";
  if (/[\u0980-\u09FF]/.test(text)) return "bengali";
  if (/[\u0B80-\u0BFF]/.test(text)) return "tamil";
  if (/[\u0C00-\u0C7F]/.test(text)) return "telugu";
  if (/[\u0C80-\u0CFF]/.test(text)) return "kannada";
  if (/[\u0A00-\u0A7F]/.test(text)) return "punjabi";
  if (/[\u0A80-\u0AFF]/.test(text)) return "gujarati";
  if (/[\u0B00-\u0B7F]/.test(text)) return "odia";
  if (/[\u0600-\u06FF]/.test(text)) return "urdu";
  if (/[\u0D00-\u0D7F]/.test(text)) return "malayalam";

  const lower = text.toLowerCase();
  if (/\b(ka|ke|ki|hai|karo|dikhao|kitne|bhaiya|chahiye|batao|aaj|kuch|mein|hum|raha)\b/.test(lower)) {
    return "hinglish";
  }
  return "english";
}

export function isBrowserSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function isBrowserTTSSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

let cachedVoices: SpeechSynthesisVoice[] = [];

export function preloadMobileVoices(): void {
  if (!isBrowserTTSSupported()) return;
  const load = () => {
    const v = window.speechSynthesis.getVoices();
    if (v && v.length > 0) cachedVoices = v;
  };
  load();
  window.speechSynthesis.onvoiceschanged = load;
}

export function playVoiceChime(kind: "start" | "ready" = "start"): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(kind === "start" ? 520 : 660, now);
    osc.frequency.exponentialRampToValueAtTime(kind === "start" ? 740 : 880, now + 0.09);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
    window.setTimeout(() => void ctx.close(), 220);
  } catch {
    // Ignore audio context restriction
  }
}

/**
 * Must be called synchronously inside a user tap handler on iOS Safari & Android Chrome
 * so subsequent async speechSynthesis calls are permitted by the browser autoplay policy.
 */
export function unlockMobileTTS(): void {
  preloadMobileVoices();
  playVoiceChime("start");
  if (!isBrowserTTSSupported()) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    u.rate = 2;
    window.speechSynthesis.speak(u);
  } catch {
    // Ignore unlock failures
  }
}

function pickBestVoice(targetLang: string): SpeechSynthesisVoice | null {
  if (!isBrowserTTSSupported()) return null;
  const voices =
    cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const langPrefix = targetLang.split("-")[0].toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ||
    voices.find((v) => v.lang.toLowerCase() === "en-in") ||
    voices.find((v) => v.lang.toLowerCase() === "hi-in") ||
    voices[0] ||
    null
  );
}

let ttsWatchdogTimer: number | null = null;
let ttsKeepAliveTimer: number | null = null;

export function speakText(
  text: string,
  lang: SupportedLanguage,
  onStart?: () => void,
  onEnd?: () => void
): boolean {
  if (!isBrowserTTSSupported()) {
    onEnd?.();
    return false;
  }
  try {
    stopSpeaking();

    const clean = text.replace(/[\u{1F300}-\u{1FAFF}]/gu, "").trim();
    if (!clean) {
      onEnd?.();
      return false;
    }

    const targetBcp = getBcp47ForLanguage(lang);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = targetBcp;
    const voice = pickBestVoice(targetBcp);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      if (ttsWatchdogTimer) {
        window.clearTimeout(ttsWatchdogTimer);
        ttsWatchdogTimer = null;
      }
      if (ttsKeepAliveTimer) {
        window.clearInterval(ttsKeepAliveTimer);
        ttsKeepAliveTimer = null;
      }
      onEnd?.();
    };

    utterance.onstart = () => onStart?.();
    utterance.onend = finishOnce;
    utterance.onerror = finishOnce;

    onStart?.();
    window.speechSynthesis.speak(utterance);

    // Prevent Chrome Android from silently pausing longer utterances
    ttsKeepAliveTimer = window.setInterval(() => {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }, 8000);

    const estimatedMs = Math.min(18000, Math.max(3500, clean.length * 85));
    ttsWatchdogTimer = window.setTimeout(finishOnce, estimatedMs);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

export function stopSpeaking(): void {
  if (ttsWatchdogTimer) {
    window.clearTimeout(ttsWatchdogTimer);
    ttsWatchdogTimer = null;
  }
  if (ttsKeepAliveTimer) {
    window.clearInterval(ttsKeepAliveTimer);
    ttsKeepAliveTimer = null;
  }
  if (!isBrowserTTSSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}
