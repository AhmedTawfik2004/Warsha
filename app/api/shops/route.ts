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
    "id,slug,status,name,area_ar,area_en,category_id,subcategory_id,rating,reviews,verified,lat,lng,phone,whatsapp,logo_url,photos,description,tags_ar,tags_en",
  );
  endpoint.searchParams.set("status", "eq.approved");
  endpoint.searchParams.set("order", "id.asc");

  const response = await fetch(endpoint, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
    },
    next: { revalidate: CACHE_SECONDS, tags: ["shops"] },
  });

  if (!response.ok) {
    console.error("Shop directory request failed:", response.status);
    return Response.json({ error: "Shop directory is unavailable." }, { status: 502 });
  }

  const shops: unknown = await response.json();
  if (!Array.isArray(shops)) {
    console.error("Shop directory returned an invalid response.");
    return Response.json({ error: "Shop directory is unavailable." }, { status: 502 });
  }

  return Response.json(shops);
}
