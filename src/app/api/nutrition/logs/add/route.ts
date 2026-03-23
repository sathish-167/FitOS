import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const addFoodSchema = z.object({
  mealType: z.enum(["breakfast", "lunch", "dinner", "snacks"]),
  food: z.object({
    name: z.string(),
    calories: z.number(),
    protein: z.number(),
    carbs: z.number(),
    fat: z.number(),
  }),
  grams: z.number().positive(),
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

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body: unknown = await request.json();
    const parsed = addFoodSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { mealType, food, grams } = parsed.data;
    const scale = grams / 100;
    const portion: MealFood = {
      name: food.name,
      grams,
      calories: Math.round(food.calories * scale),
      protein: Math.round(food.protein * scale * 10) / 10,
      carbs: Math.round(food.carbs * scale * 10) / 10,
      fat: Math.round(food.fat * scale * 10) / 10,
    };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const existing = await prisma.nutritionLog.findFirst({
      where: { userId: session.user.id, date: { gte: today, lt: tomorrow } },
    });

    const defaultMeals: MealsJson = { breakfast: [], lunch: [], dinner: [], snacks: [] };
    const meals: MealsJson = existing ? (existing.meals as unknown as MealsJson) : defaultMeals;
    meals[mealType].push(portion);

    const allFoods = Object.values(meals).flat();
    const totalCalories = allFoods.reduce((s, f) => s + f.calories, 0);
    const protein = allFoods.reduce((s, f) => s + f.protein, 0);
    const carbs = allFoods.reduce((s, f) => s + f.carbs, 0);
    const fat = allFoods.reduce((s, f) => s + f.fat, 0);

    const log = existing
      ? await prisma.nutritionLog.update({
          where: { id: existing.id },
          data: { meals: meals as object, totalCalories, protein, carbs, fat },
        })
      : await prisma.nutritionLog.create({
          data: { userId: session.user.id, meals: meals as object, totalCalories, protein, carbs, fat },
        });

    return NextResponse.json(log);
  } catch (error) {
    console.error("[NUTRITION_ADD]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
