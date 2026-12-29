"use client";

import { Suspense, useState, useEffect, useCallback, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useSearchParams } from "next/navigation";
import Navbar from "../../components/Navbar";
import AdSenseSlot from "../../components/AdSenseSlot";
import ShopMark from "../../components/ShopMark";
import useDirectoryShops, { getDirectoryShopHref } from "../../lib/useDirectoryShops";
import { getReviewsByShop, type ShopReview } from "../../lib/supabase";
import { t, CATEGORIES, type Lang } from "../../lib/translations";
import RatingStars from "../../components/RatingStars";
import { SITE_URL } from "../../lib/siteUrl";

function useThemeAndLang() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [lang, setLang] = useState<Lang>("ar");
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const th = (localStorage.getItem("warsha-theme") as "dark" | "light") || "dark";
    const ln = (localStorage.getItem("warsha-lang") as Lang) || "ar";
    setTheme(th); setLang(ln); setMounted(true);
  }, []);
  const toggleTheme = useCallback(() => {
    const n = theme === "dark" ? "light" : "dark";
    setTheme(n); localStorage.setItem("warsha-theme", n);
    document.documentElement.setAttribute("data-theme", n);
  }, [theme]);
  const toggleLang = useCallback(() => {
    const n: Lang = lang === "ar" ? "en" : "ar";
    setLang(n); localStorage.setItem("warsha-lang", n);
    document.documentElement.setAttribute("lang", n);
    document.documentElement.setAttribute("dir", n === "ar" ? "rtl" : "ltr");
  }, [lang]);
  return { theme, lang, toggleTheme, toggleLang, mounted };
}

function hexRgb(hex: string) {
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return r ? `${parseInt(r[1],16)},${parseInt(r[2],16)},${parseInt(r[3],16)}` : "33,78,79";
}

async function compressShopPhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  try {
    const maxDimension = 1600;
    const initialScale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    let width = Math.max(1, Math.round(bitmap.width * initialScale));
    let height = Math.max(1, Math.round(bitmap.height * initialScale));

    for (let attempt = 0; attempt < 16; attempt++) {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image compression is unavailable in this browser.");
      context.drawImage(bitmap, 0, 0, width, height);

      const quality = Math.max(0.4, 0.84 - (attempt % 4) * 0.12);
      let blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/webp", quality));
      if (!blob) throw new Error("The selected photo could not be compressed.");
      if (blob.type !== "image/webp") {
        blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
        if (!blob) throw new Error("The selected photo could not be compressed.");
      }

      if (blob.size <= 200 * 1024) {
        const extension = blob.type === "image/webp" ? "webp" : "jpg";
        const fileName = `${file.name.replace(/\.[^.]+$/, "")}.${extension}`;
        return new File([blob], fileName, { type: blob.type, lastModified: file.lastModified });
      }

      if (attempt % 4 === 3 && attempt < 15) {
        width = Math.max(1, Math.round(width * 0.8));
        height = Math.max(1, Math.round(height * 0.8));
      }
    }

    throw new Error("The selected photo could not be reduced below 200 KB.");
  } finally {
    bitmap.close();
  }
}

