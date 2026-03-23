import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/lib/button-variants";
import { Bot } from "lucide-react";
import { cn } from "@/lib/utils";

interface AiTipCardProps {
  tip?: string | null;
}

export default function AiTipCard({ tip }: AiTipCardProps) {
  const defaultTip =
    "Log your workouts consistently to unlock personalized AI coaching insights tailored to your progress.";

  return (
    <Card className="border-purple-200 bg-purple-50 dark:bg-purple-950/20 dark:border-purple-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2 text-purple-700 dark:text-purple-300">
          <Bot className="h-4 w-4" />
          AI Coach Tip
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-purple-900 dark:text-purple-100">{tip ?? defaultTip}</p>
        <Link
          href="/ai-coach"
          className={cn(
            buttonVariants({ size: "sm", variant: "outline" }),
            "border-purple-300 text-purple-700 hover:bg-purple-100"
          )}
        >
          Chat with AI Coach
        </Link>
      </CardContent>
    </Card>
  );
}
