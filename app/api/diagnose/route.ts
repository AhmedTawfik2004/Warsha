import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";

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
- لا تستخدم ماركداون أو نجوم أو هيدرز — بس نص عادي مع줄 فصل بين الأفكار
- لا تستخدم أي رموز تعبيرية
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
- Do not use emojis
- Be honest — if the problem needs a specialist, say so`;

export async function POST(req: NextRequest) {
  try {
    const { messages, lang } = await req.json() as {
      messages: { role: "user" | "model"; text: string }[];
      lang: "ar" | "en";
    };

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured" }, { status: 500 });
    }

    // Build conversation history for Gemini
    const systemPrompt = lang === "ar" ? SYSTEM_PROMPT_AR : SYSTEM_PROMPT_EN;

    // Gemini uses "contents" array with role "user" / "model"
    const contents = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    const body = {
      system_instruction: {
        parts: [{ text: systemPrompt }],
      },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 400,
        topP: 0.9,
      },
      safetySettings: [
        { category: "HARM_CATEGORY_HARASSMENT",        threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_HATE_SPEECH",       threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
      ],
    };

    const res = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Gemini error:", err);
      return NextResponse.json({ error: "Gemini API error" }, { status: res.status });
    }

    const data = await res.json();
    const text: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    if (!text) {
      return NextResponse.json({ error: "Empty response from Gemini" }, { status: 500 });
    }

    return NextResponse.json({ text });
  } catch (err) {
    console.error("Diagnose API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
