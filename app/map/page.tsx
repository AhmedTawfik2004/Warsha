"use client";

import { Suspense, useState, useEffect, useCallback, useMemo, useRef, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "../components/Navbar";
import useDirectoryShops from "../lib/useDirectoryShops";
import { t, CATEGORIES, type Lang } from "../lib/translations";

function subscribeToSettings(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("warsha-settings-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("warsha-settings-change", onChange);
  };
}

function getThemeSnapshot(): "dark" | "light" {
  return localStorage.getItem("warsha-theme") === "light" ? "light" : "dark";
}

function getLangSnapshot(): Lang {
  return localStorage.getItem("warsha-lang") === "en" ? "en" : "ar";
}

function useThemeAndLang() {
  const theme = useSyncExternalStore<"dark" | "light">(subscribeToSettings, getThemeSnapshot, () => "dark");
  const lang = useSyncExternalStore<Lang>(subscribeToSettings, getLangSnapshot, () => "ar");
  const mounted = useSyncExternalStore<boolean>(subscribeToSettings, () => true, () => false);
  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    localStorage.setItem("warsha-theme", next);
    document.documentElement.setAttribute("data-theme", next);
    window.dispatchEvent(new Event("warsha-settings-change"));
  }, [theme]);
  const toggleLang = useCallback(() => {
    const next: Lang = lang === "ar" ? "en" : "ar";
    localStorage.setItem("warsha-lang", next);
    document.documentElement.setAttribute("lang", next);
    document.documentElement.setAttribute("dir", next === "ar" ? "rtl" : "ltr");
    window.dispatchEvent(new Event("warsha-settings-change"));
  }, [lang]);
  return { theme, lang, toggleTheme, toggleLang, mounted };
}

const CairoMap = dynamic(() => import("./MapInner"), {
  ssr: false,
  loading: () => (
    <div style={{ height: "100%", width: "100%", background: "var(--bg-secondary)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "var(--text-tertiary)", fontSize: 13, gap: 10 }}>
      <div style={{ width: 20, height: 20, borderRadius: "50%", border: "2px solid var(--accent)", borderTopColor: "transparent", animation: "spin 1s linear infinite" }} />
      <span>Loading map…</span>
    </div>
  ),
});

// ── SVG icons ─────────────────────────────────────────────────────────────────
function SearchIcon({ color }: { color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
    </svg>
  );
}
function LocateIcon({ color }: { color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="8" strokeWidth="1.5" strokeOpacity=".35"/>
    </svg>
  );
}
function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill={filled ? "#F59E0B" : "none"} stroke="#F59E0B" strokeWidth="2">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  );
}
function ChevronIcon({ color, dir }: { color: string; dir: "rtl" | "ltr" }) {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      style={{ transform: dir === "rtl" ? "rotate(180deg)" : "none" }}>
      <path d="M9 18l6-6-6-6"/>
    </svg>
  );
}
function PinIcon({ color }: { color: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 13-8 13s-8-7-8-13a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  );
}

