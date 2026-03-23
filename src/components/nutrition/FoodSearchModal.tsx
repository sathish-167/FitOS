"use client";

import { useState, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Search } from "lucide-react";

interface FoodResult {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface FoodSearchModalProps {
  open: boolean;
  mealType: string;
  onClose: () => void;
  onAdded: () => void;
}

export default function FoodSearchModal({ open, mealType, onClose, onAdded }: FoodSearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FoodResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selected, setSelected] = useState<FoodResult | null>(null);
  const [grams, setGrams] = useState("100");
  const [isAdding, setIsAdding] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`/api/nutrition/search?q=${encodeURIComponent(query)}`);
      const data = (await res.json()) as FoodResult[];
      setResults(data);
    } catch {
      toast.error("Search failed");
    } finally {
      setIsSearching(false);
    }
  }, [query]);

  const scale = parseFloat(grams) / 100;
  const preview = selected ? {
    calories: Math.round(selected.calories * scale),
    protein: Math.round(selected.protein * scale * 10) / 10,
    carbs: Math.round(selected.carbs * scale * 10) / 10,
    fat: Math.round(selected.fat * scale * 10) / 10,
  } : null;

  const handleAdd = async () => {
    if (!selected) return;
    setIsAdding(true);
    try {
      const res = await fetch("/api/nutrition/logs/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mealType, food: selected, grams: parseFloat(grams) }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(`${selected.name} added to ${mealType}`);
      onAdded();
      onClose();
    } catch {
      toast.error("Failed to add food");
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Add Food to {mealType.charAt(0).toUpperCase() + mealType.slice(1)}</DialogTitle>
        </DialogHeader>

        <div className="flex gap-2">
          <Input
            placeholder="Search food..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <Button onClick={handleSearch} disabled={isSearching} size="icon">
            <Search className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1">
          {isSearching && Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
          {!isSearching && results.map((food, i) => (
            <button
              key={i}
              onClick={() => setSelected(food)}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                selected?.name === food.name ? "border-purple-500 bg-purple-50 dark:bg-purple-950/20" : "hover:bg-muted"
              }`}
            >
              <p className="font-medium text-sm">{food.name}</p>
              <p className="text-xs text-muted-foreground">
                per 100g — {food.calories} kcal · P {food.protein}g · C {food.carbs}g · F {food.fat}g
              </p>
            </button>
          ))}
          {!isSearching && results.length === 0 && query && (
            <p className="text-center text-muted-foreground py-8 text-sm">No results. Try a different search.</p>
          )}
        </div>

        {selected && (
          <div className="border-t pt-4 space-y-3">
            <div className="space-y-1">
              <Label htmlFor="grams">Portion (grams)</Label>
              <Input
                id="grams" type="number" min={1} max={2000}
                value={grams} onChange={(e) => setGrams(e.target.value)}
              />
            </div>
            {preview && (
              <div className="grid grid-cols-4 gap-2 text-sm bg-muted rounded-lg p-3">
                <div className="text-center"><p className="font-bold">{preview.calories}</p><p className="text-xs text-muted-foreground">kcal</p></div>
                <div className="text-center"><p className="font-bold">{preview.protein}g</p><p className="text-xs text-muted-foreground">protein</p></div>
                <div className="text-center"><p className="font-bold">{preview.carbs}g</p><p className="text-xs text-muted-foreground">carbs</p></div>
                <div className="text-center"><p className="font-bold">{preview.fat}g</p><p className="text-xs text-muted-foreground">fat</p></div>
              </div>
            )}
            <Button className="w-full" onClick={handleAdd} disabled={isAdding}>
              {isAdding ? "Adding..." : `Add to ${mealType}`}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
