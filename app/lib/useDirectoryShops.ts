"use client";

import { useEffect, useState } from "react";
import { createClient } from "./supabase";
import { SHOPS } from "./translations";

export type DirectoryShop = {
  id: number;
  name: string;
  area: { ar: string; en: string };
  rating: number;
  reviews: number;
  category: string;
  subcategory: string | null;
  tags: { ar: string[]; en: string[] };
  lat: number | null;
  lng: number | null;
  phone: string | null;
  logo_url: string | null;
  photos: string[];
  description: string | null;
  source: "seed" | "database";
  directoryKey: string;
};

export function getDirectoryShopHref(shop: Pick<DirectoryShop, "id" | "source">) {
  return `/shop/${shop.id}?source=${shop.source}`;
}

export function getDirectoryChatHref(shop: Pick<DirectoryShop, "id" | "source">) {
  return `/chat?shop=${shop.id}&source=${shop.source}`;
}

function shopKey(shop: Pick<DirectoryShop, "name" | "area">) {
  return `${shop.name.trim().toLocaleLowerCase()}|${shop.area.en.trim().toLocaleLowerCase()}`;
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
    directoryKey: "",
  };
  shop.directoryKey = shopKey(shop);
  return shop;
}

const seededShops: DirectoryShop[] = SHOPS.map(shop => ({
  ...shop,
  logo_url: null,
  photos: [],
  description: null,
  source: "seed",
  directoryKey: shopKey(shop),
}));

export default function useDirectoryShops(): { shops: DirectoryShop[]; isLoading: boolean } {
  const [shops, setShops] = useState(seededShops);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const client = createClient();

    void (async () => {
      try {
        const { data, error } = await client
          .from("shops")
          .select("*")
          .order("id");
        if (error) {
          console.error("Failed to load public shops:", error);
          return;
        }
        if (!active) return;

        const merged = new Map(seededShops.map(shop => [shopKey(shop), shop]));
        for (const row of data ?? []) {
          const shop = toDirectoryShop(row);
          if (shop.id && shop.name) merged.set(shopKey(shop), shop);
        }
        const { data: mediaRows, error: mediaError } = await client
          .from("shop_media")
          .select("directory_key, logo_url, photos");
        if (mediaError?.code === "PGRST205") {
          console.warn("Shop media is unavailable until the admin shop migration is applied.");
        } else if (mediaError) {
          console.error("Failed to load public shop media:", mediaError);
        }

        const mediaByKey = new Map((mediaRows ?? []).map(row => [row.directory_key, row]));
        setShops(Array.from(merged.values()).map(shop => {
          const media = mediaByKey.get(shop.directoryKey);
          if (!media) return shop;
          return {
            ...shop,
            logo_url: shop.logo_url ?? media.logo_url,
            photos: shop.photos.length ? shop.photos : media.photos,
          };
        }));
      } catch (error) {
        console.error("Failed to load public shops:", error);
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return { shops, isLoading };
}
