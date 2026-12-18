import { NextRequest } from "next/server";
import { z } from "zod";
import { checkRateLimit, sanitizeUserPrompt } from "@/services/rateLimiter";
import { runLocalDemoAssistant, type SupportedLanguage } from "@/services/aiProvider";
import { buildVerifiedSystemPrompt } from "@/services/knowledgeBase";
import type { CartItem } from "@/utils/pricing";

const ChatRequestSchema = z.object({
  message: z.string().min(1).max(600),
  language: z.string().optional(),
  cart: z
    .array(
      z.object({
        key: z.string(),
        itemId: z.string(),
        name: z.string(),
        portionKey: z.enum(["half", "full", "single"]),
        portionLabel: z.string(),
        unitPrice: z.number(),
        quantity: z.number(),
        imagePath: z.string(),
      })
    )
    .optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(1000),
      })
    )
    .max(12)
    .optional(),
});

function createSseStream(
  text: string,
  meta: Record<string, unknown>
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const words = text.split(/(\s+)/);

  return new ReadableStream({
    async start(controller) {
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: "meta", ...meta })}\n\n`)
      );
      for (const chunk of words) {
        if (!chunk) continue;
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "token", token: chunk })}\n\n`)
        );
        await new Promise((r) => setTimeout(r, 14));
      }
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
      controller.close();
    },
  });
}

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(clientIp, 35, 60_000);
  if (!rate.allowed) {
    return new Response(
      JSON.stringify({ error: "Too many requests. Please wait a moment." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const parsed = ChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: "Invalid request parameters" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const cleanMessage = sanitizeUserPrompt(parsed.data.message);
  const cart = (parsed.data.cart ?? []) as CartItem[];
  const language = (parsed.data.language ?? "hinglish") as SupportedLanguage;

  const apiKey = process.env.AI_API_KEY?.trim();
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase();

  // Live OpenAI-compatible API path when server credentials are explicitly configured
  if (apiKey && provider && provider !== "demo") {
    try {
      const model = process.env.AI_TEXT_MODEL?.trim() || "gpt-4o-mini";
      const systemPrompt = buildVerifiedSystemPrompt();
      const historyMsgs = (parsed.data.history ?? []).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          messages: [
            { role: "system", content: systemPrompt },
            ...historyMsgs,
            { role: "user", content: cleanMessage },
          ],
        }),
      });

      if (upstream.ok) {
        const json = await upstream.json();
        const liveText: string =
          json?.choices?.[0]?.message?.content?.trim() ||
          "Namaste! How can I help with your order?";
        const localHelpers = runLocalDemoAssistant(cleanMessage, cart, language);

        return new Response(
          createSseStream(liveText, {
            mode: "live",
            recommendedItems: localHelpers.recommendedItems,
            actions: localHelpers.actions,
            showHumanSupport: localHelpers.showHumanSupport,
            showOrderSummary: localHelpers.showOrderSummary,
            requiresConfirmation: localHelpers.requiresConfirmation,
          }),
          {
            headers: {
              "Content-Type": "text/event-stream; charset=utf-8",
              "Cache-Control": "no-cache, no-transform",
            },
          }
        );
      }
    } catch {
      // Fall back gracefully to verified Demo Engine if upstream fails
    }
  }

  // Transparent Demo Mode grounded strictly in MENU_ITEMS and RESTAURANT data
  const demoReply = runLocalDemoAssistant(cleanMessage, cart, language);
  return new Response(
    createSseStream(demoReply.text, {
      mode: "demo",
      recommendedItems: demoReply.recommendedItems,
      actions: demoReply.actions,
      showHumanSupport: demoReply.showHumanSupport,
      showOrderSummary: demoReply.showOrderSummary,
      requiresConfirmation: demoReply.requiresConfirmation,
    }),
    {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    }
  );
}
