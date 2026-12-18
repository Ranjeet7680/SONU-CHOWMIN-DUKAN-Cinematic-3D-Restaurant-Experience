import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/services/rateLimiter";
import { buildVerifiedSystemPrompt } from "@/services/knowledgeBase";

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`rt:${clientIp}`, 12, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded for voice sessions." },
      { status: 429 }
    );
  }

  const apiKey = process.env.AI_API_KEY?.trim();
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase();

  if (!apiKey || !provider || provider === "demo") {
    return NextResponse.json({
      mode: "demo",
      message:
        "AI_API_KEY not configured on server. Using browser SpeechRecognition & SpeechSynthesis demo voice mode.",
    });
  }

  try {
    const realtimeModel =
      process.env.AI_REALTIME_MODEL?.trim() || "gpt-4o-realtime-preview";
    const voice = process.env.AI_VOICE?.trim() || "alloy";

    const res = await fetch("https://api.openai.com/v1/realtime/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: realtimeModel,
        voice,
        instructions: buildVerifiedSystemPrompt(),
      }),
    });

    if (!res.ok) {
      return NextResponse.json({
        mode: "demo",
        message: "Live realtime provider unavailable; falling back to demo voice mode.",
      });
    }

    const session = await res.json();
    return NextResponse.json({
      mode: "live",
      clientSecret: session?.client_secret?.value ?? null,
      expiresAt: session?.client_secret?.expires_at ?? null,
      model: realtimeModel,
    });
  } catch {
    return NextResponse.json({
      mode: "demo",
      message: "Realtime session fallback to demo voice mode.",
    });
  }
}
