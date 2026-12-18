"use client";

import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  MessageSquare,
  PhoneOff,
} from "lucide-react";

interface VoiceControlsProps {
  micGranted: boolean;
  muted: boolean;
  speakerEnabled: boolean;
  onStartMic: () => void;
  onToggleMute: () => void;
  onToggleSpeaker: () => void;
  onSwitchToChat: () => void;
  onEnd: () => void;
}

export function VoiceControls({
  micGranted,
  muted,
  speakerEnabled,
  onStartMic,
  onToggleMute,
  onToggleSpeaker,
  onSwitchToChat,
  onEnd,
}: VoiceControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {!micGranted ? (
        <button
          type="button"
          onClick={onStartMic}
          className="inline-flex items-center gap-2 border border-[#D4AF37] bg-[#D4AF37] px-5 py-3 text-xs font-bold uppercase tracking-widest text-[#03070D]"
        >
          <Mic className="h-4 w-4" />
          <span>Allow Microphone</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? "Unmute microphone" : "Mute microphone"}
          className={`flex h-12 w-12 items-center justify-center rounded-full border transition ${
            muted
              ? "border-rose-400 bg-rose-500/20 text-rose-300"
              : "border-[#D4AF37] bg-[#D4AF37] text-[#03070D]"
          }`}
        >
          {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>
      )}

      <button
        type="button"
        onClick={onToggleSpeaker}
        aria-label={speakerEnabled ? "Mute AI speaker" : "Unmute AI speaker"}
        className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#061426] text-[#FFF5DF] hover:border-[#FFD166]"
      >
        {speakerEnabled ? (
          <Volume2 className="h-5 w-5 text-[#FFD166]" />
        ) : (
          <VolumeX className="h-5 w-5 text-[#B8BDC7]" />
        )}
      </button>

      <button
        type="button"
        onClick={onSwitchToChat}
        aria-label="Switch to text chat"
        className="flex h-12 items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#061426] px-4 text-xs font-semibold uppercase tracking-wider text-[#FFF5DF] hover:border-[#FFD166]"
      >
        <MessageSquare className="h-4 w-4 text-[#D4AF37]" />
        <span className="hidden sm:inline">Text Chat</span>
      </button>

      <button
        type="button"
        onClick={onEnd}
        aria-label="End voice conversation"
        className="flex h-12 items-center gap-2 rounded-full border border-rose-500/60 bg-rose-600 px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-rose-500"
      >
        <PhoneOff className="h-4 w-4" />
        <span>End</span>
      </button>
    </div>
  );
}
