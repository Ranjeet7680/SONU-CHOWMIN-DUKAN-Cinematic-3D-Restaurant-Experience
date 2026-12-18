"use client";

import { Plus, Trash2, MessageSquare } from "lucide-react";
import type { ConversationSession } from "@/store/aiStore";

interface ConversationHistoryProps {
  sessions: ConversationSession[];
  activeId: string;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  light?: boolean;
}

export function ConversationHistory({
  sessions,
  activeId,
  onSelect,
  onNew,
  onDelete,
  onClearAll,
  light = false,
}: ConversationHistoryProps) {
  return (
    <div
      className={`flex h-full flex-col border-r p-3 ${
        light
          ? "border-[#D4AF37]/30 bg-[#FFF8EB] text-[#061426]"
          : "border-[#D4AF37]/20 bg-[#03070D] text-[#FFF5DF]"
      }`}
    >
      <button
        type="button"
        onClick={onNew}
        className="flex items-center justify-center gap-1.5 border border-[#D4AF37] bg-[#D4AF37] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#03070D]"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>New Chat</span>
      </button>

      <ul className="mt-3 flex-1 space-y-1.5 overflow-y-auto">
        {sessions.map((s) => {
          const active = s.id === activeId;
          return (
            <li
              key={s.id}
              className={`flex items-center justify-between gap-1 border px-2.5 py-2 text-xs ${
                active
                  ? "border-[#FFD166] bg-[#D4AF37]/15 font-semibold"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                <span className="truncate">{s.title}</span>
              </button>
              <button
                type="button"
                aria-label={`Delete conversation ${s.title}`}
                onClick={() => onDelete(s.id)}
                className="p-1 opacity-60 hover:text-rose-400 hover:opacity-100"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={onClearAll}
        className="mt-3 border border-rose-400/40 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-400 hover:bg-rose-500/10"
      >
        Delete All History
      </button>
    </div>
  );
}
