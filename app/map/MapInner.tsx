"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CategoryGlyph } from "../components/JobTicketCard";
import type { Lang } from "../lib/translations";

export interface MapShop {
  directoryKey: string;
  source: "database";
  id: number;
  name: string;
  area: { ar: string; en: string };
  rating: number;
  reviews: number;
  category: string;
  lat: number;
  lng: number;
  accent: string;
  phone?: string | null;
}

interface CairoMapProps {
  shops: MapShop[];
  theme: "dark" | "light";
  lang: Lang;
  selectedId: string | null;
}

const CAIRO_CENTER: [number, number] = [30.0444, 31.4];

function markerIcon(color: string, selected: boolean) {
  const size = selected ? 20 : 13;
  const ring = selected ? `box-shadow:0 0 0 4px ${color}30,0 3px 10px rgba(0,0,0,.4);` : `box-shadow:0 0 0 1.5px rgba(0,0,0,.18),0 2px 6px rgba(0,0,0,.3);`;
  return L.divIcon({
    className: "",
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2px solid #fff;${ring}transition:all .15s;"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 8)],
  });
}

function FlyToSelected({ shops, selectedId, markerRefs }: {
  shops: MapShop[];
  selectedId: string | null;
  markerRefs: React.MutableRefObject<Record<string, L.Marker | null>>;
}) {
  const map = useMap();
  useEffect(() => {
    if (selectedId == null) return;
    const shop = shops.find(s => s.directoryKey === selectedId);
    if (!shop) return;
    map.flyTo([shop.lat, shop.lng], 16, { duration: 0.85 });
    const marker = markerRefs.current[selectedId];
    if (marker) window.setTimeout(() => marker.openPopup(), 700);
  }, [selectedId, shops, map, markerRefs]);
  return null;
}

// ── Hover tooltip — appears on marker mouseover ───────────────────────────────
interface TooltipState {
  shop: MapShop;
  x: number;
  y: number;
}

