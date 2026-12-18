"use client";

import { Globe } from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@/services/voiceProvider";
import type { SupportedLanguage } from "@/services/aiProvider";

interface LanguageSelectorProps {
  value: SupportedLanguage;
  onChange: (lang: SupportedLanguage) => void;
  light?: boolean;
}

export function LanguageSelector({
  value,
  onChange,
  light = false,
}: LanguageSelectorProps) {
  return (
    <label className="inline-flex items-center gap-1.5 border border-[#D4AF37]/35 px-2.5 py-1 text-xs">
      <Globe className="h-3.5 w-3.5 text-[#D4AF37]" />
      <span className="sr-only">Conversation Language</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SupportedLanguage)}
        aria-label="Select conversation language"
        className={`bg-transparent text-xs font-medium focus:outline-none ${
          light ? "text-[#061426]" : "text-[#FFF5DF]"
        }`}
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option
            key={lang.id}
            value={lang.id}
            className="bg-[#061426] text-[#FFF5DF]"
          >
            {lang.label} ({lang.nativeLabel})
          </option>
        ))}
      </select>
    </label>
  );
}