function MapContent() {
  const { theme, lang, toggleTheme, toggleLang, mounted } = useThemeAndLang();
  const tr = t[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const isDark = theme === "dark";
  const { shops, isLoading: shopsLoading } = useDirectoryShops();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedCategory = searchParams.get("cat") ?? "";
  const categoryFilter = CATEGORIES.some(category => category.id === requestedCategory) ? requestedCategory : "";
  const requestNearby = searchParams.get("near") === "1" || searchParams.get("nearby") === "1";
  const requestedFocusId = searchParams.get("focus");

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showList, setShowList] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [nearMeActive, setNearMeActive] = useState(false);
  const [locationError, setLocationError] = useState("");
  const locationRequestedRef = useRef(false);

  const accent      = "var(--accent)";
  const textPrimary = "var(--text-primary)";
  const textSecondary = "var(--text-secondary)";
  const textTertiary  = "var(--text-tertiary)";
  const border      = "var(--border)";
  const cardBg      = "var(--bg-card)";
  const bgBase      = "var(--bg)";
  const bgPanel     = "var(--bg-secondary)";

  const mapShops = useMemo(() => shops.flatMap(s => {
    if (s.lat === null || s.lng === null) return [];
    return [{
      directoryKey: s.directoryKey, source: s.source,
      id: s.id, name: s.name, area: s.area, rating: s.rating, reviews: s.reviews,
      lat: s.lat, lng: s.lng,
      accent: CATEGORIES.find(c => c.id === s.category)?.accent ?? "#2D6A6F",
      category: s.category, phone: s.phone,
    }];
  }), [shops]);

  const requestUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError(lang === "ar" ? "الموقع غير مدعوم في هذا المتصفح." : "Location is not supported by this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        const location = { lat: position.coords.latitude, lng: position.coords.longitude };
        setUserLocation(location);
        setNearMeActive(true);
        setLocationError("");

        const candidates = mapShops.filter(shop =>
          (!categoryFilter || shop.category === categoryFilter) &&
          (!search || shop.name.toLowerCase().includes(search.toLowerCase()) ||
            shop.area[lang].toLowerCase().includes(search.toLowerCase()))
        );
        const distanceKm = (shop: typeof mapShops[number]) => {
          const toRadians = (degrees: number) => degrees * Math.PI / 180;
          const latDelta = toRadians(shop.lat - location.lat);
          const lngDelta = toRadians(shop.lng - location.lng);
          const haversine = Math.sin(latDelta / 2) ** 2 +
            Math.cos(toRadians(location.lat)) * Math.cos(toRadians(shop.lat)) *
            Math.sin(lngDelta / 2) ** 2;
          return 2 * 6371 * Math.asin(Math.sqrt(haversine));
        };
        const nearest = [...candidates].sort((a, b) => distanceKm(a) - distanceKm(b))[0];
        if (nearest) {
          setSelectedId(nearest.directoryKey);
          const params = new URLSearchParams(searchParams.toString());
          params.set("near", "1");
          params.set("focus", String(nearest.id));
          router.replace(`/map?${params.toString()}`, { scroll: false });
        }
      },
      () => {
        setNearMeActive(false);
        setLocationError(lang === "ar"
          ? "تعذر الوصول إلى موقعك. تحقق من إذن الموقع وحاول مرة أخرى."
          : "Could not access your location. Check location permission and try again.");
      },
      { timeout: 8_000, maximumAge: 60_000 },
    );
  }, [categoryFilter, lang, mapShops, router, search, searchParams]);

  useEffect(() => {
    if (!requestNearby || shopsLoading || locationRequestedRef.current) return;
    locationRequestedRef.current = true;
    requestUserLocation();
  }, [requestNearby, requestUserLocation, shopsLoading]);

  const handleNearMe = () => {
    if (nearMeActive) {
      setNearMeActive(false);
      setUserLocation(null);
      return;
    }
    requestUserLocation();
  };

  const focusedShop = mapShops.find(shop =>
    String(shop.id) === requestedFocusId &&
    (!categoryFilter || shop.category === categoryFilter)
  );

  const filteredShops = useMemo(() => {
    let shops = mapShops;
    if (categoryFilter) shops = shops.filter(shop => shop.category === categoryFilter);
    if (search) {
      const q = search.toLowerCase();
      shops = shops.filter(s => s.name.toLowerCase().includes(q) || s.area[lang].toLowerCase().includes(q));
    }
    if (nearMeActive && userLocation) {
      const dist = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
        const toRadians = (degrees: number) => degrees * Math.PI / 180;
        const latitudeDelta = toRadians(b.lat - a.lat);
        const longitudeDelta = toRadians(b.lng - a.lng);
        const haversine = Math.sin(latitudeDelta / 2) ** 2 +
          Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) *
          Math.sin(longitudeDelta / 2) ** 2;
        return 2 * 6371 * Math.asin(Math.sqrt(haversine));
      };
      shops = [...shops].sort((a, b) => dist(a, userLocation) - dist(b, userLocation)).slice(0, 15);
    } else if (categoryFilter) {
      shops = [...shops].sort((a, b) =>
        (b.rating ?? 0) - (a.rating ?? 0) || (b.reviews ?? 0) - (a.reviews ?? 0)
      );
    }
    return shops;
  }, [search, mapShops, lang, nearMeActive, userLocation, categoryFilter]);

  const visibleSelectedId = nearMeActive && userLocation
    ? filteredShops[0]?.directoryKey ?? selectedId
    : focusedShop?.directoryKey ?? selectedId;

  if (!mounted) return null;

  return (
    <div dir={dir} style={{ height: "100dvh", background: bgBase, color: textPrimary, display: "flex", flexDirection: "column", overflow: "hidden", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <Navbar lang={lang} theme={theme} onToggleLang={toggleLang} onToggleTheme={toggleTheme} />

      {/* ── Top toolbar ───────────────────────────────────────────── */}
      <div style={{ padding: "9px 14px", borderBottom: `1px solid ${border}`, background: bgPanel, display: "flex", alignItems: "center", gap: 9, flexShrink: 0 }}>

        {/* Back link */}
        <Link href="/"
          style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: textTertiary, textDecoration: "none", transition: "color .15s" }}
          onMouseEnter={e => (e.currentTarget.style.color = accent)}
          onMouseLeave={e => (e.currentTarget.style.color = textTertiary)}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            style={{ transform: dir === "rtl" ? "rotate(180deg)" : "none" }}>
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
          {tr.backToHome}
        </Link>

        {/* Search bar */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", background: cardBg, border: `1px solid ${border}`, borderRadius: 10, minWidth: 0 }}>
          <SearchIcon color={textTertiary} />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder={lang === "ar" ? "ابحث عن ورشة أو منطقة..." : "Search workshops or area..."}
            style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: textPrimary, fontSize: 13, fontFamily: "inherit", direction: dir, textAlign: dir === "rtl" ? "right" : "left", minWidth: 0 }}
          />
          {search && (
            <button onClick={() => setSearch("")} style={{ background: "none", border: "none", cursor: "pointer", color: textTertiary, fontSize: 16, lineHeight: 1, padding: 0, flexShrink: 0 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18M6 6l12 12"/>
              </svg>
            </button>
          )}
        </div>

        {/* Near me button */}
        <button onClick={handleNearMe} style={{
          flexShrink: 0, padding: "8px 13px", borderRadius: 10,
          border: `1px solid ${nearMeActive ? accent : border}`,
          background: nearMeActive ? accent : cardBg,
          color: nearMeActive ? "#fff" : textSecondary,
          fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
          display: "flex", alignItems: "center", gap: 5, whiteSpace: "nowrap",
          transition: "all .15s",
        }}>
          <LocateIcon color={nearMeActive ? "#fff" : accent} />
          {lang === "ar" ? "قريب مني" : "Near me"}
        </button>

        {/* Mobile list/map toggle */}
        <button onClick={() => setShowList(l => !l)} style={{
          flexShrink: 0, padding: "8px 13px", borderRadius: 10,
          border: `1px solid ${showList ? accent : border}`,
          background: showList ? accent : cardBg,
          color: showList ? "#fff" : textSecondary,
          fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
          whiteSpace: "nowrap", display: "none",
        }} className="warsha-toggle-btn">
          {showList
            ? (lang === "ar" ? "الخريطة" : "Map")
            : (lang === "ar" ? "القائمة" : "List")
          }
        </button>
      </div>

      {locationError && (
        <p role="alert" style={{ margin:0, padding:"7px 14px", background:isDark ? "rgba(203,139,132,.12)" : "#FFF0E8", color:isDark ? "var(--alert-text)" : "#9F3519", fontSize:12 }}>
          {locationError}
        </p>
      )}

      {/* ── Main area ─────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden", position: "relative" }}>

        {/* Sidebar */}
        <div style={{
          width: 272, flexShrink: 0,
          background: cardBg,
          borderInlineEnd: `1px solid ${border}`,
          display: "flex", flexDirection: "column", overflow: "hidden",
        }} className="warsha-sidebar">

          {/* Sidebar header */}
          <div style={{ padding: "10px 14px", borderBottom: `1px solid ${border}`, background: bgPanel, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: textSecondary, letterSpacing: "0.04em", textTransform: "uppercase" }}>
              {lang === "ar" ? "الورش" : "Workshops"}
            </span>
            <span style={{ fontSize: 13, fontWeight: 800, color: accent }}>{filteredShops.length}</span>
          </div>

          {/* Shop list */}
          <div style={{ flex: 1, overflowY: "auto" }}>
            {filteredShops.length === 0 ? (
              <div style={{ padding: "32px 16px", textAlign: "center", color: textTertiary, fontSize: 13 }}>
                {lang === "ar" ? "لا توجد نتائج" : "No results"}
              </div>
            ) : filteredShops.map(shop => {
              const cat = CATEGORIES.find(c => c.id === shop.category);
              const isSelected = selectedId === shop.directoryKey;
              const catName = lang === "ar" ? cat?.ar : cat?.en;
              return (
                <button key={shop.directoryKey}
                  onClick={() => { setSelectedId(shop.directoryKey); setShowList(false); }}
                  style={{
                    width: "100%", textAlign: dir === "rtl" ? "right" : "left", direction: dir,
                    display: "flex", alignItems: "center", gap: 11, padding: "10px 14px",
                    cursor: "pointer", fontFamily: "inherit",
                    background: isSelected ? (isDark ? "rgba(74,159,165,.08)" : "rgba(45,106,111,.06)") : "transparent",
                    border: "none", borderBottom: `1px solid ${border}`,
                    borderInlineStart: `2.5px solid ${isSelected ? accent : "transparent"}`,
                    transition: "background .12s",
                  }}
                  onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLButtonElement).style.background = isDark ? "rgba(255,255,255,.03)" : "rgba(35,31,26,.025)"; }}
                  onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
                >
                  {/* Category dot */}
                  <div style={{ width: 7, height: 7, borderRadius: "50%", flexShrink: 0, background: cat?.accent ?? accent, opacity: isSelected ? 1 : 0.7 }} />

                  {/* Text */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: isSelected ? 700 : 600, color: isSelected ? accent : textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", lineHeight: 1.3 }}>
                      {shop.name}
                    </div>
                    <div style={{ fontSize: 11, color: textTertiary, marginTop: 2, display: "flex", alignItems: "center", gap: 3 }}>
                      <PinIcon color={textTertiary} />
                      {shop.area[lang]}{catName ? ` · ${catName}` : ""}
                    </div>
                  </div>

                  {/* Rating */}
                  <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 3 }}>
                    <StarIcon filled={true} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: textSecondary }}>{shop.rating}</span>
                    <span style={{ fontSize: 10, color: textTertiary }}>({shop.reviews})</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Map panel */}
        <div style={{ flex: 1, position: "relative", minWidth: 0, padding: 10 }}>
          <div style={{ height: "100%", borderRadius: 14, overflow: "hidden", boxShadow: isDark ? "0 4px 24px rgba(0,0,0,.35)" : "0 4px 24px rgba(0,0,0,.1)" }}>
            <CairoMap shops={filteredShops} theme={theme} lang={lang} selectedId={visibleSelectedId} />
          </div>
        </div>
      </div>

      {/* ── Mobile full-screen list overlay ──────────────────────── */}
      {showList && (
        <div style={{ position: "fixed", inset: 0, top: "calc(var(--nav-h, 56px) + 50px)", zIndex: 30, background: cardBg, overflowY: "auto", direction: dir }}>
          <div style={{ padding: "10px 14px", borderBottom: `1px solid ${border}`, background: bgPanel, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: textSecondary }}>
              {filteredShops.length} {lang === "ar" ? "ورشة" : "workshops"}
            </span>
          </div>
          {filteredShops.map(shop => {
            const cat = CATEGORIES.find(c => c.id === shop.category);
            return (
              <button key={shop.directoryKey}
                onClick={() => { setSelectedId(shop.directoryKey); setShowList(false); }}
                style={{ width: "100%", textAlign: dir === "rtl" ? "right" : "left", direction: dir, display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", cursor: "pointer", fontFamily: "inherit", background: "transparent", border: "none", borderBottom: `1px solid ${border}` }}
              >
                <div style={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, background: cat?.accent ?? accent }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{shop.name}</div>
                  <div style={{ fontSize: 12, color: textTertiary, marginTop: 2, display: "flex", alignItems: "center", gap: 3 }}>
                    <PinIcon color={textTertiary} />
                    {shop.area[lang]}
                  </div>
                </div>
                <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 3 }}>
                  <StarIcon filled={true} />
                  <span style={{ fontSize: 13, fontWeight: 700, color: textSecondary }}>{shop.rating}</span>
                  <span style={{ fontSize: 10, color: textTertiary }}>({shop.reviews})</span>
                  <ChevronIcon color={textTertiary} dir={dir} />
                </div>
              </button>
            );
          })}
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 768px) {
          .warsha-sidebar { display: none !important; }
          .warsha-toggle-btn { display: flex !important; }
        }
      `}</style>
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense fallback={<div style={{ minHeight:"100vh", background:"var(--bg)" }} />}>
      <MapContent />
    </Suspense>
  );
}
