import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { gymCreateSchema } from "@/lib/validations/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json();
    const parsed = gymCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, subdomain } = parsed.data;

    const existing = await prisma.gym.findUnique({ where: { subdomain } });
    if (existing) {
      return NextResponse.json(
        { error: "Subdomain is already taken" },
        { status: 409 }
      );
    }

    const gym = await prisma.gym.create({
      data: { name, subdomain },
    });

    await prisma.user.update({
      where: { id: session.user.id },
      data: { gymId: gym.id, role: "ADMIN" },
    });

    return NextResponse.json({ id: gym.id }, { status: 201 });
  } catch (error) {
    console.error("[GYM_CREATE_ERROR]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
