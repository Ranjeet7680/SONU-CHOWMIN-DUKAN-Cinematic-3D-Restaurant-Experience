"use client";

import type { AIMessageItem } from "@/store/aiStore";

export function LiveTranscript({
  liveTranscript,
  messages,
}: {
  liveTranscript: string;
  messages: AIMessageItem[];
}) {
  const latestMessages = messages.slice(-3);

  return (
    <div
      aria-live="polite"
      className="mx-auto w-full max-w-xl space-y-2 border border-[#D4AF37]/25 bg-[#061426]/80 p-4 text-center backdrop-blur-md"
    >
      {liveTranscript ? (
        <p className="font-serif text-lg italic text-[#FFD166]">
          “{liveTranscript}”
        </p>
      ) : (
        latestMessages.map((m) => (
          <p
            key={m.id}
            className={`text-sm ${
              m.role === "user" ? "text-[#B8BDC7]" : "font-medium text-[#FFF5DF]"
            }`}
          >
            {m.role === "user" ? "You: " : "Sonu AI: "}
            {m.content}
          </p>
        ))
      )}
    </div>
  );
}
