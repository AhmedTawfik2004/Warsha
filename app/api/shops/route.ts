const CACHE_SECONDS = 300;

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !anonKey) {
    console.error("Shop directory unavailable: Supabase public configuration is missing.");
    return Response.json({ error: "Shop directory is unavailable." }, { status: 500 });
  }

  const endpoint = new URL("/rest/v1/shops", supabaseUrl);
  endpoint.searchParams.set(
    "select",
    "id,name,area_ar,area_en,category_id,subcategory_id,rating,reviews,lat,lng,phone,tags_ar,tags_en",
  );
  endpoint.searchParams.set("order", "id.asc");

  // Keep reads compatible with the original shops schema; RLS restricts approved rows after migration.
  const response = await fetch(endpoint, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
    },
    next: { revalidate: CACHE_SECONDS, tags: ["shops"] },
  });

  if (!response.ok) {
    const details = await response.text();
    console.error("Shop directory request failed:", response.status, details.slice(0, 500));
    return Response.json({ error: "Shop directory is unavailable." }, { status: 502 });
  }

  const shops: unknown = await response.json();
  if (!Array.isArray(shops)) {
    console.error("Shop directory returned an invalid response.");
    return Response.json({ error: "Shop directory is unavailable." }, { status: 502 });
  }

  return Response.json(shops);
}
