"use client";

import { useEffect } from "react";
import { useAIStore } from "@/store/aiStore";
import { useCartStore } from "@/store/cartStore";
import { FloatingAIOrb } from "@/components/ai/FloatingAIOrb";
import { AIChatWindow } from "@/components/ai/AIChatWindow";
import { VoiceConversation } from "@/components/ai/VoiceConversation";

export function SonuAssistant() {
  const pending3DCommand = useAIStore((s) => s.pending3DCommand);
  const openViewer = useCartStore((s) => s.openViewer);

  useEffect(() => {
    if (!pending3DCommand) return;
    if (
      (pending3DCommand.type === "show_3d" ||
        pending3DCommand.type === "rotate_3d") &&
      pending3DCommand.productId
    ) {
      openViewer(pending3DCommand.productId);
    }
  }, [pending3DCommand, openViewer]);

  return (
    <>
      <FloatingAIOrb />
      <AIChatWindow />
      <VoiceConversation />
    </>
  );
}
