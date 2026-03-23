"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface NutritionRingProps {
  protein: number;
  carbs: number;
  fat: number;
  totalCalories: number;
  calorieGoal: number;
}

const COLORS = ["#a855f7", "#14b8a6", "#f97316"];

export default function NutritionRing({
  protein,
  carbs,
  fat,
  totalCalories,
  calorieGoal,
}: NutritionRingProps) {
  const data = [
    { name: "Protein", value: protein * 4 },
    { name: "Carbs", value: carbs * 4 },
    { name: "Fat", value: fat * 9 },
  ].filter((d) => d.value > 0);

  const isEmpty = data.length === 0;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <ResponsiveContainer width={160} height={160}>
          <PieChart>
            <Pie
              data={isEmpty ? [{ name: "Empty", value: 1 }] : data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={75}
              dataKey="value"
              strokeWidth={0}
            >
              {isEmpty ? (
                <Cell fill="#e2e8f0" />
              ) : (
                data.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))
              )}
            </Pie>
            <Tooltip formatter={(value) => [`${Math.round((value as number) / 4)}g`, ""]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold">{totalCalories}</span>
          <span className="text-xs text-muted-foreground">/ {calorieGoal} kcal</span>
        </div>
      </div>
      <div className="flex gap-4 text-sm">
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded-full bg-purple-500" />
          Protein {protein}g
        </span>
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded-full bg-teal-500" />
          Carbs {carbs}g
        </span>
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded-full bg-orange-500" />
          Fat {fat}g
        </span>
      </div>
    </div>
  );
}
