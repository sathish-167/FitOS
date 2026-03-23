import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

interface OFFProduct {
  product_name?: string;
  nutriments?: {
    "energy-kcal_100g"?: number;
    proteins_100g?: number;
    carbohydrates_100g?: number;
    fat_100g?: number;
  };
}

interface OFFResponse {
  products?: OFFProduct[];
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");
    if (!q) return NextResponse.json({ error: "Query required" }, { status: 400 });

    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&json=true&fields=product_name,nutriments&page_size=10`;
    const res = await fetch(url, { headers: { "User-Agent": "FitOS/1.0" } });
    if (!res.ok) throw new Error("OpenFoodFacts API error");

    const data = (await res.json()) as OFFResponse;
    const results = (data.products ?? [])
      .filter((p) => p.product_name && p.nutriments)
      .map((p) => ({
        name: p.product_name!,
        calories: Math.round(p.nutriments!["energy-kcal_100g"] ?? 0),
        protein: Math.round((p.nutriments!.proteins_100g ?? 0) * 10) / 10,
        carbs: Math.round((p.nutriments!.carbohydrates_100g ?? 0) * 10) / 10,
        fat: Math.round((p.nutriments!.fat_100g ?? 0) * 10) / 10,
      }))
      .filter((r) => r.calories > 0);

    return NextResponse.json(results);
  } catch (error) {
    console.error("[NUTRITION_SEARCH]", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
