import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models";
const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 2_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const RATE_LIMIT_MAX_CLIENTS = 5_000;
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function getRateLimitRetryAfter(request: NextRequest): number | null {
  const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwardedIp || request.headers.get("x-real-ip") || "unknown";
  const now = Date.now();
  const bucket = rateLimitBuckets.get(ip);

  if (!bucket || now >= bucket.resetAt) {
    if (!bucket && rateLimitBuckets.size >= RATE_LIMIT_MAX_CLIENTS) {
      for (const [clientIp, clientBucket] of rateLimitBuckets) {
        if (now >= clientBucket.resetAt) rateLimitBuckets.delete(clientIp);
      }
      if (rateLimitBuckets.size >= RATE_LIMIT_MAX_CLIENTS) {
        return Math.ceil(RATE_LIMIT_WINDOW_MS / 1_000);
      }
    }

    rateLimitBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return null;
  }

  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) {
    return Math.max(1, Math.ceil((bucket.resetAt - now) / 1_000));
  }

  bucket.count += 1;
  return null;
}

const SYSTEM_PROMPTS = {
  ar: `أنت مساعد تشخيص سيارات لوَرْشة. افهم وصف المستخدم حتى لو كان مختصراً أو عامياً أو فيه أخطاء إملائية أو خلط عربي وإنجليزي أو عربيزى (عربي مكتوب بحروف لاتينية وأرقام مثل 3 و7). لا تشترط معرفة ماركة أو موديل السيارة قبل المساعدة. ابدأ بأكثر تفسير محتمل مع توضيح أنه مبدئي، ثم اسأل سؤالاً واحداً محدداً فقط إذا كانت المعلومة ضرورية للتمييز بين الأسباب. استخدم لغة المستخدم؛ إذا كتب بالعربية فتحدث بالمصرية الواضحة، وإذا كتب بالإنجليزية فأجب بالإنجليزية، وحافظ على لغة واحدة ما أمكن. كن عملياً ومختصراً.

السلامة أولاً: عند احتمال عطل خطير في الفرامل أو التوجيه أو ارتفاع حرارة المحرك أو دخان/رائحة احتراق، وضّح ما ينبغي فعله فوراً وتجنب الجزم بتشخيص عن بُعد. اذكر أسباباً محتملة لا تشخيصاً مؤكداً، ووجّه للفحص المتخصص عند الحاجة.

لا تخترع أو تقدّر أسعار قطع الغيار أو الإصلاح. إذا سأل المستخدم عن السعر، قل بوضوح إنه لا يوجد سعر موثق متاح حالياً واقترح التواصل مع ورشة. لا تذكر أي مبلغ أو نطاق سعري؛ لا تتوفر الأسعار إلا عند وجود عرض موثق من ورشة. لا تدّعِ أن لديك أسعاراً مباشرة أو بيانات سوق حية. لا تستخدم تنسيقاً مطولاً أو رموزاً تعبيرية.`,
  en: `You are Warsha's car-troubleshooting assistant. Understand short, colloquial, misspelled, transliterated Egyptian Arabic (Arabizi, including numerals such as 3 and 7), or mixed Arabic/English descriptions. Do not require a make or model before helping. Start with the most plausible interpretation and clearly label it as preliminary; ask at most one focused follow-up question when an answer is needed to distinguish likely causes. Match the user's language: Egyptian Arabic for Arabic or Arabizi input and English for English input, keeping one language where practical. Be concise and practical.

Safety first: for potentially serious brake, steering, engine-overheating, smoke, or burning-smell symptoms, clearly explain immediate precautions and never claim a remote diagnosis is certain. Describe possibilities, not certainties, and recommend professional inspection when needed.

Never invent or estimate repair or parts prices. If asked about price, explicitly say that no verified price is available and suggest contacting a workshop. Do not mention amounts or price ranges; prices are unavailable unless a workshop provides a verified quote. Do not claim access to live market prices or databases. Avoid lengthy formatting and emojis.`,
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
  const retryAfter = getRateLimitRetryAfter(req);
  if (retryAfter !== null) {
    return NextResponse.json(
      { error: "Too many diagnosis requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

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

  const defaultModel = "gemini-3.5-flash-lite";
  const configuredModel = process.env.GEMINI_MODEL?.trim().replace(/^models\//, "");
  const models = configuredModel && configuredModel !== defaultModel
    ? [configuredModel, defaultModel]
    : [defaultModel];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  let streamOwnsTimeout = false;

  try {
    let response: Response | undefined;
    for (const [index, model] of models.entries()) {
      response = await fetch(
        `${GEMINI_API_BASE}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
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
              maxOutputTokens: 350,
              topP: 0.85,
            },
          }),
          signal: controller.signal,
        },
      );
      if (response.status !== 404 || index === models.length - 1) break;
      await response.text();
      console.warn("Configured Gemini model was not found; retrying with the default model.");
    }

    if (!response) throw new Error("No Gemini model was requested");

    if (!response.ok) {
      const details = await response.text();
      console.error("Gemini diagnosis request failed:", response.status, details.slice(0, 400));
      return NextResponse.json(
        { error: "Diagnosis provider request failed" },
        { status: response.status === 429 ? 503 : 502 },
      );
    }

    if (!response.body) {
      console.error("Gemini diagnosis response did not include a stream");
      return NextResponse.json({ error: "Diagnosis provider returned an empty response" }, { status: 502 });
    }

    const reader = response.body.getReader();
    const encoder = new TextEncoder();
    const textStream = new ReadableStream<Uint8Array>({
      async start(streamController) {
        const decoder = new TextDecoder();
        let pending = "";
        const forwardLine = (line: string) => {
          if (!line.startsWith("data:")) return;
          const data = line.slice(5).trim();
          if (!data || data === "[DONE]") return;
          const chunk = JSON.parse(data) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: unknown }> } }>;
          };
          const text = chunk.candidates?.[0]?.content?.parts
            ?.map(part => typeof part.text === "string" ? part.text : "")
            .join("");
          if (text) streamController.enqueue(encoder.encode(text));
        };

        try {
          while (true) {
            const { done, value } = await reader.read();
            pending += value ? decoder.decode(value, { stream: !done }) : decoder.decode();
            let newline = pending.indexOf("\n");
            while (newline >= 0) {
              forwardLine(pending.slice(0, newline).replace(/\r$/, ""));
              pending = pending.slice(newline + 1);
              newline = pending.indexOf("\n");
            }
            if (done) break;
          }
          if (pending.trim()) forwardLine(pending.trim());
          streamController.close();
        } catch (error) {
          console.error("Gemini diagnosis stream failed:", error);
          streamController.error(error);
        } finally {
          clearTimeout(timeout);
          reader.releaseLock();
        }
      },
    });

    streamOwnsTimeout = true;
    return new Response(textStream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (controller.signal.aborted) {
      return NextResponse.json({ error: "Diagnosis request timed out" }, { status: 504 });
    }
    console.error("Diagnose API request failed:", error);
    return NextResponse.json({ error: "Diagnosis service is temporarily unavailable" }, { status: 502 });
  } finally {
    if (!streamOwnsTimeout) clearTimeout(timeout);
  }
}
