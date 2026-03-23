import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { workoutPlanSchema } from "@/lib/validations/workout";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const plans = await prisma.workoutPlan.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(plans);
  } catch (error) {
    console.error("[PLANS_GET]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body: unknown = await request.json();
    const parsed = workoutPlanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const plan = await prisma.workoutPlan.create({
      data: {
        name: parsed.data.name,
        userId: session.user.id,
        exercises: parsed.data.exercises,
      },
    });

    return NextResponse.json(plan, { status: 201 });
  } catch (error) {
    console.error("[PLANS_POST]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
