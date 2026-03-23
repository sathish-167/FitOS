"use client";

import {
  ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, Brush,
} from "recharts";

interface DataPoint {
  date: string;
  weight: number;
  bodyFat: number | null;
}

export default function BodyProgressChart({ data }: { data: DataPoint[] }) {
  const formatted = data.map((d) => ({
    ...d,
    label: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={formatted} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
        <YAxis yAxisId="weight" tick={{ fontSize: 11 }} domain={["auto", "auto"]} />
        <YAxis yAxisId="fat" orientation="right" tick={{ fontSize: 11 }} domain={["auto", "auto"]} />
        <Tooltip
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            return (
              <div className="rounded-lg border bg-background p-3 shadow-sm text-sm space-y-1">
                <p className="font-medium">{label}</p>
                {payload.map((p) => (
                  <p key={p.name} style={{ color: p.color }}>
                    {p.name}: {p.value}
                    {p.name === "Weight" ? " kg" : "%"}
                  </p>
                ))}
              </div>
            );
          }}
        />
        <Legend />
        <Brush dataKey="label" height={20} stroke="#a855f7" />
        <Line yAxisId="weight" type="monotone" dataKey="weight" stroke="#a855f7" name="Weight" dot={{ r: 3 }} strokeWidth={2} />
        <Line yAxisId="fat" type="monotone" dataKey="bodyFat" stroke="#14b8a6" name="Body Fat %" dot={{ r: 3 }} strokeWidth={2} connectNulls />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