export default function CairoMap({ shops, theme, lang, selectedId }: CairoMapProps) {
  const markerRefs = useRef<Record<string, L.Marker | null>>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const [isSatellite, setIsSatellite] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const openDirections = (shop: MapShop) => {
    const dest = `${shop.lat},${shop.lng}`;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          const src = `${pos.coords.latitude},${pos.coords.longitude}`;
          window.open(`https://maps.google.com/maps?saddr=${src}&daddr=${dest}&dirflg=d`, "_blank");
        },
        () => window.open(`https://maps.google.com/maps?daddr=${dest}&dirflg=d`, "_blank"),
        { timeout: 4000 }
      );
    } else {
      window.open(`https://maps.google.com/maps?daddr=${dest}&dirflg=d`, "_blank");
    }
  };

  // Attach hover listeners to each marker after they mount
  useEffect(() => {
    const cleanup: (() => void)[] = [];
    shops.forEach(shop => {
      const marker = markerRefs.current[shop.directoryKey];
      if (!marker) return;

      const handleOver = (e: L.LeafletMouseEvent) => {
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        setTooltip({ shop, x: e.originalEvent.clientX - rect.left, y: e.originalEvent.clientY - rect.top });
      };
      const handleMove = (e: L.LeafletMouseEvent) => {
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        setTooltip(prev => prev?.shop.directoryKey === shop.directoryKey ? { shop, x: e.originalEvent.clientX - rect.left, y: e.originalEvent.clientY - rect.top } : prev);
      };
      const handleOut = () => setTooltip(prev => prev?.shop.directoryKey === shop.directoryKey ? null : prev);

      marker.on("mouseover", handleOver);
      marker.on("mousemove", handleMove);
      marker.on("mouseout", handleOut);
      marker.on("popupopen", handleOut);

      cleanup.push(() => {
        marker.off("mouseover", handleOver);
        marker.off("mousemove", handleMove);
        marker.off("mouseout", handleOut);
        marker.off("popupopen", handleOut);
      });
    });
    return () => cleanup.forEach(fn => fn());
  }, [shops]);

  const tooltipBg   = "var(--bg-card)";
  const tooltipText = "var(--text-primary)";
  const tooltipSub  = "var(--text-tertiary)";
  const tooltipBorder = "var(--border)";

  return (
    <>
      <style>{`
        .leaflet-container {
          background: var(--bg-secondary);
          font-family: inherit;
          border-radius: var(--radius-lg);
        }
        .map-dark .leaflet-tile-pane {
          filter: invert(1) hue-rotate(180deg) brightness(0.92) contrast(0.88);
        }
        .map-dark.map-satellite .leaflet-tile-pane { filter: none; }

        .leaflet-popup-content-wrapper {
          background: var(--bg-card) !important;
          color: var(--text-primary) !important;
          border-radius: 14px !important;
          box-shadow: 0 8px 32px rgba(0,0,0,.2) !important;
          border: 1px solid var(--border) !important;
          padding: 0 !important;
          min-width: 210px;
        }
        .leaflet-popup-content { margin: 0 !important; padding: 0 !important; }
        .leaflet-popup-tip-container { display: none; }
        .leaflet-container a.leaflet-popup-close-button {
          color: var(--text-tertiary) !important;
          top: 10px !important;
          right: 10px !important;
          font-size: 18px !important;
          z-index: 10;
          line-height: 1 !important;
          width: auto !important;
          height: auto !important;
        }
        .leaflet-control-zoom {
          border: 1px solid var(--border) !important;
          border-radius: 10px !important;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,.12) !important;
        }
        .leaflet-control-zoom a {
          background: var(--bg-card) !important;
          color: var(--text-primary) !important;
          border-color: var(--border) !important;
          width: 32px !important;
          height: 32px !important;
          line-height: 32px !important;
          font-size: 15px !important;
          font-weight: 600 !important;
        }
        .leaflet-control-zoom a:hover {
          background: var(--accent-muted) !important;
          color: var(--accent) !important;
        }
        .leaflet-attribution-flag { display: none !important; }
        .leaflet-control-attribution {
          font-size: 9px !important;
          opacity: 0.4;
          background: transparent !important;
        }
        .warsha-map-hover-tooltip {
          pointer-events: none;
          position: absolute;
          z-index: 2000;
          transition: opacity .12s;
        }
      `}</style>

      <div ref={containerRef} style={{ position: "relative", height: "100%", width: "100%" }}>
        <MapContainer
          center={CAIRO_CENTER}
          zoom={11}
          scrollWheelZoom={true}
          zoomControl={true}
          className={`${theme === "dark" ? "map-dark" : ""} ${isSatellite ? "map-satellite" : ""}`}
          style={{ height: "100%", width: "100%", borderRadius: "var(--radius-lg)" }}
        >
          {isSatellite ? (
            <TileLayer attribution="&copy; Esri" url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
          ) : (
            <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          )}

          {shops.map(shop => (
            <Marker
              key={shop.directoryKey}
              position={[shop.lat, shop.lng]}
              icon={markerIcon(shop.accent, selectedId === shop.directoryKey)}
              ref={ref => { markerRefs.current[shop.directoryKey] = ref; }}
            >
              <Popup>
                <div className="map-job-ticket-popup" style={{ fontFamily: "inherit", padding: "16px 16px 14px", direction: lang === "ar" ? "rtl" : "ltr" }}>
                  {/* Category color stripe */}
                <div className="map-job-ticket-strip" style={{ background: `repeating-linear-gradient(135deg, ${shop.accent} 0 8px, transparent 8px 15px)` }} />

                {/* Ticket number and category */}
                <div className="map-job-ticket-meta">
                  <span>#{String(shop.id).padStart(4, "0")}</span>
                  <span className="map-job-ticket-category">
                    <CategoryGlyph category={shop.category} accent={shop.accent} />
                  </span>
                  </div>

                {/* Name */}
                <div style={{ fontWeight: 800, fontSize: 14, color: "var(--text-primary)", marginBottom: 3, marginTop: 4, lineHeight: 1.3 }}>
                  {shop.name}
                </div>

                  {/* Location */}
                  <div style={{ fontSize: 12, color: "var(--text-tertiary)", marginBottom: 10, display: "flex", alignItems: "center", gap: 4 }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 10c0 6-8 13-8 13s-8-7-8-13a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
                    </svg>
                    {shop.area[lang]}
                  </div>

                  {/* Rating row */}
                  <div style={{ fontSize: 12, marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ display: "flex", gap: 1 }}>
                      {[1,2,3,4,5].map(i => (
                        <svg key={i} width="11" height="11" viewBox="0 0 24 24" fill={i <= Math.round(shop.rating) ? "var(--signal-amber)" : "none"} stroke="var(--signal-amber)" strokeWidth="2">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                        </svg>
                      ))}
                    </div>
                    <span style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: 12 }}>{shop.rating > 0 ? shop.rating.toFixed(1) : "—"}</span>
                    {shop.reviews > 0 && (
                      <span style={{ color: "var(--text-tertiary)", fontSize: 11 }}>
                        {shop.reviews.toLocaleString()} {lang === "ar" ? "تقييم" : "reviews"}
                      </span>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                    <button
                      onClick={() => openDirections(shop)}
                      style={{
                        width: "100%", padding: "9px 0", borderRadius: 9,
                        background: shop.accent,
                        color: "#fff", border: "none",
                        cursor: "pointer", fontSize: 12, fontWeight: 700,
                        fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="3 11 22 2 13 21 11 13 3 11"/>
                      </svg>
                      {lang === "ar" ? "الاتجاهات" : "Get directions"}
                    </button>
                    <button
                      onClick={() => window.location.href = `/shop/${shop.id}?source=${shop.source}`}
                      style={{
                        width: "100%", padding: "9px 0", borderRadius: 9,
                        background: "var(--bg-secondary)", color: "var(--text-primary)",
                        border: "1px solid var(--border)",
                        cursor: "pointer", fontSize: 12, fontWeight: 600,
                        fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                      }}
                    >
                      {lang === "ar" ? "عرض الورشة" : "View workshop"}
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          <FlyToSelected shops={shops} selectedId={selectedId} markerRefs={markerRefs} />
        </MapContainer>

        {/* ── Satellite / Map toggle ── */}
        <div style={{ position: "absolute", top: 12, right: lang === "ar" ? "auto" : 12, left: lang === "ar" ? 12 : "auto", zIndex: 1000 }}>
          <button onClick={() => setIsSatellite(v => !v)} style={{
            padding: "7px 13px", borderRadius: 9, fontSize: 12, fontWeight: 600,
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            cursor: "pointer", fontFamily: "inherit",
            color: "var(--text-primary)",
            boxShadow: "0 2px 8px rgba(0,0,0,.14)",
            display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap",
          }}>
            {isSatellite ? (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                </svg>
                {lang === "ar" ? "خريطة عادية" : "Map view"}
              </>
            ) : (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                </svg>
                {lang === "ar" ? "قمر صناعي" : "Satellite"}
              </>
            )}
          </button>
        </div>

        {/* ── Hover tooltip ── */}
        {tooltip && (
          <div
            className="warsha-map-hover-tooltip"
            style={{
              left: tooltip.x + 14,
              top: tooltip.y - 54,
              background: tooltipBg,
              border: `1px solid ${tooltipBorder}`,
              borderRadius: 10,
              padding: "8px 12px",
              boxShadow: "0 4px 20px rgba(0,0,0,.18)",
              minWidth: 160,
              maxWidth: 220,
            }}
          >
            {/* Color stripe */}
            <div style={{ height: 2, background: tooltip.shop.accent, borderRadius: 2, marginBottom: 7 }} />
            <div style={{ fontSize: 13, fontWeight: 700, color: tooltipText, lineHeight: 1.3, marginBottom: 5 }}>
              {tooltip.shop.name}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ display: "flex", gap: 1 }}>
                {[1,2,3,4,5].map(i => (
                  <svg key={i} width="10" height="10" viewBox="0 0 24 24" fill={i <= Math.round(tooltip.shop.rating) ? "var(--signal-amber)" : "none"} stroke="var(--signal-amber)" strokeWidth="2">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                ))}
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: tooltipText }}>{tooltip.shop.rating}</span>
              {tooltip.shop.reviews > 0 && (
                <span style={{ fontSize: 11, color: tooltipSub }}>({tooltip.shop.reviews.toLocaleString()})</span>
              )}
            </div>
            <div style={{ fontSize: 11, color: tooltipSub, marginTop: 4, display: "flex", alignItems: "center", gap: 3 }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 10c0 6-8 13-8 13s-8-7-8-13a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
              </svg>
              {tooltip.shop.area[lang]}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
