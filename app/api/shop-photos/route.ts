import { NextRequest, NextResponse } from "next/server";

const MAX_FILES = 5;
const MAX_FILE_SIZE = 200 * 1024;
const MAX_TOTAL_SIZE = 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_TOTAL_SIZE + 128 * 1024;

const imageSignatures: Record<string, (bytes: Buffer) => boolean> = {
  "image/jpeg": bytes => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  "image/png": bytes => bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  "image/webp": bytes => bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP",
};

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_REQUEST_SIZE) {
    return NextResponse.json({ error: "The upload is too large. Please send up to 5 compressed photos, 200 KB each." }, { status: 413 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch (error) {
    console.error("Shop photo upload form could not be read:", error);
    return NextResponse.json({ error: "The upload could not be read. Please try again." }, { status: 400 });
  }

  const shopName = formData.get("shopName");
  const area = formData.get("area");
  const website = formData.get("website");
  const rawFiles = formData.getAll("photos");

  if (typeof website === "string" && website.trim()) {
    return NextResponse.json({ error: "Photo submission could not be verified." }, { status: 400 });
  }
  if (
    typeof shopName !== "string" || !shopName.trim() || shopName.length > 120 ||
    typeof area !== "string" || !area.trim() || area.length > 120
  ) {
    return NextResponse.json({ error: "A valid shop name and area are required." }, { status: 400 });
  }
  const files = rawFiles.filter((value): value is File => value instanceof File);
  if (files.length < 1 || files.length > MAX_FILES || files.length !== rawFiles.length) {
    return NextResponse.json({ error: "Choose between 1 and 5 photos." }, { status: 400 });
  }

  const totalSize = files.reduce((total, file) => total + file.size, 0);
  if (files.some(file => file.size === 0 || file.size > MAX_FILE_SIZE) || totalSize > MAX_TOTAL_SIZE) {
    return NextResponse.json({ error: "Each photo must be at most 200 KB and the total upload at most 1 MB." }, { status: 413 });
  }

  const attachments: { filename: string; content: string }[] = [];
  for (const [index, file] of files.entries()) {
    const signatureCheck = imageSignatures[file.type];
    if (!signatureCheck) {
      return NextResponse.json({ error: "Use JPG, PNG, or WebP photos only." }, { status: 415 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (!signatureCheck(bytes)) {
      return NextResponse.json({ error: "One of the selected files is not a valid image." }, { status: 415 });
    }

    const extension = file.type === "image/jpeg" ? "jpg" : file.type.slice("image/".length);
    attachments.push({ filename: `shop-photo-${index + 1}.${extension}`, content: bytes.toString("base64") });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error("Shop photo email failed: Resend credentials or verified sender are not configured.");
    return NextResponse.json({ error: "Photo submission is temporarily unavailable." }, { status: 503 });
  }

  const safeShopName = shopName.replace(/[\r\n]/g, " ").trim();
  const safeArea = area.replace(/[\r\n]/g, " ").trim();
  let emailResponse: Response;
  try {
    emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: "Warsha.Finder@gmail.com",
        subject: `Workshop photos: ${safeShopName}`,
        text: `Photos submitted for ${safeShopName} (${safeArea}).`,
        attachments,
      }),
    });
  } catch (error) {
    console.error("Shop photo email request failed:", error);
    return NextResponse.json({ error: "Photos could not be sent right now. Please try again later." }, { status: 502 });
  }

  if (!emailResponse.ok) {
    const responseDetails = await emailResponse.text();
    console.error("Shop photo email provider rejected the request:", responseDetails);
    return NextResponse.json({ error: "Photos could not be sent right now. Please try again later." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
