import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { aggregateWeeklyVolume } from "@/lib/analytics";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const logs = await prisma.workoutLog.findMany({
      where: { userId: session.user.id, date: { gte: oneYearAgo } },
      orderBy: { date: "asc" },
    });

    const volumeMap = aggregateWeeklyVolume(logs);

    // Build 365-day array
    const result: { date: string; volume: number }[] = [];
    const today = new Date();
    for (let i = 364; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0]!;
      result.push({ date: dateStr, volume: volumeMap[dateStr] ?? 0 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("[VOLUME]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
