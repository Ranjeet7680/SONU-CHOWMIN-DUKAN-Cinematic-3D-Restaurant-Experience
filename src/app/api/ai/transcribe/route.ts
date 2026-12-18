import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/services/rateLimiter";

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`stt:${clientIp}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded for voice transcription." },
      { status: 429 }
    );
  }

  const apiKey = process.env.AI_API_KEY?.trim();
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase();

  if (!apiKey || !provider || provider === "demo") {
    return NextResponse.json({
      mode: "demo",
      supported: false,
      message:
        "Server speech-to-text requires AI_API_KEY. Use Chrome/Safari voice recognition or tap quick voice prompts.",
    });
  }

  try {
    const formData = await req.formData();
    const audio = formData.get("audio");
    if (!(audio instanceof Blob) || audio.size === 0 || audio.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Invalid audio payload" },
        { status: 400 }
      );
    }

    const upstreamForm = new FormData();
    upstreamForm.append("file", audio, "voice.webm");
    upstreamForm.append("model", "whisper-1");

    const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: upstreamForm,
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Transcription service error" },
        { status: 502 }
      );
    }

    const json = await res.json();
    return NextResponse.json({
      mode: "live",
      supported: true,
      text: typeof json.text === "string" ? json.text.trim() : "",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process audio" },
      { status: 500 }
    );
  }
}
