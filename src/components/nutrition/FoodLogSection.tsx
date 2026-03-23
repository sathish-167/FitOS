"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import FoodSearchModal from "./FoodSearchModal";
import { Plus, Trash2 } from "lucide-react";

interface MealFood {
  name: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface FoodLogSectionProps {
  mealType: "breakfast" | "lunch" | "dinner" | "snacks";
  foods: MealFood[];
  date?: string;
  onRefresh: () => void;
}

const MEAL_LABELS: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snacks: "Snacks",
};

export default function FoodLogSection({ mealType, foods, date, onRefresh }: FoodLogSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [deletingIndex, setDeletingIndex] = useState<number | null>(null);

  const handleDelete = async (index: number) => {
    setDeletingIndex(index);
    try {
      await fetch("/api/nutrition/logs/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mealType, foodIndex: index, date }),
      });
      onRefresh();
    } finally {
      setDeletingIndex(null);
    }
  };

  const mealCalories = foods.reduce((s, f) => s + f.calories, 0);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-medium">{MEAL_LABELS[mealType]}</h3>
          {mealCalories > 0 && (
            <span className="text-sm text-muted-foreground">{mealCalories} kcal</span>
          )}
        </div>
        <Button size="sm" variant="ghost" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {foods.length === 0 ? (
        <p className="text-sm text-muted-foreground pl-1">No foods logged yet.</p>
      ) : (
        <div className="space-y-1">
          {foods.map((food, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2">
              <div>
                <p className="text-sm font-medium">{food.name}</p>
                <p className="text-xs text-muted-foreground">
                  {food.grams}g · {food.calories} kcal · P {food.protein}g · C {food.carbs}g · F {food.fat}g
                </p>
              </div>
              <button
                onClick={() => handleDelete(i)}
                disabled={deletingIndex === i}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <FoodSearchModal
        open={modalOpen}
        mealType={mealType}
        onClose={() => setModalOpen(false)}
        onAdded={onRefresh}
      />
    </div>
  );
}
