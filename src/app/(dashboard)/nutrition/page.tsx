import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/lib/button-variants";
import MacroCard from "@/components/nutrition/MacroCard";
import NutritionClientShell from "./NutritionClientShell";

export default async function NutritionPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [todayLog, weekLogs, user] = await Promise.all([
    prisma.nutritionLog.findFirst({
      where: { userId: session.user.id, date: { gte: today, lt: tomorrow } },
    }),
    prisma.nutritionLog.findMany({
      where: { userId: session.user.id, date: { gte: sevenDaysAgo } },
      orderBy: { date: "asc" },
    }),
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { calorieGoal: true, proteinGoal: true, carbsGoal: true, fatGoal: true },
    }),
  ]);

  const goals = {
    calories: user?.calorieGoal ?? 2200,
    protein: user?.proteinGoal ?? 160,
    carbs: user?.carbsGoal ?? 220,
    fat: user?.fatGoal ?? 60,
  };

  const caloriePct = goals.calories > 0
    ? Math.min(100, Math.round(((todayLog?.totalCalories ?? 0) / goals.calories) * 100))
    : 0;

  // Build 7-day calendar data
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sevenDaysAgo);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0]!;
    const log = weekLogs.find((l) => new Date(l.date).toISOString().split("T")[0] === dateStr);
    return { date: dateStr, calories: log?.totalCalories ?? 0, goal: goals.calories };
  });

  interface MealFood { name: string; grams: number; calories: number; protein: number; carbs: number; fat: number; }
  interface MealsJson { breakfast: MealFood[]; lunch: MealFood[]; dinner: MealFood[]; snacks: MealFood[]; }

  const meals: MealsJson = todayLog
    ? (todayLog.meals as unknown as MealsJson)
    : { breakfast: [], lunch: [], dinner: [], snacks: [] };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Nutrition</h2>
          <p className="text-muted-foreground">
            {today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>
        <Link href="/nutrition/meal-plan" className={buttonVariants({ variant: "outline" })}>
          Generate Meal Plan
        </Link>
      </div>

      {/* Calorie progress */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Daily Calories</CardTitle>
            <span className="text-sm font-bold">
              {todayLog?.totalCalories ?? 0} / {goals.calories} kcal
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-orange-400 transition-all duration-500"
              style={{ width: `${caloriePct}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Macros */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Macros</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <MacroCard label="Protein" current={Math.round(todayLog?.protein ?? 0)} goal={goals.protein} color="purple" />
          <MacroCard label="Carbohydrates" current={Math.round(todayLog?.carbs ?? 0)} goal={goals.carbs} color="teal" />
          <MacroCard label="Fat" current={Math.round(todayLog?.fat ?? 0)} goal={goals.fat} color="coral" />
        </CardContent>
      </Card>

      {/* Meals — client shell for interactivity */}
      <NutritionClientShell initialMeals={meals} weekDays={weekDays} calorieGoal={goals.calories} />
    </div>
  );
}
