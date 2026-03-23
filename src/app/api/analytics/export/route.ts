import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") ?? "workouts";

    let csv = "";
    const filename = `fitos-${type}-export.csv`;

    if (type === "workouts") {
      const logs = await prisma.workoutLog.findMany({
        where: { userId: session.user.id },
        orderBy: { date: "desc" },
      });
      csv = "date,duration_min,calories,exercises\n";
      for (const log of logs) {
        const exercises = JSON.stringify(log.exercises).replace(/"/g, '""');
        csv += `${new Date(log.date).toISOString()},${log.duration},${log.calories},"${exercises}"\n`;
      }
    } else if (type === "nutrition") {
      const logs = await prisma.nutritionLog.findMany({
        where: { userId: session.user.id },
        orderBy: { date: "desc" },
      });
      csv = "date,calories,protein_g,carbs_g,fat_g\n";
      for (const log of logs) {
        csv += `${new Date(log.date).toISOString()},${log.totalCalories},${log.protein},${log.carbs},${log.fat}\n`;
      }
    } else if (type === "metrics") {
      const metrics = await prisma.bodyMetric.findMany({
        where: { userId: session.user.id },
        orderBy: { date: "desc" },
      });
      csv = "date,weight_kg,body_fat_pct,notes\n";
      for (const m of metrics) {
        csv += `${new Date(m.date).toISOString()},${m.weight},${m.bodyFat ?? ""},${m.notes ?? ""}\n`;
      }
    } else {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("[EXPORT]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
