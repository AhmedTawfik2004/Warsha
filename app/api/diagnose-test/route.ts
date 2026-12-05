import { NextResponse } from "next/server";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ ok: false, reason: "Diagnostic endpoint is disabled." }, { status: 404 });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ ok: false, reason: "GEMINI_API_KEY is not set" }, { status: 500 });
  }

  if (apiKey.length < 20) {
    return NextResponse.json({ ok: false, reason: "Key looks like a placeholder" }, { status: 500 });
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: "Reply with the word WARSHA only." }] }],
          generationConfig: { maxOutputTokens: 10 },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json({ ok: false, status: res.status, reason: "Gemini request failed." }, { status: 502 });
    }

    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "(empty)";
    return NextResponse.json({ ok: true, geminiReply: reply });
  } catch {
    console.error("Gemini diagnostic request failed.");
    return NextResponse.json({ ok: false, reason: "Network error" }, { status: 502 });
  }
}
