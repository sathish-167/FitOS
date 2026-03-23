"use client";

import { useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import ExerciseLibraryModal from "@/components/workouts/ExerciseLibraryModal";
import { type Exercise } from "@/data/exercises";
import { GripVertical, Plus, Trash2, Save } from "lucide-react";

interface PlanExercise {
  id: string;
  exerciseId: string;
  name: string;
  muscleGroup?: string;
  sets: number;
  reps: string;
  weight?: number;
  rest: number;
}

function SortableRow({
  exercise,
  onChange,
  onDelete,
}: {
  exercise: PlanExercise;
  onChange: (id: string, field: keyof PlanExercise, value: string | number) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: exercise.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-2 rounded-lg border bg-background p-3">
      <button {...attributes} {...listeners} className="cursor-grab touch-none text-muted-foreground">
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <span className="font-medium text-sm truncate">{exercise.name}</span>
          {exercise.muscleGroup && (
            <Badge variant="secondary" className="text-xs shrink-0">{exercise.muscleGroup}</Badge>
          )}
        </div>
        <div className="grid grid-cols-4 gap-2">
          <div>
            <Label className="text-xs text-muted-foreground">Sets</Label>
            <Input
              type="number" min={1} max={20}
              value={exercise.sets}
              onChange={(e) => onChange(exercise.id, "sets", parseInt(e.target.value) || 1)}
              className="h-7 text-sm"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Reps</Label>
            <Input
              value={exercise.reps}
              onChange={(e) => onChange(exercise.id, "reps", e.target.value)}
              placeholder="8-12"
              className="h-7 text-sm"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">kg</Label>
            <Input
              type="number" min={0}
              value={exercise.weight ?? ""}
              onChange={(e) => onChange(exercise.id, "weight", parseFloat(e.target.value) || 0)}
              placeholder="0"
              className="h-7 text-sm"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Rest (s)</Label>
            <Input
              type="number" min={0}
              value={exercise.rest}
              onChange={(e) => onChange(exercise.id, "rest", parseInt(e.target.value) || 60)}
              className="h-7 text-sm"
            />
          </div>
        </div>
      </div>
      <button onClick={() => onDelete(exercise.id)} className="text-muted-foreground hover:text-destructive shrink-0">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function WorkoutBuilderPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planId = searchParams.get("planId");

  const [planName, setPlanName] = useState("My Workout Plan");
  const [exercises, setExercises] = useState<PlanExercise[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setExercises((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleAddExercise = useCallback((exercise: Exercise) => {
    setExercises((prev) => [
      ...prev,
      {
        id: `${exercise.id}-${Date.now()}`,
        exerciseId: exercise.id,
        name: exercise.name,
        muscleGroup: exercise.muscleGroup,
        sets: 3,
        reps: "8-12",
        rest: 60,
      },
    ]);
  }, []);

  const handleChange = useCallback(
    (id: string, field: keyof PlanExercise, value: string | number) => {
      setExercises((prev) =>
        prev.map((e) => (e.id === id ? { ...e, [field]: value } : e))
      );
    },
    []
  );

  const handleDelete = useCallback((id: string) => {
    setExercises((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const handleSave = async () => {
    if (!planName.trim()) { toast.error("Plan name is required"); return; }
    if (exercises.length === 0) { toast.error("Add at least one exercise"); return; }

    setIsSaving(true);
    try {
      const method = planId ? "PUT" : "POST";
      const url = planId ? `/api/workouts/plans/${planId}` : "/api/workouts/plans";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: planName, exercises }),
      });

      if (!res.ok) { toast.error("Failed to save plan"); return; }
      toast.success("Plan saved!");
      router.push("/workouts");
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Workout Builder</h2>
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? "Saving..." : "Save Plan"}
        </Button>
      </div>

      <div className="space-y-2 max-w-md">
        <Label htmlFor="planName">Plan Name</Label>
        <Input
          id="planName"
          value={planName}
          onChange={(e) => setPlanName(e.target.value)}
          placeholder="My Workout Plan"
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Exercises ({exercises.length})</h3>
          <Button size="sm" variant="outline" onClick={() => setModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Exercise
          </Button>
        </div>

        {exercises.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 gap-3">
              <p className="text-muted-foreground text-sm">No exercises added yet.</p>
              <Button size="sm" onClick={() => setModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Exercise
              </Button>
            </CardContent>
          </Card>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={exercises.map((e) => e.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2">
                {exercises.map((ex) => (
                  <SortableRow
                    key={ex.id}
                    exercise={ex}
                    onChange={handleChange}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      <ExerciseLibraryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={handleAddExercise}
      />
    </div>
  );
}
