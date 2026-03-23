import { Card, CardContent } from "@/components/ui/card";
import { Flame } from "lucide-react";

interface StreakCardProps {
  currentStreak: number;
  longestStreak: number;
  totalWorkouts: number;
  thisMonthWorkouts: number;
}

function getMotivation(streak: number): string {
  if (streak === 0) return "Start your streak today!";
  if (streak < 3) return "Great start! Keep it going.";
  if (streak < 7) return "You're building momentum!";
  if (streak < 14) return "One week strong! Don't break the chain.";
  if (streak < 30) return "Two weeks! You're unstoppable.";
  return "Legendary consistency! 🏆";
}

export default function StreakCard({ currentStreak, longestStreak, totalWorkouts, thisMonthWorkouts }: StreakCardProps) {
  return (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Flame className={`h-8 w-8 ${currentStreak > 0 ? "text-orange-500" : "text-muted-foreground"}`} />
            <div>
              <p className="text-4xl font-bold">{currentStreak}</p>
              <p className="text-sm text-muted-foreground">day streak</p>
            </div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground italic">{getMotivation(currentStreak)}</p>

        <div className="grid grid-cols-3 gap-3 pt-2 border-t">
          <div className="text-center">
            <p className="text-lg font-bold">{longestStreak}</p>
            <p className="text-xs text-muted-foreground">best streak</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold">{totalWorkouts}</p>
            <p className="text-xs text-muted-foreground">total</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold">{thisMonthWorkouts}</p>
            <p className="text-xs text-muted-foreground">this month</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
