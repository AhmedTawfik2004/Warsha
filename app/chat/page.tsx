"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "../components/Navbar";
import ShopMark from "../components/ShopMark";
import useDirectoryShops from "../lib/useDirectoryShops";
import { CATEGORIES, t, type Lang } from "../lib/translations";

function useThemeAndLang() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [lang, setLang] = useState<Lang>("ar");
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const savedTheme = (localStorage.getItem("warsha-theme") as "dark" | "light") || "dark";
    const savedLang  = (localStorage.getItem("warsha-lang")  as Lang) || "ar";
    setTheme(savedTheme); setLang(savedLang); setMounted(true);
  }, []);
  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next); localStorage.setItem("warsha-theme", next);
    document.documentElement.setAttribute("data-theme", next);
  }, [theme]);
  const toggleLang = useCallback(() => {
    const next: Lang = lang === "ar" ? "en" : "ar";
    setLang(next); localStorage.setItem("warsha-lang", next);
    document.documentElement.setAttribute("lang", next);
    document.documentElement.setAttribute("dir", next === "ar" ? "rtl" : "ltr");
  }, [lang]);
  return { theme, lang, toggleTheme, toggleLang, mounted };
}

function whatsappUrl(phone: string | null): string {
  if (!phone) return "https://wa.me/";
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.startsWith("0")
    ? "20" + digits.slice(1)
    : digits.startsWith("20")
    ? digits
    : "20" + digits;
  return `https://wa.me/${normalized}`;
}

const WA_SVG = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const WA_SVG_SM = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

