import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MetricCard from "@/components/dashboard/MetricCard";
import WeeklyChart from "@/components/dashboard/WeeklyChart";
import NutritionRing from "@/components/dashboard/NutritionRing";
import TodayWorkoutCard from "@/components/dashboard/TodayWorkoutCard";
import AiTipCard from "@/components/dashboard/AiTipCard";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

async function getDashboardData(userId: string) {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [recentLogs, latestMetric, oldMetric, todayNutrition, latestPlan, latestConvo, user] =
    await Promise.all([
      prisma.workoutLog.findMany({
        where: { userId, date: { gte: sevenDaysAgo } },
        orderBy: { date: "asc" },
      }),
      prisma.bodyMetric.findFirst({ where: { userId }, orderBy: { date: "desc" } }),
      prisma.bodyMetric.findFirst({
        where: { userId, date: { lte: thirtyDaysAgo } },
        orderBy: { date: "desc" },
      }),
      prisma.nutritionLog.findFirst({ where: { userId, date: { gte: startOfToday } } }),
      prisma.workoutPlan.findFirst({ where: { userId }, orderBy: { createdAt: "desc" } }),
      prisma.aiConversation.findFirst({ where: { userId }, orderBy: { createdAt: "desc" } }),
      prisma.user.findUnique({
        where: { id: userId },
        select: { calorieGoal: true, proteinGoal: true, carbsGoal: true, fatGoal: true, name: true },
      }),
    ]);

  return { recentLogs, latestMetric, oldMetric, todayNutrition, latestPlan, latestConvo, user };
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const { recentLogs, latestMetric, oldMetric, todayNutrition, latestPlan, latestConvo, user } =
    await getDashboardData(session.user.id);

  // Build weekly chart data (last 7 days)
  const today = new Date();
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    const dayLogs = recentLogs.filter((l) => {
      const ld = new Date(l.date);
      return ld.toDateString() === d.toDateString();
    });
    return {
      day: DAYS[d.getDay()],
      calories: dayLogs.reduce((s, l) => s + l.calories, 0),
      duration: dayLogs.reduce((s, l) => s + l.duration, 0),
      type: dayLogs[0]
        ? (dayLogs[0].exercises as Array<{ name?: string }>)[0]?.name ?? "Workout"
        : undefined,
    };
  });

  const totalCaloriesBurned = recentLogs.reduce((s, l) => s + l.calories, 0);
  const activeMinutes = recentLogs.reduce((s, l) => s + l.duration, 0);
  const weightChange =
    latestMetric && oldMetric ? +(latestMetric.weight - oldMetric.weight).toFixed(1) : undefined;

  // Extract latest AI tip
  type Message = { role: string; content: string };
  const latestTip =
    latestConvo &&
    Array.isArray(latestConvo.messages) &&
    (latestConvo.messages as Message[]).filter((m) => m.role === "assistant").slice(-1)[0]?.content;

  // Extract plan exercises
  type ExerciseEntry = { name: string; sets: number; reps: string; muscleGroup?: string };
  const planExercises = latestPlan
    ? ((latestPlan.exercises as ExerciseEntry[]) ?? [])
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Welcome back, {session.user.name ?? "Athlete"}!
        </h2>
        <p className="text-muted-foreground">Here&apos;s your fitness snapshot for the week.</p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard label="Calories Burned" value={totalCaloriesBurned} unit="kcal" borderColor="border-orange-500" />
        <MetricCard label="Active Minutes" value={activeMinutes} unit="min" borderColor="border-teal-500" />
        <MetricCard
          label="Current Weight"
          value={latestMetric ? latestMetric.weight : "—"}
          unit={latestMetric ? "kg" : ""}
          change={weightChange}
          changeType={weightChange !== undefined ? (weightChange <= 0 ? "positive" : "negative") : "neutral"}
          borderColor="border-purple-500"
        />
        <MetricCard label="Workouts This Week" value={recentLogs.length} borderColor="border-blue-500" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Weekly Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <WeeklyChart data={weeklyData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Today&apos;s Nutrition</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <NutritionRing
              protein={todayNutrition?.protein ?? 0}
              carbs={todayNutrition?.carbs ?? 0}
              fat={todayNutrition?.fat ?? 0}
              totalCalories={todayNutrition?.totalCalories ?? 0}
              calorieGoal={user?.calorieGoal ?? 2200}
            />
          </CardContent>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TodayWorkoutCard
          plan={latestPlan ? { name: latestPlan.name, exercises: planExercises } : null}
        />
        <AiTipCard tip={latestTip || null} />
      </div>
    </div>
  );
}
