import { createHash } from "node:crypto";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@supabase/supabase-js";
import { SHOPS } from "../app/lib/translations";

type ExistingShop = {
  id: number;
  slug: string | null;
  name: string;
  area_ar: string | null;
  area_en: string | null;
  rating: number | null;
  reviews: number | null;
  phone: string | null;
  status: string;
};

type FinalShop = Pick<ExistingShop, "id" | "slug" | "name" | "area_ar" | "area_en" | "status">;

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function directoryKey(name: string, area: string) {
  return `${normalize(name)}|${normalize(area)}`;
}

function stableSlug(name: string, area: string) {
  const key = directoryKey(name, area);
  return `shop-${createHash("md5").update(key, "utf8").digest("hex")}`;
}

function groupByKey<T>(items: T[], getKey: (item: T) => string) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = getKey(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return groups;
}

async function main() {
  loadEnvConfig(process.cwd());
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the local environment.");
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: existingData, error: existingError } = await supabase
    .from("shops")
    .select("id,slug,name,area_ar,area_en,rating,reviews,phone,status")
    .order("id");

  let existing: ExistingShop[];
  let supportsSlug: boolean;
  if (existingError) {
    if (!/column shops\.(slug|status) does not exist/i.test(existingError.message)) {
      throw new Error(`Could not read existing shops: ${existingError.message}`);
    }

    const { data: legacyData, error: legacyError } = await supabase
      .from("shops")
      .select("id,name,area_ar,area_en,rating,reviews,phone")
      .order("id");
    if (legacyError) throw new Error(`Could not read existing shops: ${legacyError.message}`);
    existing = (legacyData ?? []).map(shop => ({ ...shop, slug: null, status: "approved" }));
    supportsSlug = false;
  } else {
    existing = existingData ?? [];
    supportsSlug = true;
  }

  const codeGroups = groupByKey(SHOPS, shop =>
    supportsSlug ? directoryKey(shop.name, shop.area.en) : String(shop.id),
  );
  const databaseGroups = groupByKey(existing, shop =>
    supportsSlug
      ? directoryKey(shop.name, shop.area_en || shop.area_ar || "")
      : String(shop.id),
  );
  const codeOnly = [...codeGroups.entries()].filter(([key]) => !databaseGroups.has(key));
  const databaseOnly = [...databaseGroups.entries()].filter(([key]) => !codeGroups.has(key));
  const codeDuplicates = [...codeGroups.entries()].filter(([, shops]) => shops.length > 1);
  const databaseDuplicates = [...databaseGroups.entries()].filter(([, shops]) => shops.length > 1);

  console.log(`Code shops: ${SHOPS.length}`);
  console.log(`Database shops before seed: ${existing.length}`);
  console.log(`Code-only shops: ${codeOnly.length}`);
  for (const [, shops] of codeOnly) {
    const shop = shops[0];
    console.log(`  CODE_ONLY ${shop.name} | ${shop.area.en}`);
  }
  console.log(`Database-only shops: ${databaseOnly.length}`);
  for (const [, shops] of databaseOnly) {
    const shop = shops[0];
    console.log(`  DATABASE_ONLY ${shop.name} | ${shop.area_en || shop.area_ar || ""}`);
  }

  if (codeDuplicates.length || databaseDuplicates.length) {
    for (const [, shops] of codeDuplicates) {
      console.error(`Duplicate code key: ${shops.map(shop => shop.name).join(" / ")}`);
    }
    for (const [, shops] of databaseDuplicates) {
      console.error(`Duplicate database key: ${shops.map(shop => `${shop.name} (id ${shop.id})`).join(" / ")}`);
    }
    throw new Error("Resolve duplicate normalized name + area entries before seeding.");
  }

  const payload = SHOPS.map(shop => {
    const key = supportsSlug
      ? directoryKey(shop.name, shop.area.en)
      : String(shop.id);
    const previous = databaseGroups.get(key)?.[0];
    const phone = shop.phone ?? previous?.phone ?? null;
    return {
      slug: previous?.slug || stableSlug(shop.name, shop.area.en),
      status: "approved",
      name: shop.name,
      area_ar: shop.area.ar,
      area_en: shop.area.en,
      category_id: shop.category,
      subcategory_id: shop.subcategory,
      rating: previous?.rating ?? shop.rating,
      reviews: previous?.reviews ?? shop.reviews,
      lat: shop.lat,
      lng: shop.lng,
      tags_ar: shop.tags.ar,
      tags_en: shop.tags.en,
      phone,
    };
  });

  if (supportsSlug) {
    const { error: seedError } = await supabase.from("shops").upsert(payload, { onConflict: "slug" });
    if (seedError) throw new Error(`Could not upsert shops: ${seedError.message}`);
  } else {
    const legacyPayload = SHOPS.map(shop => {
      const previous = databaseGroups.get(String(shop.id))?.[0];
      return {
        id: shop.id,
        name: shop.name,
        area_ar: shop.area.ar,
        area_en: shop.area.en,
        category_id: shop.category,
        subcategory_id: shop.subcategory,
        rating: previous?.rating ?? shop.rating,
        reviews: previous?.reviews ?? shop.reviews,
        lat: shop.lat,
        lng: shop.lng,
        tags_ar: shop.tags.ar,
        tags_en: shop.tags.en,
        phone: shop.phone ?? previous?.phone ?? null,
      };
    });
    const { error: seedError } = await supabase
      .from("shops")
      .upsert(legacyPayload, { onConflict: "id" });
    if (seedError) throw new Error(`Could not upsert shops by id: ${seedError.message}`);
  }

  let finalCount: number;
  let shownCount: number;
  if (supportsSlug) {
    const { data: finalData, error: finalError } = await supabase
      .from("shops")
      .select("id,slug,name,area_ar,area_en,status")
      .order("id");
    if (finalError) throw new Error(`Could not verify seeded shops: ${finalError.message}`);
    const finalRows: FinalShop[] = finalData ?? [];
    finalCount = finalRows.length;
    shownCount = finalRows.filter(shop => shop.status === "approved").length;
  } else {
    const { data: finalData, error: finalError } = await supabase
      .from("shops")
      .select("id,name,area_ar,area_en")
      .order("id");
    if (finalError) throw new Error(`Could not verify seeded shops: ${finalError.message}`);
    finalCount = finalData?.length ?? 0;
    shownCount = finalCount;
  }
  console.log(`Database shops after seed: ${finalCount}`);
  console.log(`Public shops shown by the site: ${shownCount}`);
  if (finalCount !== SHOPS.length || shownCount !== SHOPS.length) {
    throw new Error(
      "Database and site counts still differ; review the reported DB-only entries and duplicates, then rerun.",
    );
  }
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
