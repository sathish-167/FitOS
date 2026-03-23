import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get("date");
    const date = dateStr ? new Date(dateStr) : new Date();
    date.setHours(0, 0, 0, 0);

    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);

    const log = await prisma.nutritionLog.findFirst({
      where: { userId: session.user.id, date: { gte: date, lt: nextDay } },
    });

    return NextResponse.json(log);
  } catch (error) {
    console.error("[NUTRITION_GET]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
