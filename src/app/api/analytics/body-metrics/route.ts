import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const metrics = await prisma.bodyMetric.findMany({
      where: { userId: session.user.id, date: { gte: ninetyDaysAgo } },
      orderBy: { date: "asc" },
    });

    // Group by week
    const weeklyMap = new Map<string, { weights: number[]; bodyFats: number[]; date: Date }>();
    for (const m of metrics) {
      const d = new Date(m.date);
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const key = weekStart.toISOString().split("T")[0]!;

      const entry = weeklyMap.get(key) ?? { weights: [], bodyFats: [], date: weekStart };
      entry.weights.push(m.weight);
      if (m.bodyFat) entry.bodyFats.push(m.bodyFat);
      weeklyMap.set(key, entry);
    }

    const weekly = Array.from(weeklyMap.entries()).map(([, v]) => ({
      date: v.date.toISOString(),
      weight: +(v.weights.reduce((s, w) => s + w, 0) / v.weights.length).toFixed(1),
      bodyFat:
        v.bodyFats.length > 0
          ? +(v.bodyFats.reduce((s, f) => s + f, 0) / v.bodyFats.length).toFixed(1)
          : null,
    }));

    return NextResponse.json(weekly);
  } catch (error) {
    console.error("[BODY_METRICS]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
