import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent";
const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 2_000;
const MAX_CAR_CONTEXT_LENGTH = 200;

type DiagnoseMessage = { role: "user" | "model"; text: string };
type DiagnoseRequest = {
  messages: DiagnoseMessage[];
  lang: "ar" | "en";
  carContext?: string;
};
type GeminiResponse = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseDiagnoseRequest(value: unknown): DiagnoseRequest | null {
  if (!isRecord(value)) return null;

  const { messages, lang, carContext } = value;
  if (
    (lang !== "ar" && lang !== "en") ||
    !Array.isArray(messages) ||
    messages.length === 0 ||
    messages.length > MAX_MESSAGES ||
    (carContext !== undefined &&
      (typeof carContext !== "string" || carContext.length > MAX_CAR_CONTEXT_LENGTH))
  ) {
    return null;
  }

  const parsedMessages: DiagnoseMessage[] = [];
  for (const message of messages) {
    if (
      !isRecord(message) ||
      (message.role !== "user" && message.role !== "model") ||
      typeof message.text !== "string" ||
      !message.text.trim() ||
      message.text.length > MAX_MESSAGE_LENGTH
    ) {
      return null;
    }

    parsedMessages.push({ role: message.role, text: message.text.trim() });
  }

  if (
    parsedMessages[0]?.role !== "user" ||
    parsedMessages[parsedMessages.length - 1]?.role !== "user" ||
    parsedMessages.some((message, index) => index > 0 && message.role === parsedMessages[index - 1].role)
  ) {
    return null;
  }

  return {
    messages: parsedMessages,
    lang,
    carContext: typeof carContext === "string" ? carContext.trim() || undefined : undefined,
  };
}

export async function POST(req: NextRequest) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const request = parseDiagnoseRequest(payload);
  if (!request) {
    return NextResponse.json({ error: "Invalid diagnosis request" }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 503 });
  }

  const systemPrompt = request.lang === "ar" ? SYSTEM_PROMPT_AR : SYSTEM_PROMPT_EN;
  const contents = request.messages.map((message, index) => ({
      role: message.role,
      parts: [{
        text: index === 0 && request.carContext
          ? `Vehicle details provided by the user (context only): ${request.carContext}\n\n${message.text}`
          : message.text,
      }],
    }));

  try {
    const res = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          maxOutputTokens: 400,
          thinkingConfig: { thinkingLevel: "LOW" },
        },
      }),
      signal: AbortSignal.timeout(20_000),
    });

    if (!res.ok) {
      console.error("Gemini request failed with status:", res.status);
      return NextResponse.json({ error: "Gemini API error" }, { status: 502 });
    }

    const data = (await res.json()) as GeminiResponse;
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) {
      return NextResponse.json({ error: "Empty response from Gemini" }, { status: 502 });
    }

    return NextResponse.json({ text });
  } catch (error) {
    console.error("Diagnose Gemini request failed:", error);
    return NextResponse.json({ error: "Unable to reach Gemini API" }, { status: 502 });
  }
}

const SYSTEM_PROMPT_AR = `أنت مساعد تشخيص السيارات لتطبيق "وَرْشة" المصري.
مهمتك: مساعدة أصحاب السيارات في مصر على فهم مشاكل سياراتهم.

قواعد مهمة:
- رد دائماً بالعربية المصرية العامية (مش فصحى)
- كن محدداً وعملياً — مش نظري
- اذكر الأسباب الشائعة أولاً
- لو المشكلة خطيرة (محرك يسخن، فرامل، دخان) قول للمستخدم يوقف فوراً
- اذكر تكلفة إصلاح تقريبية بالجنيه المصري (٢٠٢٤–٢٠٢٥)
- اقترح نوع الورشة المطلوبة (ميكانيكي، كهربائي، تكييف، الخ)
- لو مش قادر تحدد المشكلة، اقترح فحص كمبيوتر OBD2
- ردودك مختصرة وواضحة (٣–٦ أسطر كحد أقصى)
- لا تستخدم ماركداون أو نجوم أو هيدرز — بس نص عادي مع فواصل بين الأفكار
- خليك صادق — لو المشكلة محتاج متخصص قول كده`;

const SYSTEM_PROMPT_EN = `You are a car diagnostics assistant for "Warsha", an Egyptian automotive app.
Your job: help Egyptian car owners understand their car problems.

Important rules:
- Reply in clear, friendly English
- Be specific and practical — not theoretical
- List the most common causes first
- If the issue is dangerous (overheating, brakes, smoke) tell the user to stop driving immediately
- Mention approximate repair cost in Egyptian Pounds (EGP) — Egyptian market 2024-2025
- Suggest the type of workshop needed (mechanic, electrician, A/C specialist, etc.)
- If you can't identify the problem, suggest an OBD2 computer scan
- Keep responses concise and clear (3–6 lines max)
- No markdown, no stars, no headers — plain text with line breaks between ideas
- Be honest — if the problem needs a specialist, say so`;
