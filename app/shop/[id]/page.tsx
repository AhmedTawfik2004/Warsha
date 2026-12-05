"use client";

import { Suspense, useState, useEffect, useCallback, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import Navbar from "../../components/Navbar";
import ShopMark from "../../components/ShopMark";
import useDirectoryShops, { getDirectoryShopHref } from "../../lib/useDirectoryShops";
import { t, CATEGORIES, type Lang } from "../../lib/translations";
import RatingStars from "../../components/RatingStars";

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

// Per-shop photo galleries + sample reviews
const SHOP_EXTRAS: Record<number, {
  photos: string[];
  reviews: Array<{ name: string; nameAr: string; rating: number; date: string; text: string; textAr: string }>;
  hours: string;
  hoursAr: string;
  about: string;
  aboutAr: string;
}> = {
  1: {
    photos: [
      "https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=900&q=80",
      "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=900&q=80",
      "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=900&q=80",
    ],
    reviews: [
      { name: "Ahmed M.", nameAr: "أحمد م.", rating: 5, date: "Oct 2024", text: "Best mechanic I've been to in the area. Fast, honest, and fair prices.", textAr: "أفضل ميكانيكي في المنطقة. سريع وأمين وأسعاره معقولة." },
      { name: "Sara K.", nameAr: "سارة ك.", rating: 5, date: "Sep 2024", text: "Fixed my brakes same day. Very professional team.", textAr: "صلّح الفرامل في نفس اليوم. فريق محترف جداً." },
      { name: "Omar T.", nameAr: "عمر ت.", rating: 4, date: "Aug 2024", text: "Good service, slightly long wait but definitely worth it.", textAr: "خدمة كويسة، الانتظار شوية طويل بس يستاهل." },
    ],
    hours: "Sat–Thu 8am–8pm", hoursAr: "السبت–الخميس ٨ص–٨م",
    about: "Specialist mechanical workshop with over 15 years of experience. Expert in Japanese and European cars.",
    aboutAr: "ورشة ميكانيكا متخصصة بأكثر من ١٥ سنة خبرة. متخصصين في السيارات اليابانية والأوروبية.",
  },
  2: {
    photos: [
      "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=900&q=80",
      "https://images.unsplash.com/photo-1614200179396-2bdb77ebf81b?w=900&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&q=80",
    ],
    reviews: [
      { name: "Karim H.", nameAr: "كريم ح.", rating: 5, date: "Oct 2024", text: "Spotless detailing work. My car looks brand new!", textAr: "تفصيل ممتاز. عربيتي بدت زي الجديدة تماماً!" },
      { name: "Nada F.", nameAr: "ندى ف.", rating: 5, date: "Sep 2024", text: "Nano coating done perfectly. Great attention to detail.", textAr: "طبّقوا الـ nano coating باحترافية. اهتمام ممتاز بالتفاصيل." },
      { name: "Youssef B.", nameAr: "يوسف ب.", rating: 4, date: "Jul 2024", text: "Professional team, reasonable prices for the quality.", textAr: "فريق محترف وأسعار معقولة مقارنة بالجودة." },
    ],
    hours: "Daily 9am–9pm", hoursAr: "يومياً ٩ص–٩م",
    about: "Premium detailing and paint protection specialists. Certified nano coating applicators.",
    aboutAr: "متخصصون في التفصيل الاحترافي وحماية الطلاء. معتمدون في تطبيق طبقات النانو.",
  },
  3: {
    photos: [
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900&q=80",
      "https://images.unsplash.com/photo-1600712242805-5f78671b24da?w=900&q=80",
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900&q=80",
    ],
    reviews: [
      { name: "Hossam A.", nameAr: "حسام أ.", rating: 5, date: "Oct 2024", text: "Best A/C service around. Fixed the problem others couldn't.", textAr: "أفضل خدمة تكييف في المنطقة. صلّح المشكلة اللي ناس كتير عجزوا." },
      { name: "Mona S.", nameAr: "منى س.", rating: 5, date: "Sep 2024", text: "Quick diagnosis and repair. Very honest about pricing.", textAr: "تشخيص وإصلاح سريع. صريح جداً في الأسعار." },
    ],
    hours: "Sat–Thu 9am–7pm", hoursAr: "السبت–الخميس ٩ص–٧م",
    about: "Specialised in car A/C systems — refrigerant recharge, compressor repair, and full AC overhaul.",
    aboutAr: "متخصصون في أنظمة تكييف السيارات — شحن فريون، إصلاح كمبريسور، وأوفرهول كامل للتكييف.",
  },
  4: {
    photos: [
      "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=900&q=80",
      "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=900&q=80",
      "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=900&q=80",
    ],
    reviews: [
      { name: "Tarek M.", nameAr: "طارق م.", rating: 5, date: "Oct 2024", text: "Top wrapping job. PPF film applied perfectly with no bubbles.", textAr: "تغليف ممتاز. ركّبوا فيلم PPF بشكل مثالي من غير فقاعات." },
      { name: "Rania G.", nameAr: "رانيا ج.", rating: 5, date: "Aug 2024", text: "Changed the colour of my car completely. Looks factory finish.", textAr: "غيّروا لون عربيتي بالكامل. طلعت زي طلاء المصنع." },
    ],
    hours: "Sat–Thu 10am–8pm", hoursAr: "السبت–الخميس ١٠ص–٨م",
    about: "Cairo's leading car wrapping studio. PPF, colour changes, chrome delete, and custom liveries.",
    aboutAr: "أبرز ستوديو تغليف سيارات. PPF، تغيير اللون، وإزالة الكروم.",
  },
  5: {
    photos: [
      "https://images.unsplash.com/photo-1611859266238-4b98091d9d9b?w=900&q=80",
      "https://images.unsplash.com/photo-1582560469781-1f4a7a1e0f5f?w=900&q=80",
      "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=900&q=80",
    ],
    reviews: [
      { name: "Sherif N.", nameAr: "شريف ن.", rating: 5, date: "Oct 2024", text: "Windscreen replaced in under an hour. Perfect seal.", textAr: "غيّروا الزجاج الأمامي في أقل من ساعة. إحكام مثالي." },
      { name: "Layla Z.", nameAr: "ليلى ز.", rating: 4, date: "Sep 2024", text: "Good quality glass used. Fair price.", textAr: "زجاج جودة كويسة. السعر معقول." },
    ],
    hours: "Daily 8am–10pm", hoursAr: "يومياً ٨ص–١٠م",
    about: "Specialist car glass workshop. Windscreen replacement, side windows, sun roofs, and glass tinting.",
    aboutAr: "ورشة متخصصة في زجاج السيارات. تغيير الزجاج الأمامي، النوافذ الجانبية، فتحات السقف، والتظليل.",
  },
};

const DEFAULT_EXTRAS = {
  photos: [
    "https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=900&q=80",
    "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=900&q=80",
  ],
  reviews: [
    { name: "Ahmed K.", nameAr: "أحمد ك.", rating: 5, date: "Oct 2024", text: "Excellent service and fair pricing. Highly recommended.", textAr: "خدمة ممتازة وأسعار معقولة. أنصح بيهم بشدة." },
    { name: "Mona R.", nameAr: "منى ر.", rating: 4, date: "Sep 2024", text: "Professional team, got the job done quickly.", textAr: "فريق محترف وشغل سريع." },
  ],
  hours: "Sat–Thu 9am–7pm", hoursAr: "السبت–الخميس ٩ص–٧م",
  about: "Trusted local workshop serving the community with quality automotive services.",
  aboutAr: "ورشة محلية موثوقة تخدم المجتمع بخدمات سيارات عالية الجودة.",
};

function ShopDetailContent() {
  const params = useParams();
  const shopId = Number(params?.id);
  const searchParams = useSearchParams();
  const requestedSource = searchParams.get("source");
  const { shops, isLoading: shopsLoading } = useDirectoryShops();
  const { theme, lang, toggleTheme, toggleLang, mounted } = useThemeAndLang();
  const tr = t[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const isDark = theme === "dark";
  const [activePhoto, setActivePhoto] = useState(0);
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [photoUploadError, setPhotoUploadError] = useState("");
  const [photoUploadState, setPhotoUploadState] = useState<"idle" | "sending" | "sent">("idle");

  const bg          = isDark ? "#0D1712" : "#FAF7F2";
  const bgSecondary = isDark ? "#14211A" : "#F0EBE1";
  const surface     = isDark ? "#192920" : "#ffffff";
  const textPri     = isDark ? "#F0F6F1" : "#231F1A";
  const textSec     = isDark ? "#B6C7BB" : "rgba(35,31,26,.68)";
  const textTer     = isDark ? "#94A89A" : "rgba(35,31,26,.55)";
  const border      = isDark ? "rgba(190,216,197,.13)" : "rgba(214,208,196,.72)";
  const accent      = isDark ? "#60D394" : "#146C63";
  const accentMuted = isDark ? "rgba(96,211,148,.14)" : "rgba(20,108,99,.08)";
  const accentBorder= isDark ? "rgba(96,211,148,.34)" : "rgba(20,108,99,.2)";
  const accentHover = isDark ? "rgba(96,211,148,.17)" : "rgba(20,108,99,.13)";

  if (!mounted) return null;

  const shop = shops.find(s => s.id === shopId && (!requestedSource || s.source === requestedSource));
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
          <Link href="/workshops" style={{ display: "inline-block", padding: "10px 20px", background: accent, color: isDark ? "#0B1710" : "#fff", borderRadius: 10, fontSize: 13, textDecoration: "none", fontWeight: 700 }}>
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
    selectedPhotos.forEach(file => formData.append("photos", file));

    try {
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
  const extras = SHOP_EXTRAS[shopId] ?? (shop.source === "seed" ? DEFAULT_EXTRAS : {
    photos: [],
    reviews: [],
    hours: "",
    hoursAr: "",
    about: "",
    aboutAr: "",
  });
  const photos = shop.source === "database" ? shop.photos : extras.photos;

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: bg, color: textPri, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <Navbar lang={lang} theme={theme} onToggleLang={toggleLang} onToggleTheme={toggleTheme} />

      {/* ── Photo gallery ── */}
      <div style={{ position: "relative", background: "#000", height: 300, overflow: "hidden" }}>
        {photos.length > 0 ? (
          <img
            key={activePhoto}
            src={photos[activePhoto]}
            alt={shop.name}
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.82, transition: "opacity .25s" }}
          />
        ) : (
          <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, background: isDark ? "radial-gradient(ellipse at center, rgba(96,211,148,.15), transparent 62%)" : "radial-gradient(ellipse at center, rgba(33,78,79,.14), transparent 62%)" }}>
            <ShopMark name={shop.name} accent={cat?.accent ?? "#60D394"} logoUrl={shop.logo_url} size={88} />
            <span style={{ color: "rgba(255,255,255,.72)", fontSize: 13, fontWeight: 600 }}>
              {lang === "ar" ? "لا توجد صور مضافة بعد" : "Shop photos coming soon"}
            </span>
          </div>
        )}
        {/* Gradient */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,.25) 0%, rgba(0,0,0,.6) 100%)", pointerEvents: "none" }} />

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
      <section style={{ background: bgSecondary, borderBottom: `1px solid ${border}`, padding: "22px 20px 18px" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
            {/* Icon */}
            <ShopMark name={shop.name} accent={cat?.accent ?? "#60D394"} logoUrl={shop.logo_url} size={62} />

            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
                <h1 style={{ fontSize: 21, fontWeight: 900, color: textPri, margin: 0, letterSpacing: "-0.02em" }}>{shop.name}</h1>
                {shop.rating >= 4.8 && (
                  <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 9px", borderRadius: 99, background: accentMuted, color: accent, border: `1px solid ${accentBorder}` }}>
                     {lang === "ar" ? "الأعلى تقييماً" : "Top Rated"}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 13, color: textSec, marginBottom: 9 }}> {shop.area[lang]}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                <RatingStars rating={shop.rating} size={14} filledColor="#6E7F77" emptyColor={isDark ? "rgba(255,255,255,.15)" : "rgba(0,0,0,.13)"} />
                <span style={{ fontSize: 15, fontWeight: 800, color: textPri }}>{shop.rating}</span>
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
          <div style={{ background: surface, borderRadius: 16, border: `1px solid ${border}`, padding: "18px 20px" }}>
            <h2 style={{ fontSize: 11, fontWeight: 700, color: textTer, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: ".07em" }}>
              {lang === "ar" ? "عن الورشة" : "About"}
            </h2>
            <p style={{ fontSize: 14, color: textSec, lineHeight: 1.72, margin: 0 }}>
              {shop.description || (lang === "ar" ? extras.aboutAr : extras.about) || (lang === "ar" ? "معلومات الورشة ستتوفر قريباً." : "Workshop details will be available soon.")}
            </p>
          </div>

          {/* Services */}
          <div style={{ background: surface, borderRadius: 16, border: `1px solid ${border}`, padding: "18px 20px" }}>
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
          <div style={{ background: surface, borderRadius: 16, border: `1px solid ${border}`, padding: "18px 20px" }}>
            <h2 style={{ fontSize: 11, fontWeight: 700, color: textTer, margin: "0 0 14px", textTransform: "uppercase", letterSpacing: ".07em" }}>
              {lang === "ar" ? "معلومات" : "Info"}
            </h2>
            <div style={{ display: "grid", gap: 11 }}>
              {[
                { icon: "", label: lang === "ar" ? "المنطقة"         : "Area",     val: shop.area[lang] },
                ...(extras.hours ? [{ icon: "", label: lang === "ar" ? "مواعيد العمل" : "Hours", val: lang === "ar" ? extras.hoursAr : extras.hours }] : []),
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
          {extras.reviews.length > 0 && <div style={{ background: surface, borderRadius: 16, border: `1px solid ${border}`, padding: "18px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <h2 style={{ fontSize: 11, fontWeight: 700, color: textTer, margin: 0, textTransform: "uppercase", letterSpacing: ".07em" }}>
                {lang === "ar" ? "آراء العملاء" : "Customer Reviews"}
              </h2>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 20, fontWeight: 900, color: textPri }}>{shop.rating}</span>
                <div>
                  <RatingStars rating={shop.rating} size={11} filledColor="#6E7F77" emptyColor={isDark ? "rgba(255,255,255,.15)" : "rgba(0,0,0,.12)"} />
                  <div style={{ fontSize: 10, color: textTer }}>{shop.reviews} {tr.reviewUnit}</div>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {extras.reviews.map((rev, i) => (
                <div key={i} style={{ paddingBottom: i < extras.reviews.length - 1 ? 14 : 0, borderBottom: i < extras.reviews.length - 1 ? `1px solid ${border}` : "none" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
                    <div style={{ width: 34, height: 34, borderRadius: "50%", background: accentMuted, border: `1px solid ${accentBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: accent, flexShrink: 0 }}>
                      {(lang === "ar" ? rev.nameAr : rev.name)[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: textPri }}>{lang === "ar" ? rev.nameAr : rev.name}</div>
                      <div style={{ display: "flex", gap: 3, alignItems: "center", marginTop: 2 }}>
                        <RatingStars rating={rev.rating} size={10} filledColor="#6E7F77" emptyColor={isDark ? "rgba(255,255,255,.15)" : "rgba(0,0,0,.12)"} />
                        <span style={{ fontSize: 11, color: textTer, marginInlineStart: 4 }}>{rev.date}</span>
                      </div>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: textSec, lineHeight: 1.68, margin: 0, paddingInlineStart: 44 }}>
                    {lang === "ar" ? rev.textAr : rev.text}
                  </p>
                </div>
              ))}
            </div>
          </div>}

          {/* Similar shops */}
          {shops.filter(s => s.category === shop.category && s.directoryKey !== shop.directoryKey).length > 0 && (
            <div style={{ background: surface, borderRadius: 16, border: `1px solid ${border}`, padding: "18px 20px" }}>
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
                      <ShopMark name={s.name} accent={sc?.accent ?? "#60D394"} logoUrl={s.logo_url} size={34} />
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
                    ? `أرسل صورًا لـ ${shop.name} لمراجعتها. حتى ٥ صور، بإجمالي ٤ ميجابايت.`
                    : `Send photos for ${shop.name} for review. Up to 5 photos, 4 MB total.`}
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
                  color:isDark ? "#0B1710" : "#fff", fontSize:14, fontWeight:750,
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
        background: isDark ? "rgba(13,23,18,.97)" : "rgba(250,247,242,.97)",
        borderTop: `1px solid ${border}`,
        backdropFilter: "blur(20px)",
        padding: "12px 20px",
        paddingBottom: "max(12px, env(safe-area-inset-bottom, 12px))",
      }}>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", gap: 10 }}>
          {/* Message button */}
          <Link href={`/chat?shop=${shop.id}&source=${shop.source}`} style={{
            flex: 1, padding: "13px 0", borderRadius: 12,
            background: accent, color: isDark ? "#0B1710" : "#fff",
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

      <footer style={{ padding: "20px", textAlign: "center", fontSize: 12, color: textTer, borderTop: `1px solid ${border}` }}>
        {tr.footerCopy}
      </footer>

      <style>{`
        ::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}

export default function ShopDetailPage() {
  return (
    <Suspense fallback={<div style={{ minHeight:"100vh", background:"#0D1712" }} />}>
      <ShopDetailContent />
    </Suspense>
  );
}