function ChatInner() {
  const { theme, lang, toggleTheme, toggleLang, mounted } = useThemeAndLang();
  const searchParams = useSearchParams();
  const shopId = searchParams.get("shop");
  const requestedSource = searchParams.get("source");
  const { shops, isLoading: shopsLoading } = useDirectoryShops();
  const shop = shopId ? shops.find(s => String(s.id) === shopId && (!requestedSource || s.source === requestedSource)) : null;
  const dir = lang === "ar" ? "rtl" : "ltr";
  const isDark = theme === "dark";

  const bg      = isDark ? "var(--bg)" : "#FAF7F2";
  const surface = isDark ? "var(--bg-card)" : "#ffffff";
  const border  = isDark ? "var(--border)" : "rgba(0,0,0,.08)";
  const textPri = isDark ? "var(--text-primary)" : "#111110";
  const textSec = isDark ? "var(--text-secondary)" : "rgba(0,0,0,.45)";

  // Auto-open WhatsApp after 1.5 s when a specific shop is targeted
  useEffect(() => {
    if (!mounted || !shop) return;
    const timer = setTimeout(() => {
      window.open(whatsappUrl(shop.phone), "_blank");
    }, 1500);
    return () => clearTimeout(timer);
  }, [mounted, shop]);

  if (!mounted) return null;

  if (shopId && !shop && shopsLoading) {
    return <div style={{ minHeight:"100vh", display:"grid", placeItems:"center", background:bg, color:textSec }}>
      {lang === "ar" ? "جارٍ تحميل الورشة..." : "Loading workshop..."}
    </div>;
  }

  /* ── Single shop redirect view ── */
  if (shop) {
    const cat = CATEGORIES.find(c => c.id === shop.category);
    return (
      <div
        dir={dir}
        style={{
          minHeight: "100vh",
          background: bg,
          color: textPri,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        <Navbar lang={lang} theme={theme} onToggleLang={toggleLang} onToggleTheme={toggleTheme} />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "calc(100vh - 60px)",
            padding: 24,
          }}
        >
          <div
            style={{
              background: surface,
              border: `1px solid ${border}`,
              borderRadius: 24,
              padding: "40px 32px",
              maxWidth: 420,
              width: "100%",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
              boxShadow: isDark
                ? "0 24px 60px rgba(0,0,0,.4)"
                : "0 12px 40px rgba(0,0,0,.08)",
            }}
          >
            {/* WhatsApp circle icon */}
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: "50%",
                background: "#25D366",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 8px 24px rgba(37,211,102,.4)",
              }}
            >
              {WA_SVG}
            </div>

            {/* Shop info */}
            <div>
              {cat && (
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: cat.accent,
                    marginBottom: 6,
                    letterSpacing: ".04em",
                    textTransform: "uppercase",
                  }}
                >
                  {lang === "ar" ? cat.ar : cat.en}
                </div>
              )}
              <h2
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: textPri,
                  margin: "0 0 6px",
                  lineHeight: 1.2,
                }}
              >
                {shop.name}
              </h2>
              <p style={{ fontSize: 13, color: textSec, margin: 0 }}>
                 {shop.area[lang]}
              </p>
            </div>

            {/* Status text */}
            <p style={{ fontSize: 14, color: textSec, lineHeight: 1.65, margin: 0 }}>
              {lang === "ar"
                ? "بيتم تحويلك لواتساب الورشة تلقائياً..."
                : "Opening WhatsApp for this workshop automatically…"}
            </p>

            {/* Animated dots */}
            <div style={{ display: "flex", gap: 7 }}>
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: "50%",
                    background: "#25D366",
                    animation: `waBounce 1s ease-in-out ${i * 0.2}s infinite`,
                  }}
                />
              ))}
            </div>

            {/* Primary WhatsApp button */}
            <a
              href={whatsappUrl(shop.phone)}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                width: "100%",
                padding: "15px 0",
                borderRadius: 14,
                background: "#25D366",
                color: "#fff",
                fontWeight: 800,
                textDecoration: "none",
                boxShadow: "0 4px 20px rgba(37,211,102,.35)",
                transition: "opacity .15s",
              }}
              onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.opacity = "0.88")}
              onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.opacity = "1")}
            >
              {WA_SVG}
              {lang === "ar" ? "فتح واتساب" : "Open WhatsApp"}
            </a>

            {/* Call button */}
            <a
              href={`tel:${shop.phone}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                width: "100%",
                padding: "13px 0",
                borderRadius: 14,
                background: "transparent",
                border: `1px solid ${border}`,
                color: textSec,
                fontWeight: 600,
                fontSize: 14,
                textDecoration: "none",
                transition: "border-color .15s",
              }}
              onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.borderColor = "#25D366")}
              onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.borderColor = border)}
            >
               {lang === "ar" ? "اتصال مباشر" : "Call directly"} — {shop.phone}
            </a>

            {/* Tags */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
              {shop.tags[lang].map(tag => (
                <span
                  key={tag}
                  style={{
                    fontSize: 11,
                    padding: "4px 10px",
                    borderRadius: 99,
                    background: isDark ? "rgba(37,211,102,.08)" : "rgba(37,211,102,.07)",
                    color: "#25D366",
                    border: "1px solid rgba(37,211,102,.2)",
                    fontWeight: 600,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>

            <Link
              href="/workshops"
              style={{ fontSize: 13, color: textSec, textDecoration: "none" }}
              onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.color = textPri)}
              onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.color = textSec)}
            >
              {lang === "ar" ? "← العودة للورش" : "← Back to workshops"}
            </Link>
          </div>
        </div>

        <style>{`
          @keyframes waBounce {
            0%, 60%, 100% { transform: translateY(0); }
            30% { transform: translateY(-9px); }
          }
        `}</style>
      </div>
    );
  }

  /* ── All workshops list view ── */
  return (
    <div
      dir={dir}
      style={{
        minHeight: "100vh",
        background: bg,
        color: textPri,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <Navbar lang={lang} theme={theme} onToggleLang={toggleLang} onToggleTheme={toggleTheme} />

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "32px 16px 100px" }}>
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 14px",
              borderRadius: 99,
              background: "rgba(37,211,102,.1)",
              border: "1px solid rgba(37,211,102,.2)",
              marginBottom: 12,
            }}
          >
            {WA_SVG_SM}
            <span style={{ fontSize: 12, fontWeight: 700, color: "#25D366" }}>WhatsApp</span>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: textPri, margin: "0 0 6px" }}>
            {lang === "ar" ? "تواصل مع الورش عبر واتساب" : "Contact Workshops on WhatsApp"}
          </h1>
          <p style={{ fontSize: 14, color: textSec, margin: 0 }}>
            {lang === "ar"
              ? "اختار الورشة وهنفتحلك واتساب بيها مباشرة"
              : "Pick a workshop — we'll open WhatsApp for you instantly"}
          </p>
        </div>

        {/* Workshop list */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {shops.map(s => {
            const cat = CATEGORIES.find(c => c.id === s.category);
            return (
              <div
                key={s.directoryKey}
                style={{
                  background: surface,
                  border: `1px solid ${border}`,
                  borderRadius: 14,
                  padding: "14px 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  transition: "box-shadow .15s",
                }}
                onMouseEnter={e =>
                  ((e.currentTarget as HTMLDivElement).style.boxShadow = isDark
                    ? "0 4px 20px rgba(0,0,0,.3)"
                    : "0 4px 16px rgba(0,0,0,.08)")
                }
                onMouseLeave={e =>
                  ((e.currentTarget as HTMLDivElement).style.boxShadow = "none")
                }
              >
                <ShopMark name={s.name} accent={cat?.accent ?? "#8AA9A2"} logoUrl={s.logo_url} size={44} />

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: textPri,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {s.name}
                  </div>
                  <div style={{ fontSize: 12, color: textSec, marginTop: 2 }}>
                     {s.area[lang]}{" "}
                    <span style={{ marginInline: 4 }}>·</span>
                     <span style={{ color: "#F59E0B", fontWeight: 700 }}>{s.rating}</span>
                  </div>
                </div>

                {/* Buttons */}
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  <a
                    href={`tel:${s.phone}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: isDark ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.04)",
                      border: `1px solid ${border}`,
                      fontSize: 12,
                      fontWeight: 700,
                      color: "var(--text-primary)",
                      textDecoration: "none",
                      flexShrink: 0,
                    }}
                    title={s.phone ?? undefined}
                  >
                    {lang === "ar" ? "اتصال" : "Call"}
                  </a>
                  <a
                    href={whatsappUrl(s.phone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "0 14px",
                      height: 38,
                      borderRadius: 10,
                      background: "#25D366",
                      color: "#fff",
                      fontSize: 13,
                      fontWeight: 700,
                      textDecoration: "none",
                      flexShrink: 0,
                      transition: "opacity .15s",
                    }}
                    onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.opacity = "0.88")}
                    onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.opacity = "1")}
                  >
                    {WA_SVG_SM}
                    {lang === "ar" ? "واتساب" : "WhatsApp"}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={null}>
      <ChatInner />
    </Suspense>
  );
}
