import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import BodyProgressChart from "@/components/analytics/BodyProgressChart";
import StrengthChart from "@/components/analytics/StrengthChart";
import VolumeHeatmap from "@/components/analytics/VolumeHeatmap";
import StreakCard from "@/components/analytics/StreakCard";
import PersonalRecords from "@/components/analytics/PersonalRecords";
import ExportButton from "@/components/analytics/ExportButton";
import { calculateStreak, getPersonalRecords, aggregateWeeklyVolume } from "@/lib/analytics";

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [bodyMetrics, allLogs, monthLogs] = await Promise.all([
    prisma.bodyMetric.findMany({
      where: { userId: session.user.id, date: { gte: ninetyDaysAgo } },
      orderBy: { date: "asc" },
    }),
    prisma.workoutLog.findMany({
      where: { userId: session.user.id, date: { gte: oneYearAgo } },
      orderBy: { date: "asc" },
    }),
    prisma.workoutLog.findMany({
      where: { userId: session.user.id, date: { gte: startOfMonth } },
    }),
  ]);

  // Body metrics — weekly averages
  const weeklyMetrics = (() => {
    const map = new Map<string, { weights: number[]; bodyFats: number[]; date: Date }>();
    for (const m of bodyMetrics) {
      const d = new Date(m.date);
      const ws = new Date(d);
      ws.setDate(d.getDate() - d.getDay());
      const key = ws.toISOString().split("T")[0]!;
      const entry = map.get(key) ?? { weights: [], bodyFats: [], date: ws };
      entry.weights.push(m.weight);
      if (m.bodyFat) entry.bodyFats.push(m.bodyFat);
      map.set(key, entry);
    }
    return Array.from(map.values()).map((v) => ({
      date: v.date.toISOString(),
      weight: +(v.weights.reduce((s, w) => s + w, 0) / v.weights.length).toFixed(1),
      bodyFat: v.bodyFats.length > 0 ? +(v.bodyFats.reduce((s, f) => s + f, 0) / v.bodyFats.length).toFixed(1) : null,
    }));
  })();

  // Streak & stats
  const currentStreak = calculateStreak(allLogs);
  const prMap = getPersonalRecords(allLogs);
  const volumeMap = aggregateWeeklyVolume(allLogs);

  // Longest streak calc
  const sortedLogs = [...allLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  let longestStreak = 0, tempStreak = 0;
  let lastDate: Date | null = null;
  for (const log of sortedLogs) {
    const d = new Date(log.date);
    d.setHours(0, 0, 0, 0);
    if (!lastDate) { tempStreak = 1; }
    else {
      const diff = Math.round((d.getTime() - lastDate.getTime()) / 86400000);
      tempStreak = diff === 1 ? tempStreak + 1 : 1;
    }
    longestStreak = Math.max(longestStreak, tempStreak);
    lastDate = d;
  }

  // PR records array
  const prRecords = Object.entries(prMap).map(([exercise, data]) => ({
    exercise,
    weight: data.weight,
    date: data.date.toISOString(),
    reps: data.reps,
  }));

  // 365-day volume array
  const today = new Date();
  const volumeData = Array.from({ length: 365 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (364 - i));
    const dateStr = d.toISOString().split("T")[0]!;
    return { date: dateStr, volume: volumeMap[dateStr] ?? 0 };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Analytics</h2>
          <p className="text-muted-foreground">Track your progress over time.</p>
        </div>
        <div className="flex gap-2">
          <ExportButton type="workouts" />
          <ExportButton type="nutrition" />
          <ExportButton type="metrics" />
        </div>
      </div>

      {/* Streak card */}
      <StreakCard
        currentStreak={currentStreak}
        longestStreak={longestStreak}
        totalWorkouts={allLogs.length}
        thisMonthWorkouts={monthLogs.length}
      />

      {/* Body progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Body Composition Progress</CardTitle>
        </CardHeader>
        <CardContent>
          {weeklyMetrics.length > 1 ? (
            <BodyProgressChart data={weeklyMetrics} />
          ) : (
            <p className="text-sm text-muted-foreground py-12 text-center">
              Log body metrics to see your progress chart.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Strength progress */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Strength Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <StrengthChart records={prRecords} />
          </CardContent>
        </Card>

        {/* Personal records */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Personal Records</CardTitle>
          </CardHeader>
          <CardContent>
            <PersonalRecords records={prRecords} />
          </CardContent>
        </Card>
      </div>

      {/* Volume heatmap */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Training Volume (Last 12 Months)</CardTitle>
        </CardHeader>
        <CardContent>
          <VolumeHeatmap data={volumeData} />
        </CardContent>
      </Card>
    </div>
  );
}
