import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import ShopMark from "./ShopMark";
import type { DirectoryShop } from "../lib/useDirectoryShops";
import { CATEGORIES, type Lang } from "../lib/translations";

const CATEGORY_GLYPHS: Record<string, { fill: string; detail: string }> = {
  mechanical: { fill: "M5 18h14l-2-7H7z", detail: "M8 11V8h8v3M8 18v2m8-2v2" },
  interior: { fill: "M7 18V8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v10z", detail: "M9 10h6m-6 3h6M5 20h14" },
  exterior: { fill: "M3 15l2-6h14l2 6v4H3z", detail: "M7 9l2-4h6l2 4M6 15h.01M18 15h.01" },
  performance: { fill: "M4 19a8 8 0 1 1 16 0", detail: "M12 15l4-5M7 19h10" },
  diagnostics: { fill: "M6 8h12v10H6z", detail: "M9 11h2m2 0h2m-6 4h6M12 5v3" },
  tires: { fill: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18", detail: "M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10" },
  paint_wrap: { fill: "M5 5h14v8H5z", detail: "M12 13v7m-3 0h6M8 8h8" },
  car_protection: { fill: "M12 3l8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6z", detail: "M8 12l3 3 5-6" },
  car_wash: { fill: "M12 3s-5 6-5 10a5 5 0 0 0 10 0c0-4-5-10-5-10", detail: "M9 14a3 3 0 0 0 3 3" },
  glass_repair: { fill: "M4 5h16v14H4z", detail: "M8 8h8v8H8zM4 12h4m8 0h4" },
  car_ac: { fill: "M12 3v18M4 7l16 10M4 17L20 7", detail: "M9 5l3 2 3-2M9 19l3-2 3 2M4 11l3 1-1 3M20 11l-3 1 1 3" },
  auto_electric: { fill: "M13 2L5 13h6l-1 9 9-12h-6z", detail: "M13 2L5 13h6l-1 9 9-12h-6z" },
};

export function CategoryGlyph({ category, accent }: { category: string; accent: string }) {
  const glyph = CATEGORY_GLYPHS[category] ?? CATEGORY_GLYPHS.mechanical;
  return (
    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={glyph.fill} fill={accent} fillOpacity=".15" />
      <path d={glyph.detail} />
    </svg>
  );
}

function ReviewOdometer({ count }: { count: number }) {
  const [displayed, setDisplayed] = useState(count);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let startTime: number | null = null;
    let frame = 0;
    const animate = (time: number) => {
      if (startTime === null) startTime = time;
      const progress = Math.min((time - startTime) / 650, 1);
      setDisplayed(Math.round(count * progress));
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [count]);

  return <span className="job-ticket-odometer">{String(displayed).padStart(3, "0")}</span>;
}

export default function JobTicketCard({
  shop,
  lang,
  featured = false,
}: {
  shop: DirectoryShop;
  lang: Lang;
  featured?: boolean;
}) {
  const category = CATEGORIES.find(item => item.id === shop.category);
  const accent = category?.accent ?? "#2A7570";
  const ticketStyle: CSSProperties & { "--ticket-accent": string } = {
    "--ticket-accent": accent,
  };
  const rating = Number.isFinite(shop.rating) && shop.rating > 0 ? shop.rating : null;
  const ratingAngle = rating === null ? -90 : (rating / 5) * 180 - 90;

  return (
    <article
      className={`job-ticket-card${featured ? " job-ticket-featured" : ""}`}
      style={ticketStyle}
    >
      <div className="job-ticket-topline">
        <span className="job-ticket-number">#{String(shop.id).padStart(4, "0")}</span>
        <span className="job-ticket-category">
          <CategoryGlyph category={shop.category} accent={accent} />
          {lang === "ar" ? category?.ar : category?.en}
        </span>
        {shop.verified && <span className="job-ticket-verified">VERIFIED</span>}
      </div>

      <Link href={`/shop/${shop.id}?source=${shop.source}`} className="job-ticket-main">
        <div className="job-ticket-media">
          {shop.photos[0] ? (
            <Image
              src={shop.photos[0]}
              alt={shop.name}
              width={64}
              height={64}
              unoptimized
              className="job-ticket-photo"
            />
          ) : (
            <ShopMark name={shop.name} accent={accent} logoUrl={shop.logo_url} size={64} />
          )}
        </div>
        <div className="job-ticket-name-area">
          <h3>{shop.name}</h3>
          <span className="job-ticket-plate">{shop.area[lang]}</span>
        </div>
        <span className="job-ticket-rating" aria-label={rating === null ? (lang === "ar" ? "لا يوجد تقييم" : "No rating yet") : `${rating} out of 5`}>
          <svg width="46" height="31" viewBox="0 0 46 31" aria-hidden="true">
            <path d="M4 26a19 19 0 0 1 38 0" fill="none" stroke="var(--border-strong)" strokeWidth="3" strokeLinecap="round" />
            {rating !== null && (
              <>
                <path d="M4 26a19 19 0 0 1 38 0" fill="none" stroke="var(--signal-amber)" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(rating / 5) * 60} 60`} />
                <line
                  className="job-ticket-needle"
                  x1="23"
                  y1="26"
                  x2="23"
                  y2="10"
                  stroke="var(--signal-amber)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  style={{ "--gauge-angle": `${ratingAngle}deg` } as CSSProperties & { "--gauge-angle": string }}
                />
                <circle cx="23" cy="26" r="2.4" fill="var(--signal-amber)" />
              </>
            )}
          </svg>
          <strong>{rating === null ? "—" : rating.toFixed(1)}</strong>
        </span>
      </Link>

      <div className="job-ticket-footer">
        <span className="job-ticket-reviews">
          <ReviewOdometer count={shop.reviews} />
          <span>{lang === "ar" ? "مراجعة" : "reviews"}</span>
        </span>
        <Link href={`/chat?shop=${shop.id}&source=${shop.source}`} className="job-ticket-action">
          {lang === "ar" ? "تواصل مع الورشة" : "Contact workshop"}
        </Link>
      </div>
    </article>
  );
}
