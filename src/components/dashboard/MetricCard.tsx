import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  change?: number;
  changeType?: "positive" | "negative" | "neutral";
  borderColor?: string;
}

export default function MetricCard({
  label,
  value,
  unit,
  change,
  changeType = "neutral",
  borderColor = "border-purple-500",
}: MetricCardProps) {
  return (
    <Card className={`border-l-4 ${borderColor}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold">{value}</span>
            {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
          </div>
          {change !== undefined && (
            <Badge
              variant={changeType === "positive" ? "default" : changeType === "negative" ? "destructive" : "secondary"}
              className="flex items-center gap-1"
            >
              {changeType === "positive" ? (
                <TrendingUp className="h-3 w-3" />
              ) : changeType === "negative" ? (
                <TrendingDown className="h-3 w-3" />
              ) : null}
              {Math.abs(change)}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
