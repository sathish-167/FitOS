"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DayData {
  day: string;
  calories: number;
  duration: number;
  type?: string;
}

interface WeeklyChartProps {
  data: DayData[];
}

export default function WeeklyChart({ data }: WeeklyChartProps) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="day" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip
          content={({ active, payload, label }) => {
            if (active && payload?.length) {
              const d = payload[0].payload as DayData;
              return (
                <div className="rounded-lg border bg-background p-3 shadow-sm text-sm space-y-1">
                  <p className="font-medium">{label}</p>
                  {d.type && <p className="text-muted-foreground">{d.type}</p>}
                  <p>{d.calories} kcal</p>
                  <p>{d.duration} min</p>
                </div>
              );
            }
            return null;
          }}
        />
        <Bar
          dataKey="calories"
          radius={[4, 4, 0, 0]}
          fill="#a855f7"
          className="fill-purple-500"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
