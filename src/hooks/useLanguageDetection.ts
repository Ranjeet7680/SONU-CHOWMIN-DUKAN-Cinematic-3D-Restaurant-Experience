"use client";

import { useCallback } from "react";
import { useAIStore } from "@/store/aiStore";
import { detectLanguageFromText } from "@/services/voiceProvider";
import type { SupportedLanguage } from "@/services/aiProvider";

export function useLanguageDetection() {
  const language = useAIStore((s) => s.language);
  const setLanguage = useAIStore((s) => s.setLanguage);

  const detectAndSync = useCallback(
    (text: string): SupportedLanguage => {
      const detected = detectLanguageFromText(text);
      // Only auto-switch when strong script or Hinglish cue differs from default
      if (detected !== "english" || language === "english") {
        if (detected !== language && (detected !== "english" || !/[a-z]/i.test(text))) {
          setLanguage(detected);
        }
      }
      return detected;
    },
    [language, setLanguage]
  );

  return { language, setLanguage, detectAndSync };
}
