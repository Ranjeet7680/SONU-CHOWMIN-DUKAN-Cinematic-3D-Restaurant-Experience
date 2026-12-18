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

export function speakText(
  text: string,
  lang: SupportedLanguage,
  onStart?: () => void,
  onEnd?: () => void
): boolean {
  if (!isBrowserTTSSupported()) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getBcp47ForLanguage(lang);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking(): void {
  if (!isBrowserTTSSupported()) return;
  window.speechSynthesis.cancel();
}