function ShopDetailContent() {
  const params = useParams();
  const shopId = Number(params?.id);
  const searchParams = useSearchParams();
  const requestedSource = searchParams.get("source");
  const { shops, isLoading: shopsLoading } = useDirectoryShops();
  const shop = shops.find(s => s.id === shopId && (!requestedSource || s.source === requestedSource));
  const { theme, lang, toggleTheme, toggleLang, mounted } = useThemeAndLang();
  const tr = t[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const isDark = theme === "dark";
  const [reviews, setReviews] = useState<ShopReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [photoUploadError, setPhotoUploadError] = useState("");
  const [photoUploadState, setPhotoUploadState] = useState<"idle" | "sending" | "sent">("idle");
  const reviewShopId = shop?.id ?? null;

  useEffect(() => {
    if (reviewShopId === null) return;

    let active = true;
    setReviewsLoading(true);
    setReviewsError(false);
    void getReviewsByShop(reviewShopId)
      .then(data => {
        if (active) setReviews(data);
      })
      .catch(error => {
        console.error("Failed to load shop reviews:", error);
        if (active) setReviewsError(true);
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reviewShopId]);

  useEffect(() => {
    if (!shop) return;

    const structuredData = {
      "@context": "https://schema.org",
      "@type": ["LocalBusiness", "AutoRepair"],
      name: shop.name,
      url: `${SITE_URL}/shop/${shop.id}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: shop.area.en,
        addressCountry: "EG",
      },
      ...(shop.phone ? { telephone: shop.phone } : {}),
      ...(shop.photos.length ? { image: shop.photos } : {}),
      ...(shop.rating > 0 && shop.reviews > 0 ? {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: shop.rating,
          bestRating: 5,
          ratingCount: shop.reviews,
        },
      } : {}),
    };
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(structuredData);
    document.head.appendChild(script);

    return () => script.remove();
  }, [shop]);

  const bg          = "var(--bg)";
  const bgSecondary = "var(--bg-secondary)";
  const surface     = "var(--bg-card)";
  const textPri     = "var(--text-primary)";
  const textSec     = "var(--text-secondary)";
  const textTer     = "var(--text-tertiary)";
  const border      = "var(--border)";
  const accent      = "var(--accent)";
  const accentMuted = "var(--accent-muted)";
  const accentBorder= "var(--accent-border)";
  const accentHover = "var(--bg-card-hover)";

  if (!mounted) return null;

  if (!shop && shopsLoading) {
    return <div style={{ minHeight: "100vh", background: bg, color: textSec, display: "grid", placeItems: "center" }}>
      {lang === "ar" ? "جارٍ تحميل الورشة..." : "Loading workshop..."}
    </div>;
  }
  if (!shop) {
    return (
      <div style={{ minHeight: "100vh", background: bg, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 24 }}>
        <div>
          <p style={{ fontSize: 18, fontWeight: 700, color: textPri, marginBottom: 12 }}>
            {lang === "ar" ? "الورشة غير موجودة" : "Shop not found"}
          </p>
          <Link href="/workshops" style={{ display: "inline-block", padding: "10px 20px", background: accent, color: isDark ? "var(--text-inverse)" : "#fff", borderRadius: 10, fontSize: 13, textDecoration: "none", fontWeight: 700 }}>
            {lang === "ar" ? "تصفح الورش" : "Browse workshops"}
          </Link>
        </div>
      </div>
    );
  }

  const handlePhotoSelection = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    const totalSize = files.reduce((total, file) => total + file.size, 0);
    const acceptedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

    if (files.length > 5) {
      setSelectedPhotos([]);
      setPhotoUploadError(lang === "ar" ? "اختر حتى ٥ صور فقط." : "Choose up to 5 photos.");
    } else if (files.some(file => !acceptedTypes.has(file.type))) {
      setSelectedPhotos([]);
      setPhotoUploadError(lang === "ar" ? "استخدم صور JPG أو PNG أو WebP فقط." : "Use JPG, PNG, or WebP photos only.");
    } else if (files.some(file => file.size === 0 || file.size > 4 * 1024 * 1024) || totalSize > 4 * 1024 * 1024) {
      setSelectedPhotos([]);
      setPhotoUploadError(lang === "ar" ? "يجب ألا يتجاوز حجم الصورة ٤ ميجابايت والإجمالي ٤ ميجابايت." : "Each photo must be under 4 MB and the total under 4 MB.");
    } else {
      setSelectedPhotos(files);
      setPhotoUploadError("");
    }

    event.currentTarget.value = "";
  };

  const handlePhotoSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedPhotos.length || photoUploadState === "sending") return;

    setPhotoUploadState("sending");
    setPhotoUploadError("");
    const formData = new FormData();
    formData.append("shopName", shop.name);
    formData.append("area", shop.area[lang]);
    formData.append("website", "");

    try {
      const compressedPhotos: File[] = [];
      for (const photo of selectedPhotos) {
        compressedPhotos.push(await compressShopPhoto(photo));
      }
      compressedPhotos.forEach(file => formData.append("photos", file));
      const response = await fetch("/api/shop-photos", { method: "POST", body: formData });
      const result = await response.json() as { error?: string; ok?: boolean };
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Photo submission failed.");
      }
      setPhotoUploadState("sent");
    } catch (error) {
      console.error("Shop photo submission failed:", error);
      setPhotoUploadState("idle");
      setPhotoUploadError(lang === "ar"
        ? "تعذر إرسال الصور الآن. تحقق من اتصالك ثم حاول مرة أخرى."
        : error instanceof Error ? error.message : "Photos could not be sent. Please try again.");
    }
  };

  const closePhotoDialog = () => {
    if (photoUploadState === "sending") return;
    setPhotoDialogOpen(false);
    setSelectedPhotos([]);
    setPhotoUploadError("");
    setPhotoUploadState("idle");
  };

  const cat = CATEGORIES.find(c => c.id === shop.category);
  const rgb = hexRgb(cat?.accent ?? "#214E4F");
  const photos = shop.photos;

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: bg, color: textPri, fontFamily: "inherit" }}>
      <Navbar lang={lang} theme={theme} onToggleLang={toggleLang} onToggleTheme={toggleTheme} />

      {/* ── Photo gallery ── */}
      <div style={{ position: "relative", background: "#000", height: 300, overflow: "hidden" }}>
        {photos.length > 0 ? (
          <Image
            key={activePhoto}
            src={photos[activePhoto]}
            alt={shop.name}
            fill
            sizes="100vw"
            unoptimized
            style={{ objectFit: "cover", opacity: 0.82, transition: "opacity .25s" }}
          />
        ) : (
          <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, background: "var(--bg-secondary)" }}>
            <ShopMark name={shop.name} accent={cat?.accent ?? "#8AA9A2"} logoUrl={shop.logo_url} size={88} />
            <span style={{ color: "rgba(255,255,255,.72)", fontSize: 13, fontWeight: 600 }}>
              {lang === "ar" ? "لا توجد صور مضافة بعد" : "Shop photos coming soon"}
            </span>
          </div>
        )}
        {/* Photo contrast overlay */}
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.32)", pointerEvents: "none" }} />

        {/* Back button */}
        <Link href="/workshops" style={{
          position: "absolute", top: 14, insetInlineStart: 16,
          display: "inline-flex", alignItems: "center", gap: 5,
          background: "rgba(0,0,0,.45)", backdropFilter: "blur(10px)",
          color: "#fff", padding: "7px 14px", borderRadius: 99,
          fontSize: 12, fontWeight: 600, textDecoration: "none",
          border: "1px solid rgba(255,255,255,.15)",
        }}>
          {dir === "rtl" ? "→" : "←"} {lang === "ar" ? "كل الورش" : "All workshops"}
        </Link>

        {/* Photo dots */}
        {photos.length > 1 && (
          <div style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 6 }}>
            {photos.map((_, i) => (
              <button key={i} onClick={() => setActivePhoto(i)} style={{
                width: i === activePhoto ? 22 : 7, height: 7, borderRadius: 99,
                background: i === activePhoto ? "#fff" : "rgba(255,255,255,.45)",
                border: "none", cursor: "pointer", transition: "all .2s", padding: 0,
              }} />
            ))}
          </div>
        )}

        {/* Photo count chip */}
        {photos.length > 0 && (
          <div style={{ position: "absolute", bottom: 14, insetInlineEnd: 16, background: "rgba(0,0,0,.5)", backdropFilter: "blur(10px)", color: "#fff", padding: "4px 10px", borderRadius: 99, fontSize: 11, fontWeight: 600, border: "1px solid rgba(255,255,255,.15)" }}>
            {photos.length}
          </div>
        )}
      </div>

      {/* ── Shop header ── */}
      <section className="shop-ticket-header" style={{ background: bgSecondary, borderBottom: `1px solid ${border}`, padding: "18px 20px 18px" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div className="shop-ticket-heading-meta">
            <span className="job-ticket-number">#{String(shop.id).padStart(4, "0")}</span>
            {shop.verified && <span className="job-ticket-verified">VERIFIED</span>}
          </div>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
            {/* Icon */}
            <ShopMark name={shop.name} accent={cat?.accent ?? "#8AA9A2"} logoUrl={shop.logo_url} size={62} />

            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
                <h1 style={{ fontSize: 21, fontWeight: 900, color: textPri, margin: 0, letterSpacing: "-0.02em" }}>{shop.name}</h1>
              </div>
              <div style={{ fontSize: 13, color: textSec, marginBottom: 9 }}> {shop.area[lang]}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                <RatingStars rating={shop.rating} size={14} filledColor="var(--signal-amber)" emptyColor="var(--border-strong)" />
                <span style={{ fontSize: 15, fontWeight: 800, color: textPri }}>{shop.rating > 0 ? shop.rating.toFixed(1) : "—"}</span>
                {shop.reviews > 0 && <span style={{ fontSize: 12, color: textTer }}>({shop.reviews} {tr.reviewUnit})</span>}
                <span style={{ fontSize: 11, color: cat?.accent, fontWeight: 700, padding: "2px 9px", borderRadius: 99, background: `rgba(${rgb},.08)`, border: `1px solid rgba(${rgb},.18)` }}>
                  {lang === "ar" ? cat?.ar : cat?.en}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Main content ── */}
      <section style={{ padding: "20px 20px 130px" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "grid", gap: 12 }}>

          {/* About */}
          <div className="shop-ticket-panel" style={{ background: surface, borderRadius: 16, border: `1px solid ${border}`, padding: "18px 20px" }}>
            <h2 style={{ fontSize: 11, fontWeight: 700, color: textTer, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: ".07em" }}>
              {lang === "ar" ? "عن الورشة" : "About"}
            </h2>
            <p style={{ fontSize: 14, color: textSec, lineHeight: 1.72, margin: 0 }}>
              {shop.description || (lang === "ar" ? "معلومات الورشة ستتوفر قريباً." : "Workshop details will be available soon.")}
            </p>
          </div>

          {/* Services */}
          <div className="shop-ticket-panel" style={{ background: surface, borderRadius: 16, border: `1px solid ${border}`, padding: "18px 20px" }}>
            <h2 style={{ fontSize: 11, fontWeight: 700, color: textTer, margin: "0 0 12px", textTransform: "uppercase", letterSpacing: ".07em" }}>
              {lang === "ar" ? "الخدمات" : "Services"}
            </h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {shop.tags[lang].map(tag => (
                <span key={tag} style={{
                  fontSize: 13, padding: "6px 14px", borderRadius: 99,
                  background: accentMuted, color: accent,
                  border: `1px solid ${accentBorder}`, fontWeight: 500,
                }}>{tag}</span>
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="shop-ticket-panel" style={{ background: surface, borderRadius: 16, border: `1px solid ${border}`, padding: "18px 20px" }}>
            <h2 style={{ fontSize: 11, fontWeight: 700, color: textTer, margin: "0 0 14px", textTransform: "uppercase", letterSpacing: ".07em" }}>
              {lang === "ar" ? "معلومات" : "Info"}
            </h2>
            <div style={{ display: "grid", gap: 11 }}>
              {[
                { icon: "", label: lang === "ar" ? "المنطقة"         : "Area",     val: shop.area[lang] },
                { icon: "", label: lang === "ar" ? "التخصص"          : "Category", val: lang === "ar" ? cat?.ar : cat?.en },
                { icon: "", label: lang === "ar" ? "التقييم"          : "Rating",   val: `${shop.rating} / 5` },
                ...(shop.reviews > 0 ? [{ icon: "", label: lang === "ar" ? "عدد التقييمات" : "Reviews", val: String(shop.reviews) }] : []),
              ].map(row => (
                <div key={row.label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 9, background: accentMuted, border: `1px solid ${accentBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: accent, flexShrink: 0 }}>{row.label[0]}</div>
                  <span style={{ fontSize: 13, color: textSec, width: 108, flexShrink: 0 }}>{row.label}</span>
                  <span style={{ fontSize: 13, color: textPri, fontWeight: 600 }}>{row.val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div className="shop-ticket-panel" style={{ background: surface, borderRadius: 16, border: `1px solid ${border}`, padding: "18px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <h2 style={{ fontSize: 11, fontWeight: 700, color: textTer, margin: 0, textTransform: "uppercase", letterSpacing: ".07em" }}>
                {lang === "ar" ? "آراء العملاء" : "Customer Reviews"}
              </h2>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 20, fontWeight: 900, color: textPri }}>{shop.rating}</span>
                <div>
                  <RatingStars rating={shop.rating} size={11} filledColor="var(--signal-amber)" emptyColor="var(--border-strong)" />
                  <div style={{ fontSize: 10, color: textTer }}>{shop.reviews} {tr.reviewUnit}</div>
                </div>
              </div>
            </div>

            {reviewsLoading ? (
              <p style={{ color: textTer, fontSize: 13, margin: 0 }}>
                {lang === "ar" ? "جارٍ تحميل التقييمات..." : "Loading reviews..."}
              </p>
            ) : reviewsError ? (
              <p role="status" style={{ color: textTer, fontSize: 13, margin: 0 }}>
                {lang === "ar" ? "تعذر تحميل التقييمات حالياً." : "Reviews are temporarily unavailable."}
              </p>
            ) : reviews.length === 0 ? (
              <p style={{ color: textTer, fontSize: 13, margin: 0 }}>
                {lang === "ar" ? "لا توجد تقييمات منشورة بعد." : "No published reviews yet."}
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {reviews.map((review, index) => {
                const reviewerName = review.profiles?.full_name
                  || (lang === "ar" ? "مستخدم ورشة" : "Warsha user");
                const reviewDate = new Date(review.created_at).toLocaleDateString(
                  lang === "ar" ? "ar-EG" : "en-US",
                  { year: "numeric", month: "short", day: "numeric" },
                );
                return (
                <div key={review.id} style={{ paddingBottom: index < reviews.length - 1 ? 14 : 0, borderBottom: index < reviews.length - 1 ? `1px solid ${border}` : "none" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
                    <div style={{ width: 34, height: 34, borderRadius: "50%", background: accentMuted, border: `1px solid ${accentBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: accent, flexShrink: 0 }}>
                      {reviewerName[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: textPri }}>{reviewerName}</div>
                      <div style={{ display: "flex", gap: 3, alignItems: "center", marginTop: 2 }}>
                        <RatingStars rating={review.rating} size={10} filledColor="var(--signal-amber)" emptyColor="var(--border-strong)" />
                        <span style={{ fontSize: 11, color: textTer, marginInlineStart: 4 }}>{reviewDate}</span>
                      </div>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: textSec, lineHeight: 1.68, margin: 0, paddingInlineStart: 44 }}>
                    {review.comment}
                  </p>
                </div>
                );
              })}
              </div>
            )}
          </div>

          {/* Similar shops */}
          {shops.filter(s => s.category === shop.category && s.directoryKey !== shop.directoryKey).length > 0 && (
            <div className="shop-ticket-panel" style={{ background: surface, borderRadius: 16, border: `1px solid ${border}`, padding: "18px 20px" }}>
              <h2 style={{ fontSize: 11, fontWeight: 700, color: textTer, margin: "0 0 12px", textTransform: "uppercase", letterSpacing: ".07em" }}>
                {lang === "ar" ? "ورش مشابهة" : "Similar Workshops"}
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {shops.filter(s => s.category === shop.category && s.directoryKey !== shop.directoryKey).slice(0, 3).map(s => {
                  const sc = CATEGORIES.find(c => c.id === s.category);
                  return (
                    <Link key={s.directoryKey} href={getDirectoryShopHref(s)} style={{
                      display: "flex", alignItems: "center", gap: 12, padding: "11px 13px",
                      borderRadius: 12, border: `1px solid ${border}`, textDecoration: "none",
                      transition: "all .15s",
                    }}
                      onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = accentBorder; (e.currentTarget as HTMLAnchorElement).style.background = accentHover; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = border; (e.currentTarget as HTMLAnchorElement).style.background = "transparent"; }}
                    >
                      <ShopMark name={s.name} accent={sc?.accent ?? "#8AA9A2"} logoUrl={s.logo_url} size={34} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: textPri, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</div>
                        <div style={{ fontSize: 11, color: textTer }}> {s.area[lang]}</div>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: accent, flexShrink: 0 }}> {s.rating}</div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      </section>

      {photoDialogOpen && (
        <div
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget) closePhotoDialog();
          }}
          style={{
            position:"fixed", inset:0, zIndex:300, display:"grid", placeItems:"center",
            padding:20, background:"rgba(4,10,7,.72)", backdropFilter:"blur(8px)",
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="shop-photo-title"
            aria-describedby="shop-photo-help"
            style={{
              width:"min(100%, 480px)", maxHeight:"min(90vh, 680px)", overflowY:"auto",
              padding:24, borderRadius:20, background:surface, color:textPri,
              border:`1px solid ${border}`, boxShadow:"0 24px 80px rgba(0,0,0,.4)",
            }}
          >
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:16, marginBottom:18 }}>
              <div>
                <h2 id="shop-photo-title" style={{ fontSize:19, fontWeight:800, margin:"0 0 6px" }}>
                  {lang === "ar" ? "إرسال صور الورشة" : "Send workshop photos"}
                </h2>
                <p id="shop-photo-help" style={{ fontSize:13, color:textSec, lineHeight:1.6, margin:0 }}>
                  {lang === "ar"
                            ? `أرسل صورًا لـ ${shop.name} لمراجعتها. حتى ٥ صور، وتُضغط كل صورة إلى ٢٠٠ كيلوبايت كحد أقصى.`
                            : `Send photos for ${shop.name} for review. Up to 5 photos, compressed to 200 KB each.`}
                </p>
              </div>
              <button type="button" onClick={closePhotoDialog} aria-label={lang === "ar" ? "إغلاق" : "Close"} style={{
                width:34, height:34, flexShrink:0, borderRadius:10, border:`1px solid ${border}`,
                color:textSec, background:"transparent", fontSize:20, cursor:"pointer",
              }}>×</button>
            </div>

            {photoUploadState === "sent" ? (
              <div role="status" style={{ padding:16, borderRadius:12, color:accent, background:accentMuted, border:`1px solid ${accentBorder}`, fontSize:14, lineHeight:1.6 }}>
                {lang === "ar" ? "وصلت الصور إلى فريق وَرْشة للمراجعة. شكرًا لك!" : "Your photos were sent to Warsha for review. Thank you!"}
              </div>
            ) : (
              <form onSubmit={handlePhotoSubmit} style={{ display:"grid", gap:14 }}>
                <label style={{ display:"grid", gap:8, color:textSec, fontSize:13, fontWeight:650 }}>
                  {lang === "ar" ? "اختر الصور" : "Choose photos"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handlePhotoSelection}
                    disabled={photoUploadState === "sending"}
                    style={{ width:"100%", color:textSec, colorScheme:isDark ? "dark" : "light", fontSize:13, padding:12, borderRadius:11, border:`1px dashed ${accentBorder}`, background:bgSecondary }}
                  />
                </label>

                {selectedPhotos.length > 0 && (
                  <ul style={{ margin:0, paddingInlineStart:20, color:textSec, fontSize:12, lineHeight:1.8 }}>
                    {selectedPhotos.map((file, index) => (
                      <li key={`${file.name}-${file.lastModified}-${index}`}>{file.name}</li>
                    ))}
                  </ul>
                )}
                {photoUploadError && (
                  <div>
                    <p role="alert" style={{ margin:0, color:"#F87171", fontSize:13, lineHeight:1.5 }}>{photoUploadError}</p>
                    {selectedPhotos.length > 0 && (
                      <a
                        href={`mailto:Warsha.Finder@gmail.com?subject=${encodeURIComponent(`Workshop photos: ${shop.name}`)}&body=${encodeURIComponent(`Please attach the selected photos for ${shop.name} (${shop.area[lang]}) and send them to Warsha for review.`)}`}
                        style={{ display:"inline-block", marginTop:8, color:accent, fontSize:13, fontWeight:700, textDecoration:"underline" }}
                      >
                        {lang === "ar" ? "أرسلها عبر البريد وأرفق الصور يدويًا" : "Email instead (reattach the photos)"}
                      </a>
                    )}
                  </div>
                )}
                <button type="submit" disabled={!selectedPhotos.length || photoUploadState === "sending"} style={{
                  minHeight:46, padding:"11px 16px", border:0, borderRadius:11,
                  background:!selectedPhotos.length || photoUploadState === "sending" ? textTer : accent,
                  color:isDark ? "var(--text-inverse)" : "#fff", fontSize:14, fontWeight:750,
                  cursor:!selectedPhotos.length || photoUploadState === "sending" ? "not-allowed" : "pointer",
                }}>
                  {photoUploadState === "sending"
                    ? (lang === "ar" ? "جارٍ الإرسال..." : "Sending...")
                    : (lang === "ar" ? "إرسال الصور" : "Send photos")}
                </button>
              </form>
            )}
          </section>
        </div>
      )}

      {/* ── Sticky CTA bar ── */}
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 100,
        background: isDark ? "var(--bg-overlay)" : "rgba(250,247,242,.97)",
        borderTop: `1px solid ${border}`,
        backdropFilter: "blur(20px)",
        padding: "12px 20px",
        paddingBottom: "max(12px, env(safe-area-inset-bottom, 12px))",
      }}>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", gap: 10 }}>
          {/* Message button */}
          <Link href={`/chat?shop=${shop.id}&source=${shop.source}`} style={{
            flex: 1, padding: "13px 0", borderRadius: 12,
            background: accent, color: isDark ? "var(--text-inverse)" : "#fff",
            fontSize: 14, fontWeight: 700, textDecoration: "none", textAlign: "center", display: "block",
            boxShadow: `0 4px 18px rgba(33,78,79,.28)`,
            transition: "opacity .15s",
          }}
            onMouseEnter={e => (e.currentTarget as HTMLAnchorElement).style.opacity = "0.87"}
            onMouseLeave={e => (e.currentTarget as HTMLAnchorElement).style.opacity = "1"}
          >
             {lang === "ar" ? "تواصل مع الورشة" : "Message this shop"}
          </Link>

          <button
            type="button"
            onClick={() => setPhotoDialogOpen(true)}
            style={{
              padding: "13px 16px", borderRadius: 12, flexShrink: 0,
              background: "transparent", border: `1px solid ${border}`,
              color: textSec, fontSize: 13, fontWeight: 600,
              display: "flex", alignItems: "center", gap: 6,
              transition: "all .15s", whiteSpace: "nowrap",
              cursor:"pointer", fontFamily:"inherit",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = accentBorder; e.currentTarget.style.color = accent; e.currentTarget.style.background = accentMuted; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = border; e.currentTarget.style.color = textSec; e.currentTarget.style.background = "transparent"; }}
          >
             {lang === "ar" ? "إرسال صور" : "Send photos"}
          </button>
        </div>
      </div>

      <AdSenseSlot lang={lang} />

      <footer style={{ padding: "20px", textAlign: "center", fontSize: 12, color: textTer, borderTop: `1px solid ${border}` }}>
        {tr.footerCopy}
        <div className="legal-footer-links">
          <Link href="/privacy">{lang === "ar" ? "الخصوصية" : "Privacy"}</Link>
          <Link href="/terms">{lang === "ar" ? "الشروط" : "Terms"}</Link>
          <Link href="/contact">{lang === "ar" ? "تواصل معنا" : "Contact"}</Link>
        </div>
      </footer>

      <style>{`
        ::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}

export default function ShopDetailPage() {
  return (
    <Suspense fallback={<div style={{ minHeight:"100vh", background:"var(--bg)" }} />}>
      <ShopDetailContent />
    </Suspense>
  );
}
