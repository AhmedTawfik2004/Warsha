"use client";

import { useEffect, useState } from "react";

export type DirectoryShop = {
  id: number;
  name: string;
  area: { ar: string; en: string };
  rating: number;
  reviews: number;
  verified: boolean;
  category: string;
  subcategory: string | null;
  tags: { ar: string[]; en: string[] };
  lat: number | null;
  lng: number | null;
  phone: string | null;
  logo_url: string | null;
  photos: string[];
  description: string | null;
  source: "database";
  directoryKey: string;
};

export function getDirectoryShopHref(shop: Pick<DirectoryShop, "id" | "source">) {
  return `/shop/${shop.id}?source=${shop.source}`;
}

export function getDirectoryChatHref(shop: Pick<DirectoryShop, "id" | "source">) {
  return `/chat?shop=${shop.id}&source=${shop.source}`;
}

function shopKey(shop: Pick<DirectoryShop, "name" | "area">) {
  const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");
  return `${normalize(shop.name)}|${normalize(shop.area.en)}`;
}

export function toDirectoryShop(row: Record<string, unknown>): DirectoryShop {
  const stringArray = (value: unknown) =>
    Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

  const shop: DirectoryShop = {
    id: Number(row.id),
    name: typeof row.name === "string" ? row.name : "",
    area: {
      ar: typeof row.area_ar === "string" ? row.area_ar : String(row.area_en ?? ""),
      en: typeof row.area_en === "string" ? row.area_en : String(row.area_ar ?? ""),
    },
    rating: Number(row.rating ?? 0),
    reviews: Number(row.reviews ?? 0),
    verified: row.verified === true,
    category: typeof row.category_id === "string" ? row.category_id : "",
    subcategory: typeof row.subcategory_id === "string" ? row.subcategory_id : null,
    tags: { ar: stringArray(row.tags_ar), en: stringArray(row.tags_en) },
    lat: typeof row.lat === "number" ? row.lat : null,
    lng: typeof row.lng === "number" ? row.lng : null,
    phone: typeof row.phone === "string" ? row.phone : typeof row.whatsapp === "string" ? row.whatsapp : null,
    logo_url: typeof row.logo_url === "string" ? row.logo_url : null,
    photos: stringArray(row.photos),
    description: typeof row.description === "string" ? row.description : null,
    source: "database",
    directoryKey: typeof row.slug === "string" && row.slug
      ? row.slug
      : shopKey({
        name: typeof row.name === "string" ? row.name : "",
        area: {
          ar: typeof row.area_ar === "string" ? row.area_ar : String(row.area_en ?? ""),
          en: typeof row.area_en === "string" ? row.area_en : String(row.area_ar ?? ""),
        },
      }),
  };
  return shop;
}

export default function useDirectoryShops(): {
  shops: DirectoryShop[];
  isLoading: boolean;
  error: string | null;
} {
  const [shops, setShops] = useState<DirectoryShop[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const response = await fetch("/api/shops", { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`Shop directory request failed with status ${response.status}`);
        }
        const rows: unknown = await response.json();
        if (!Array.isArray(rows)) {
          throw new Error("Shop directory response was not a list");
        }
        if (!active) return;

        const directoryShops = rows
          .filter((row): row is Record<string, unknown> => typeof row === "object" && row !== null)
          .map(toDirectoryShop)
          .filter(shop => shop.id > 0 && shop.name.length > 0);
        setShops(directoryShops);
        setError(null);
      } catch (cause) {
        const message = cause instanceof Error ? cause.message : "Unknown shop directory error";
        console.error("Failed to load public shops:", cause);
        if (active) setError(message);
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return { shops, isLoading, error };
}
