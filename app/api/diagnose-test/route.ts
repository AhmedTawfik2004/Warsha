import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const GEMINI_MODEL = "gemini-4-hydrogen";
const GEMINI_API_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export const runtime = "nodejs";

function isAuthorized(req: NextRequest, expectedToken: string) {
  const authorization = req.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return false;

  const provided = Buffer.from(authorization.slice("Bearer ".length));
  const expected = Buffer.from(expectedToken);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export async function GET(req: NextRequest) {
  const testToken = process.env.DIAGNOSE_TEST_TOKEN;
  if (!testToken) {
    return NextResponse.json({ ok: false, reason: "Diagnostic endpoint is disabled" }, { status: 404 });
  }

  if (!isAuthorized(req, testToken)) {
    return NextResponse.json({ ok: false, reason: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ ok: false, reason: "GEMINI_API_KEY is not configured" }, { status: 503 });
  }

  try {
    const res = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: "Reply with the word WARSHA only." }] }],
        generationConfig: {
          maxOutputTokens: 64,
          thinkingConfig: { thinkingLevel: "LOW" },
        },
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      console.error("Gemini diagnostic ping failed with status:", res.status);
      return NextResponse.json({ ok: false, reason: "Gemini API ping failed" }, { status: 502 });
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      return NextResponse.json({ ok: false, reason: "Gemini returned an empty response" }, { status: 502 });
    }

    return NextResponse.json({ ok: true, model: GEMINI_MODEL });
  } catch (error) {
    console.error("Gemini diagnostic ping failed:", error);
    return NextResponse.json({ ok: false, reason: "Unable to reach Gemini API" }, { status: 502 });
  }
}
