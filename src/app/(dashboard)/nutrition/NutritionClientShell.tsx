"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import FoodLogSection from "@/components/nutrition/FoodLogSection";
import WeeklyCalendarView from "@/components/nutrition/WeeklyCalendarView";
import { useRouter } from "next/navigation";

interface MealFood {
  name: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface MealsJson {
  breakfast: MealFood[];
  lunch: MealFood[];
  dinner: MealFood[];
  snacks: MealFood[];
}

interface DayData {
  date: string;
  calories: number;
  goal: number;
}

interface Props {
  initialMeals: MealsJson;
  weekDays: DayData[];
  calorieGoal: number;
}

const todayStr = new Date().toISOString().split("T")[0]!;

export default function NutritionClientShell({ initialMeals, weekDays, calorieGoal }: Props) {
  const router = useRouter();
  const [meals] = useState<MealsJson>(initialMeals);
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const handleRefresh = () => router.refresh();

  return (
    <div className="space-y-6">
      {/* Meal sections */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Today&apos;s Meals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 divide-y">
          {(["breakfast", "lunch", "dinner", "snacks"] as const).map((meal) => (
            <div key={meal} className="pt-4 first:pt-0">
              <FoodLogSection
                mealType={meal}
                foods={meals[meal]}
                onRefresh={handleRefresh}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Weekly calendar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">This Week</CardTitle>
        </CardHeader>
        <CardContent>
          <WeeklyCalendarView
            days={weekDays}
            onSelectDay={setSelectedDate}
            selectedDate={selectedDate}
          />
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Goal: {calorieGoal} kcal/day · Green = on track · Red = over
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
