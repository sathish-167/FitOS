import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const exerciseName = searchParams.get("exercise");

    const logs = await prisma.workoutLog.findMany({
      where: { userId: session.user.id },
      orderBy: { date: "asc" },
    });

    interface ExEntry { name?: string; weight?: number; reps?: string | number; }

    if (exerciseName) {
      // Return data for specific exercise
      const points: { date: string; weight: number; reps: string }[] = [];
      for (const log of logs) {
        const exercises = log.exercises as ExEntry[];
        if (!Array.isArray(exercises)) continue;
        for (const ex of exercises) {
          if (ex.name?.toLowerCase() === exerciseName.toLowerCase() && ex.weight) {
            points.push({
              date: new Date(log.date).toISOString(),
              weight: ex.weight,
              reps: String(ex.reps ?? ""),
            });
          }
        }
      }
      return NextResponse.json(points);
    }

    // Return personal records for all exercises
    const prs: Record<string, { weight: number; date: string; reps: string }> = {};
    for (const log of logs) {
      const exercises = log.exercises as ExEntry[];
      if (!Array.isArray(exercises)) continue;
      for (const ex of exercises) {
        if (!ex.name || !ex.weight) continue;
        const existing = prs[ex.name];
        if (!existing || ex.weight > existing.weight) {
          prs[ex.name] = { weight: ex.weight, date: new Date(log.date).toISOString(), reps: String(ex.reps ?? "") };
        }
      }
    }

    const records = Object.entries(prs).map(([exercise, data]) => ({ exercise, ...data }));
    return NextResponse.json(records);
  } catch (error) {
    console.error("[STRENGTH]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
