"use client";

import { useState, useEffect, useCallback, type CSSProperties, type FormEvent } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";
import ShopMark from "../components/ShopMark";
import useDirectoryShops, { getDirectoryShopHref } from "../lib/useDirectoryShops";
import { t, CATEGORIES, type Lang } from "../lib/translations";
import { createClient } from "../lib/supabase";

function useThemeAndLang() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [lang, setLang] = useState<Lang>("ar");
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const savedTheme = (localStorage.getItem("warsha-theme") as "dark" | "light") || "dark";
    const savedLang = (localStorage.getItem("warsha-lang") as Lang) || "ar";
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

function hexRgb(hex: string) {
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return r ? `${parseInt(r[1],16)},${parseInt(r[2],16)},${parseInt(r[3],16)}` : "45,106,111";
}

const BENEFITS = {
  ar: [
    { title: "ظهور أمام آلاف العملاء", body: "عملاء بيدوروا على نفس خدمتك كل يوم." },
    { title: "ظهور على الخريطة", body: "ورشتك هتبان على الخريطة التفاعلية." },
    { title: "نظام تقييمات حقيقي", body: "العملاء يقدروا يقيّموا ورشتك." },
    { title: "تواصل مباشر", body: "العملاء يتواصلوا معاك من غير وسيط." },
    { title: "مجاناً خلال البيتا", body: "الانضمام مجاني خلال الفترة التجريبية." },
  ],
  en: [
    { title: "Visibility to thousands", body: "Customers searching for your service every day." },
    { title: "On the map", body: "Your shop appears on the interactive map." },
    { title: "Real ratings system", body: "Customers can rate your shop." },
    { title: "Direct messaging", body: "Customers contact you directly." },
    { title: "Free during beta", body: "Joining is free during the beta period." },
  ],
};

