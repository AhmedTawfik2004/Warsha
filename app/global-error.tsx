"use client";

export default function GlobalError({
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <main dir="rtl" style={{ minHeight: "100vh", padding: "32px 20px", display: "grid", alignContent: "center", justifyItems: "center", gap: 14, color: "#F0F1EE", background: "#26292B", fontFamily: "system-ui, sans-serif", textAlign: "center" }}>
          <p style={{ margin: 0, color: "#D5B36F", fontWeight: 800, letterSpacing: ".12em" }}>WARSHA / وَرْشة</p>
          <h1 style={{ margin: 0, fontSize: "clamp(28px, 5vw, 42px)" }}>حدث خطأ غير متوقع</h1>
          <p style={{ color: "#CDD1CF", lineHeight: 1.7 }}>Something went wrong while loading the site. Please try again.</p>
          <button type="button" onClick={() => unstable_retry()} style={{ minHeight: 48, padding: "10px 18px", color: "#1D2624", background: "#8AA9A2", border: 0, borderRadius: 4, fontWeight: 700, cursor: "pointer" }}>
            إعادة المحاولة / Try again
          </button>
        </main>
      </body>
    </html>
  );
}
