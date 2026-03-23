import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/lib/button-variants";
import { Badge } from "@/components/ui/badge";
import { Dumbbell, Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  muscleGroup?: string;
}

interface TodayWorkoutCardProps {
  plan?: { name: string; exercises: Exercise[] } | null;
}

export default function TodayWorkoutCard({ plan }: TodayWorkoutCardProps) {
  if (!plan) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Today&apos;s Workout</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">No workout planned for today.</p>
          <Link href="/workouts/builder" className={buttonVariants({ size: "sm" })}>
            Create a Plan
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Dumbbell className="h-4 w-4 text-purple-500" />
          Today&apos;s Workout
        </CardTitle>
        <p className="font-semibold">{plan.name}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <ul className="space-y-1">
          {plan.exercises.slice(0, 3).map((ex, i) => (
            <li key={i} className="flex items-center justify-between text-sm">
              <span>{ex.name}</span>
              <div className="flex items-center gap-2">
                {ex.muscleGroup && (
                  <Badge variant="secondary" className="text-xs">{ex.muscleGroup}</Badge>
                )}
                <span className="text-muted-foreground">{ex.sets}×{ex.reps}</span>
              </div>
            </li>
          ))}
          {plan.exercises.length > 3 && (
            <li className="text-xs text-muted-foreground">
              +{plan.exercises.length - 3} more exercises
            </li>
          )}
        </ul>
        <Link href="/workouts/session" className={cn(buttonVariants({ size: "sm" }), "w-full justify-center")}>
          <Play className="mr-2 h-3 w-3" />
          Start Workout
        </Link>
      </CardContent>
    </Card>
  );
}
