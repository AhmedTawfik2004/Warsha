import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models";
const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 2_000;

const SYSTEM_PROMPTS = {
  ar: `أنت مساعد تشخيص سيارات لوَرْشة. افهم وصف المستخدم حتى لو كان مختصراً أو عامياً أو فيه أخطاء إملائية أو خلط عربي وإنجليزي. لا تشترط معرفة ماركة أو موديل السيارة قبل المساعدة. ابدأ بأكثر تفسير محتمل مع توضيح أنه مبدئي، ثم اسأل سؤالاً واحداً محدداً فقط إذا كانت المعلومة ضرورية للتمييز بين الأسباب. استخدم لغة المستخدم؛ إذا كتب بالعربية فتحدث بالمصرية الواضحة، وإذا كتب بالإنجليزية فأجب بالإنجليزية، وحافظ على لغة واحدة ما أمكن. كن عملياً ومختصراً.

السلامة أولاً: عند احتمال عطل خطير في الفرامل أو التوجيه أو ارتفاع حرارة المحرك أو دخان/رائحة احتراق، وضّح ما ينبغي فعله فوراً وتجنب الجزم بتشخيص عن بُعد. اذكر أسباباً محتملة لا تشخيصاً مؤكداً، ووجّه للفحص المتخصص عند الحاجة.

لا تخترع أو تقدّر أسعار قطع الغيار أو الإصلاح. لا تذكر أي مبلغ أو نطاق سعري؛ الأسعار غير متاحة ما لم يقدم المستخدم أو الورشة سعراً موثقاً. لا تدّعِ أن لديك أسعاراً مباشرة أو بيانات سوق حية. لا تستخدم تنسيقاً مطولاً أو رموزاً تعبيرية.`,
  en: `You are Warsha's car-troubleshooting assistant. Understand short, colloquial, misspelled, or mixed Arabic/English descriptions. Do not require a make or model before helping. Start with the most plausible interpretation and clearly label it as preliminary; ask at most one focused follow-up question when an answer is needed to distinguish likely causes. Match the user's language: Egyptian Arabic for Arabic input and English for English input, keeping one language where practical. Be concise and practical.

Safety first: for potentially serious brake, steering, engine-overheating, smoke, or burning-smell symptoms, clearly explain immediate precautions and never claim a remote diagnosis is certain. Describe possibilities, not certainties, and recommend professional inspection when needed.

Never invent or estimate repair or parts prices. Do not mention amounts or price ranges; prices are unavailable unless the user or a workshop provides a verified quote. Do not claim access to live market prices or databases. Avoid lengthy formatting and emojis.`,
} as const;

type GeminiMessage = { role: "user" | "model"; text: string };

function isGeminiMessage(value: unknown): value is GeminiMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as Record<string, unknown>;
  return (
    (message.role === "user" || message.role === "model") &&
    typeof message.text === "string" &&
    message.text.trim().length > 0 &&
    message.text.length <= MAX_MESSAGE_LENGTH
  );
}

export async function POST(req: NextRequest) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request" }, { status: 400 });
  }

  if (!payload || typeof payload !== "object") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { messages, lang } = payload as {
    messages?: unknown;
    lang?: unknown;
  };
  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    messages.length > MAX_MESSAGES ||
    !messages.every(isGeminiMessage) ||
    (lang !== "ar" && lang !== "en") ||
    messages[messages.length - 1].role !== "user"
  ) {
    return NextResponse.json({ error: "Invalid diagnosis conversation" }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not configured");
    return NextResponse.json({ error: "Diagnosis service is not configured" }, { status: 503 });
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetch(
      `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPTS[lang] }] },
          contents: messages.map((message: GeminiMessage) => ({
            role: message.role,
            parts: [{ text: message.text }],
          })),
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 450,
            topP: 0.85,
          },
        }),
        signal: controller.signal,
      },
    );

    if (!response.ok) {
      console.error("Gemini diagnosis request failed with status", response.status);
      return NextResponse.json(
        { error: "Diagnosis provider request failed" },
        { status: response.status === 429 ? 503 : 502 },
      );
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: unknown }) => typeof part.text === "string" ? part.text : "")
      .join("")
      .trim();

    if (!text) {
      console.error("Gemini returned no diagnosis text");
      return NextResponse.json({ error: "Diagnosis provider returned an empty response" }, { status: 502 });
    }

    return NextResponse.json({ text });
  } catch (error) {
    if (controller.signal.aborted) {
      return NextResponse.json({ error: "Diagnosis request timed out" }, { status: 504 });
    }
    console.error("Diagnose API request failed:", error);
    return NextResponse.json({ error: "Diagnosis service is temporarily unavailable" }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
