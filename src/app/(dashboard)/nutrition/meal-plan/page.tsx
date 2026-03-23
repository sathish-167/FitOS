"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles } from "lucide-react";

const schema = z.object({
  goal: z.enum(["LOSE_WEIGHT", "BUILD_MUSCLE", "MAINTAIN"]),
  calories: z.number().int().min(1000).max(5000),
  restrictions: z.enum(["None", "Vegetarian", "Vegan", "Gluten-free"]),
  days: z.number().int().min(1).max(7),
});

type FormValues = z.infer<typeof schema>;

interface Meal {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  foods: string[];
}

interface DayPlan {
  day: number;
  meals: {
    breakfast: Meal;
    lunch: Meal;
    dinner: Meal;
    snacks: Meal;
  };
  totalCalories: number;
  totalProtein: number;
}

export default function MealPlanPage() {
  const [plan, setPlan] = useState<DayPlan[] | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { goal: "BUILD_MUSCLE", calories: 2500, restrictions: "None", days: 7 },
  });

  const onSubmit = async (data: FormValues) => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/nutrition/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed");
      const json = (await res.json()) as { plan: DayPlan[] };
      setPlan(json.plan);
      toast.success("Meal plan generated!");
    } catch {
      toast.error("Failed to generate plan. Check your AI API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">AI Meal Planner</h2>
        <p className="text-muted-foreground">Generate a personalized meal plan with Claude AI.</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="goal">Goal</Label>
              <select id="goal" {...register("goal")} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="LOSE_WEIGHT">Lose Weight</option>
                <option value="BUILD_MUSCLE">Build Muscle</option>
                <option value="MAINTAIN">Maintain</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="calories">Daily Calories</Label>
              <Input id="calories" type="number" {...register("calories", { valueAsNumber: true })} />
              {errors.calories && <p className="text-xs text-destructive">{errors.calories.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="restrictions">Dietary Restrictions</Label>
              <select id="restrictions" {...register("restrictions")} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="None">None</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Gluten-free">Gluten-free</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="days">Number of Days</Label>
              <Input id="days" type="number" min={1} max={7} {...register("days", { valueAsNumber: true })} />
            </div>
            <div className="col-span-2">
              <Button type="submit" className="w-full" disabled={isGenerating}>
                <Sparkles className="mr-2 h-4 w-4" />
                {isGenerating ? "Generating..." : "Generate Plan"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {isGenerating && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
        </div>
      )}

      {plan && (
        <div className="space-y-4">
          {plan.map((day) => (
            <Card key={day.day}>
              <CardHeader>
                <CardTitle className="text-base flex justify-between">
                  <span>Day {day.day}</span>
                  <span className="text-muted-foreground font-normal text-sm">
                    {day.totalCalories} kcal · {day.totalProtein}g protein
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {(["breakfast", "lunch", "dinner", "snacks"] as const).map((mealKey) => {
                    const meal = day.meals[mealKey];
                    return (
                      <div key={mealKey} className="rounded-lg border p-3 space-y-1">
                        <p className="text-xs font-medium text-muted-foreground capitalize">{mealKey}</p>
                        <p className="font-medium text-sm">{meal.name}</p>
                        <ul className="text-xs text-muted-foreground list-disc list-inside space-y-0.5">
                          {meal.foods.map((f, i) => <li key={i}>{f}</li>)}
                        </ul>
                        <p className="text-xs text-purple-600">{meal.calories} kcal · P {meal.protein}g</p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
