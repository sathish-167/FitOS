"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import RestTimer from "@/components/workouts/RestTimer";
import { Play, Pause, Square, CheckCircle2, Circle, Trophy } from "lucide-react";

interface ExerciseDef {
  exerciseId: string;
  name: string;
  muscleGroup?: string;
  sets: number;
  reps: string;
  weight?: number;
  rest: number;
}

interface SetState {
  weight: string;
  reps: string;
  done: boolean;
}

interface ExerciseState {
  def: ExerciseDef;
  sets: SetState[];
}

export default function SessionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planId = searchParams.get("planId");

  const [exercises, setExercises] = useState<ExerciseState[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [restOpen, setRestOpen] = useState(false);
  const [restDuration, setRestDuration] = useState(60);
  const [isSaving, setIsSaving] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    async function loadPlan() {
      if (!planId) { setIsLoading(false); return; }
      try {
        const res = await fetch(`/api/workouts/plans/${planId}`);
        if (!res.ok) throw new Error("Failed to load");
        const plan = (await res.json()) as { exercises: ExerciseDef[] };
        setExercises(
          plan.exercises.map((def) => ({
            def,
            sets: Array.from({ length: def.sets }, () => ({
              weight: String(def.weight ?? ""),
              reps: def.reps,
              done: false,
            })),
          }))
        );
      } catch {
        toast.error("Could not load plan");
      } finally {
        setIsLoading(false);
      }
    }
    void loadPlan();
  }, [planId]);

  useEffect(() => {
    if (running) {
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [running]);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const completedSets = exercises.flatMap((e) => e.sets).filter((s) => s.done).length;
  const totalSets = exercises.flatMap((e) => e.sets).length;

  const handleSetDone = useCallback(
    (exIdx: number, setIdx: number, restSecs: number) => {
      setExercises((prev) => {
        const next = prev.map((e, ei) =>
          ei === exIdx
            ? {
                ...e,
                sets: e.sets.map((s, si) =>
                  si === setIdx ? { ...s, done: !s.done } : s
                ),
              }
            : e
        );
        const wasNotDone = !prev[exIdx].sets[setIdx].done;
        if (wasNotDone) { setRestDuration(restSecs); setRestOpen(true); }
        return next;
      });
    },
    []
  );

  const handleFinish = async () => {
    setRunning(false);
    setIsSaving(true);
    try {
      const res = await fetch("/api/workouts/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          duration: Math.max(1, Math.floor(elapsed / 60)),
          exercises: exercises.map((e) => ({
            name: e.def.name,
            sets: e.sets.filter((s) => s.done).length,
            reps: e.sets[0]?.reps,
            weight: parseFloat(e.sets[0]?.weight ?? "0") || undefined,
          })),
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      toast.success("Workout saved!");
      router.push("/workouts");
    } catch {
      toast.error("Failed to save workout");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="flex items-center justify-center h-64">Loading...</div>;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Live Session</h2>
        <div className="flex items-center gap-2">
          <span className="font-mono text-lg">{formatTime(elapsed)}</span>
          <Button
            size="sm" variant="outline"
            onClick={() => setRunning((r) => !r)}
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button
            size="sm" variant="outline"
            onClick={() => { setRunning(false); setElapsed(0); }}
          >
            <Square className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>{completedSets} of {totalSets} sets</span>
          <span>{totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0}%</span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full bg-purple-500 transition-all duration-300"
            style={{ width: `${totalSets > 0 ? (completedSets / totalSets) * 100 : 0}%` }}
          />
        </div>
      </div>

      {exercises.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center py-12 gap-3">
            <p className="text-muted-foreground">No exercises loaded. Start an ad-hoc session or pick a plan.</p>
          </CardContent>
        </Card>
      )}

      {exercises.map((ex, exIdx) => (
        <Card key={exIdx}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              {ex.def.name}
              {ex.def.muscleGroup && (
                <Badge variant="secondary" className="text-xs">{ex.def.muscleGroup}</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-4 gap-2 text-xs font-medium text-muted-foreground px-2">
              <span>Set</span><span>Weight (kg)</span><span>Reps</span><span>Done</span>
            </div>
            {ex.sets.map((set, setIdx) => (
              <div
                key={setIdx}
                className={`grid grid-cols-4 gap-2 items-center rounded-lg p-2 transition-colors ${
                  set.done ? "bg-green-50 dark:bg-green-950/20" : "bg-muted/30"
                }`}
              >
                <span className="text-sm font-medium">{setIdx + 1}</span>
                <Input
                  type="number" min={0}
                  value={set.weight}
                  onChange={(e) =>
                    setExercises((prev) => prev.map((ex2, ei) =>
                      ei === exIdx
                        ? { ...ex2, sets: ex2.sets.map((s, si) => si === setIdx ? { ...s, weight: e.target.value } : s) }
                        : ex2
                    ))
                  }
                  className="h-8 text-sm"
                  disabled={set.done}
                />
                <Input
                  value={set.reps}
                  onChange={(e) =>
                    setExercises((prev) => prev.map((ex2, ei) =>
                      ei === exIdx
                        ? { ...ex2, sets: ex2.sets.map((s, si) => si === setIdx ? { ...s, reps: e.target.value } : s) }
                        : ex2
                    ))
                  }
                  className="h-8 text-sm"
                  disabled={set.done}
                />
                <button onClick={() => handleSetDone(exIdx, setIdx, ex.def.rest)}>
                  {set.done ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground" />
                  )}
                </button>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      {exercises.length > 0 && (
        <Button className="w-full" onClick={handleFinish} disabled={isSaving}>
          <Trophy className="mr-2 h-4 w-4" />
          {isSaving ? "Saving..." : "Finish Workout"}
        </Button>
      )}

      <RestTimer open={restOpen} seconds={restDuration} onSkip={() => setRestOpen(false)} />
    </div>
  );
}