export default function ListShopPage() {
  const { theme, lang, toggleTheme, toggleLang, mounted } = useThemeAndLang();
  const { shops } = useDirectoryShops();
  const tr = t[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";

  const [form, setForm] = useState({ name: "", owner: "", phone: "", area: "", category: "", desc: "" });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notificationWarning, setNotificationWarning] = useState("");
  const [photoEmailHref, setPhotoEmailHref] = useState("");

  function handleChange(field: string, val: string) {
    setForm(prev => ({ ...prev, [field]: val }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const s = createClient();
      const { data: { user } } = await s.auth.getUser();
      const { error: dbError } = await s.from("shop_requests").insert({
        name: form.name, owner: form.owner, phone: form.phone,
        area: form.area, category: form.category, description: form.desc,
        user_id: user?.id ?? null, status: "pending",
      });
      if (dbError) throw dbError;
      try {
        const notificationResponse = await fetch("/api", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: form.name, owner: form.owner, phone: form.phone, area: form.area, category: form.category, description: form.desc }),
        });
        if (!notificationResponse.ok) throw new Error("Email notification request failed.");
        const notificationResult = await notificationResponse.json() as { ok?: boolean };
        if (!notificationResult.ok) throw new Error("Email notification was not accepted.");
        setNotificationWarning("");
      } catch (notificationError) {
        console.error("Shop request was saved, but its email notification failed:", notificationError);
        setNotificationWarning(lang === "ar"
          ? "تم حفظ طلبك، لكن تعذر إرسال إشعار البريد لفريق ورشة."
          : "Your request was saved, but the email notification to Warsha could not be sent.");
      }
      const shopName = form.name.trim();
      setPhotoEmailHref(
        `mailto:Warsha.Finder@gmail.com?subject=${encodeURIComponent(`Shop photos - ${shopName}`)}&body=${encodeURIComponent(
          `Hi, I just submitted a listing request for ${shopName}. Please find attached photos of my shop.`
        )}`
      );
      setSubmitted(true);
    } catch (err) {
      console.error("Shop request submission failed:", err);
      setError(lang === "ar" ? "حصل خطأ، حاول تاني" : "Something went wrong, please try again");
    } finally {
      setSubmitting(false);
    }
  }

  if (!mounted) return null;

  const inputStyle: CSSProperties = {
    width: "100%", minHeight: 46, padding: "12px 14px",
    background: "var(--bg)", border: "1.5px solid var(--border-strong)",
    borderRadius: "var(--radius-md)", color: "var(--text-primary)",
    fontSize: 14, fontFamily: "inherit", outline: "none",
    direction: dir, textAlign: dir === "rtl" ? "right" : "left",
    transition: "border-color .2s",
    WebkitAppearance: "none",
  };

  const labelStyle: CSSProperties = {
    display: "block", fontSize: 12, fontWeight: 600,
    color: "var(--text-secondary)", marginBottom: 6,
  };

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text-primary)", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <Navbar lang={lang} theme={theme} onToggleLang={toggleLang} onToggleTheme={toggleTheme} />

      {/* Hero */}
      <section style={{ padding: "52px 20px 42px", background: "radial-gradient(ellipse at 50% 0%, var(--accent-muted), transparent 68%), var(--bg-secondary)", borderBottom: "1px solid var(--border)", textAlign: "center" }}>
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 14px", borderRadius: 99, marginBottom: 16, background: "var(--accent-muted)", border: "1px solid var(--accent-border)", color: "var(--accent)", fontSize: 12, fontWeight: 600 }}>
            {tr.formNote}
          </span>
          <h1 style={{ fontSize: "clamp(26px, 5vw, 36px)", fontWeight: 850, color: "var(--text-primary)", margin: "0 0 12px", letterSpacing: "-0.02em" }}>
            {tr.listShopTitle}
          </h1>
          <p style={{ fontSize: 15, color: "var(--text-secondary)", margin: "0 auto", maxWidth: 540, lineHeight: 1.8 }}>
            {tr.listShopSubtitle}
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section style={{ padding: "22px 20px", borderBottom: "1px solid var(--border)", background: "var(--bg)" }}>
        <div className="warsha-benefits-grid" style={{ gap: 12, maxWidth: 1080, margin: "0 auto" }}>
          {BENEFITS[lang].map((b, i) => (
            <div key={i} style={{ padding: "16px", borderRadius: 16, background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-xs)" }}>
              <div style={{ width: 28, height: 28, borderRadius: 9, background: "var(--accent-muted)", border: "1px solid var(--accent-border)", color: "var(--accent)", display: "grid", placeItems: "center", fontSize: 13, fontWeight: 800, marginBottom: 12 }}>{i + 1}</div>
              <div style={{ fontSize: 13, fontWeight: 750, color: "var(--text-primary)", marginBottom: 5 }}>{b.title}</div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.7 }}>{b.body}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Main */}
      <section style={{ padding: "36px 20px 80px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "grid", gap: 24, gridTemplateColumns: "minmax(0,1.15fr) minmax(0,.85fr)" }} className="warsha-list-grid">

            {/* Form card */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-strong)", borderRadius: 20, padding: "26px 24px", boxShadow: "var(--shadow-sm)" }}>
              <h2 style={{ fontSize: 19, fontWeight: 800, color: "var(--text-primary)", margin: "0 0 22px" }}>
                {tr.listShopFormTitle}
              </h2>

              {submitted ? (
                <div style={{ padding: "28px 16px", borderRadius: 14, textAlign: "center", background: "var(--accent-muted)", border: "1px solid var(--accent-border)" }}>
                  <div style={{ fontSize: 36, marginBottom: 12, color: "var(--accent)" }}>{"✓"}</div>
                  <p style={{ fontSize: 15, fontWeight: 700, color: "var(--accent)", margin: "0 0 8px" }}>
                    {tr.formSuccess}
                  </p>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "0 0 20px", lineHeight: 1.6 }}>
                    {lang === "ar"
                      ? "استلمنا طلبك! ابعتلنا صور الورشة على الإيميل."
                      : "We received your request! Please send us photos of your shop."}
                  </p>
                  {notificationWarning && (
                    <p role="status" style={{ fontSize: 12, color: "var(--alert-text)", margin: "0 0 14px", lineHeight: 1.6 }}>
                      {notificationWarning}
                    </p>
                  )}
                  
                  <a
                    href={photoEmailHref}
                    style={{ display: "inline-block", padding: "11px 24px", background: "var(--accent)", color: "var(--text-inverse)", borderRadius: 10, fontSize: 13, fontWeight: 700, textDecoration: "none" }}
                  >
                    {lang === "ar" ? "ابعت صور الورشة" : "Send shop photos"}
                  </a>
                  <p style={{ fontSize: 11, color: "var(--text-tertiary)", margin: "12px 0 0" }}>
                    Warsha.Finder@gmail.com
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {error && (
                    <div style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(239,68,68,.08)", border: "1px solid rgba(239,68,68,.25)", color: "#EF4444", fontSize: 13 }}>
                      {error}
                    </div>
                  )}

                  <div>
                    <label style={labelStyle}>{tr.formName} *</label>
                    <input required type="text" value={form.name} onChange={e => handleChange("name", e.target.value)}
                      placeholder={lang === "ar" ? "مثلاً: كراج أحمد الميكانيكي" : "e.g. Ahmed's Garage"}
                      style={inputStyle}
                      onFocus={e => (e.target as HTMLInputElement).style.borderColor = "var(--accent)"}
                      onBlur={e => (e.target as HTMLInputElement).style.borderColor = "var(--border)"}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>{tr.formOwner} *</label>
                    <input required type="text" value={form.owner} onChange={e => handleChange("owner", e.target.value)}
                      placeholder={lang === "ar" ? "اسمك الكامل" : "Your full name"}
                      style={inputStyle}
                      onFocus={e => (e.target as HTMLInputElement).style.borderColor = "var(--accent)"}
                      onBlur={e => (e.target as HTMLInputElement).style.borderColor = "var(--border)"}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>{tr.formPhone} *</label>
                    <input required type="tel" value={form.phone} onChange={e => handleChange("phone", e.target.value)}
                      placeholder="01xxxxxxxxx"
                      style={{ ...inputStyle, direction: "ltr", textAlign: "left" }}
                      onFocus={e => (e.target as HTMLInputElement).style.borderColor = "var(--accent)"}
                      onBlur={e => (e.target as HTMLInputElement).style.borderColor = "var(--border)"}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>{tr.formArea} *</label>
                    <input required type="text" value={form.area} onChange={e => handleChange("area", e.target.value)}
                      placeholder={lang === "ar" ? "مثلاً: مدينتي" : "e.g. Madinaty"}
                      style={inputStyle}
                      onFocus={e => (e.target as HTMLInputElement).style.borderColor = "var(--accent)"}
                      onBlur={e => (e.target as HTMLInputElement).style.borderColor = "var(--border)"}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>{tr.formCategory} *</label>
                    <select required value={form.category} onChange={e => handleChange("category", e.target.value)}
                      style={{ ...inputStyle, cursor: "pointer" }}>
                      <option value="">{lang === "ar" ? "اختار التخصص" : "Select category"}</option>
                      {CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>{lang === "ar" ? cat.ar : cat.en}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={labelStyle}>{tr.formDesc}</label>
                    <textarea value={form.desc} onChange={e => handleChange("desc", e.target.value)}
                      placeholder={lang === "ar" ? "اوصف خدماتك باختصار..." : "Briefly describe your services..."}
                      rows={3}
                      style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }}
                      onFocus={e => (e.target as HTMLTextAreaElement).style.borderColor = "var(--accent)"}
                      onBlur={e => (e.target as HTMLTextAreaElement).style.borderColor = "var(--border)"}
                    />
                  </div>

                  <button type="submit" disabled={submitting} className="warsha-btn-primary"
                    style={{ padding: "14px 0", fontSize: 15, fontFamily: "inherit", width: "100%", opacity: submitting ? 0.6 : 1, marginTop: 4, borderRadius: 12 }}>
                    {submitting ? (lang === "ar" ? "جاري الإرسال..." : "Submitting...") : tr.formSubmit}
                  </button>

                  <p style={{ fontSize: 11, color: "var(--text-tertiary)", textAlign: "center", margin: 0 }}>
                    {lang === "ar" ? "سيتم مراجعة الطلب والتواصل معك خلال ٢٤ ساعة" : "We'll review and contact you within 24 hours"}
                  </p>
                </form>
              )}
            </div>

            {/* Recent listings */}
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: "var(--text-primary)", margin: "0 0 6px" }}>
                {tr.listingsTitle}
              </h2>
              <p style={{ fontSize: 13, color: "var(--text-tertiary)", margin: "0 0 16px" }}>
                {tr.listingsSubtitle}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {shops.slice(-4).map(shop => {
                  const cat = CATEGORIES.find(c => c.id === (shop as any).category);
                  const rgb = hexRgb(cat?.accent ?? "#2D6A6F");
                  return (
                    <Link key={shop.directoryKey} href={getDirectoryShopHref(shop)} style={{
                      display: "flex", alignItems: "center", gap: 12, padding: "14px 16px",
                      borderRadius: 14, background: "var(--bg-card)", border: "1px solid var(--border)",
                      textDecoration: "none", transition: "all .15s",
                    }}
                      onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = "rgba(" + rgb + ",.4)"; (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-2px)"; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)"; }}
                    >
                      <ShopMark name={shop.name} accent={cat?.accent ?? "#2D6A6F"} logoUrl={shop.logo_url} size={44} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{shop.name}</div>
                        <div style={{ fontSize: 11, color: "var(--text-tertiary)", marginTop: 2 }}>{shop.area[lang]}</div>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#F59E0B", flexShrink: 0 }}>{" " + shop.rating}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer style={{ padding: "20px", textAlign: "center", fontSize: 12, color: "var(--text-tertiary)", borderTop: "1px solid var(--border)" }}>
        {tr.footerCopy}
      </footer>
      <style>{`
        @media (max-width: 680px) {
          .warsha-list-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}