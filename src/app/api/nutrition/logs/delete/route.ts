import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const deleteSchema = z.object({
  mealType: z.enum(["breakfast", "lunch", "dinner", "snacks"]),
  foodIndex: z.number().int().min(0),
  date: z.string().optional(),
});

interface MealFood {
  name: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface MealsJson {
  breakfast: MealFood[];
  lunch: MealFood[];
  dinner: MealFood[];
  snacks: MealFood[];
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body: unknown = await request.json();
    const parsed = deleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    const { mealType, foodIndex, date: dateStr } = parsed.data;
    const date = dateStr ? new Date(dateStr) : new Date();
    date.setHours(0, 0, 0, 0);
    const tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const log = await prisma.nutritionLog.findFirst({
      where: { userId: session.user.id, date: { gte: date, lt: tomorrow } },
    });

    if (!log) return NextResponse.json({ error: "Log not found" }, { status: 404 });

    const meals = log.meals as unknown as MealsJson;
    meals[mealType].splice(foodIndex, 1);

    const allFoods = Object.values(meals).flat();
    const totalCalories = allFoods.reduce((s, f) => s + f.calories, 0);
    const protein = allFoods.reduce((s, f) => s + f.protein, 0);
    const carbs = allFoods.reduce((s, f) => s + f.carbs, 0);
    const fat = allFoods.reduce((s, f) => s + f.fat, 0);

    const updated = await prisma.nutritionLog.update({
      where: { id: log.id },
      data: { meals: meals as object, totalCalories, protein, carbs, fat },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("[NUTRITION_DELETE]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
