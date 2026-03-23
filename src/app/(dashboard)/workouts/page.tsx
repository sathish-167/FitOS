import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/lib/button-variants";
import { Badge } from "@/components/ui/badge";
import { Plus, Dumbbell, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export default async function WorkoutsPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const [plans, recentLogs] = await Promise.all([
    prisma.workoutPlan.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.workoutLog.findMany({
      where: { userId: session.user.id },
      orderBy: { date: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Workouts</h2>
          <p className="text-muted-foreground">Manage your workout plans and track sessions.</p>
        </div>
        <Link href="/workouts/builder" className={buttonVariants()}>
          <Plus className="mr-2 h-4 w-4" />
          New Plan
        </Link>
      </div>

      {/* Workout Plans */}
      <div>
        <h3 className="font-semibold mb-3">My Plans</h3>
        {plans.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 gap-3">
              <Dumbbell className="h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">No workout plans yet.</p>
              <Link href="/workouts/builder" className={buttonVariants({ size: "sm" })}>
                Create your first plan
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => {
              type Ex = { name?: string; muscleGroup?: string; sets?: number; reps?: string };
              const exercises = plan.exercises as Ex[];
              const muscles = [...new Set(exercises.map((e) => e.muscleGroup).filter(Boolean))].slice(0, 3);
              return (
                <Card key={plan.id}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">{plan.name}</CardTitle>
                    <div className="flex gap-1 flex-wrap">
                      {muscles.map((m) => (
                        <Badge key={m} variant="secondary" className="text-xs">{m}</Badge>
                      ))}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">{exercises.length} exercises</p>
                    <div className="flex gap-2">
                      <Link
                        href={`/workouts/session?planId=${plan.id}`}
                        className={cn(buttonVariants({ size: "sm" }), "flex-1 justify-center")}
                      >
                        <Play className="mr-1 h-3 w-3" />
                        Start
                      </Link>
                      <Link
                        href={`/workouts/builder?planId=${plan.id}`}
                        className={cn(buttonVariants({ size: "sm", variant: "outline" }), "flex-1 justify-center")}
                      >
                        Edit
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Logs */}
      {recentLogs.length > 0 && (
        <div>
          <h3 className="font-semibold mb-3">Recent Sessions</h3>
          <Card>
            <div className="divide-y">
              {recentLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-medium">
                      {new Date(log.date).toLocaleDateString("en-US", {
                        weekday: "short", month: "short", day: "numeric",
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground">{log.duration} min</p>
                  </div>
                  <Badge variant="outline">{log.calories} kcal</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
