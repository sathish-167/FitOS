"use client";

import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface PRRecord {
  exercise: string;
  weight: number;
  date: string;
  reps: string;
}

interface StrengthPoint {
  date: string;
  weight: number;
  reps: string;
}

interface StrengthChartProps {
  records: PRRecord[];
}

export default function StrengthChart({ records }: StrengthChartProps) {
  const exercises = records.map((r) => r.exercise);
  const [selected, setSelected] = useState(exercises[0] ?? "");
  const [data, setData] = useState<StrengthPoint[]>([]);
  const [loading, setLoading] = useState(false);

  const loadExercise = async (name: string | null) => {
    if (!name) return;
    setSelected(name);
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/strength?exercise=${encodeURIComponent(name)}`);
      const points = (await res.json()) as StrengthPoint[];
      setData(points.map((p) => ({
        ...p,
        label: new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      })));
    } finally {
      setLoading(false);
    }
  };

  const maxWeight = data.length > 0 ? Math.max(...data.map((d) => d.weight)) : 0;

  return (
    <div className="space-y-3">
      {exercises.length > 0 && (
        <Select value={selected} onValueChange={loadExercise}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select exercise" />
          </SelectTrigger>
          <SelectContent>
            {exercises.map((ex) => (
              <SelectItem key={ex} value={ex}>{ex}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {loading && <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Loading...</div>}

      {!loading && data.length > 0 && (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} domain={["auto", "auto"]} />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload as { weight: number; reps: string; label: string };
                const isPR = d.weight === maxWeight;
                return (
                  <div className="rounded-lg border bg-background p-3 shadow-sm text-sm">
                    <p className="font-medium">{label} {isPR && "⭐ PR"}</p>
                    <p>{d.weight} kg × {d.reps} reps</p>
                  </div>
                );
              }}
            />
            <Line type="monotone" dataKey="weight" stroke="#a855f7" dot={{ r: 3 }} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      )}

      {!loading && data.length === 0 && selected && (
        <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
          Click an exercise to load its strength history.
        </div>
      )}

      {exercises.length === 0 && (
        <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
          No workout data yet. Log some sessions to see strength progress.
        </div>
      )}
    </div>
  );
}
