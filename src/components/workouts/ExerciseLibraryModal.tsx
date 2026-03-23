"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EXERCISES, MUSCLE_GROUPS, type Exercise } from "@/data/exercises";
import { Search } from "lucide-react";

interface ExerciseLibraryModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (exercise: Exercise) => void;
}

export default function ExerciseLibraryModal({
  open,
  onClose,
  onAdd,
}: ExerciseLibraryModalProps) {
  const [query, setQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string>("All");

  const filtered = EXERCISES.filter((e) => {
    const matchesSearch = e.name.toLowerCase().includes(query.toLowerCase());
    const matchesGroup = selectedGroup === "All" || e.muscleGroup === selectedGroup;
    return matchesSearch && matchesGroup;
  });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Exercise Library</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search exercises..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex gap-2 flex-wrap">
            {MUSCLE_GROUPS.map((group) => (
              <Button
                key={group}
                size="sm"
                variant={selectedGroup === group ? "default" : "outline"}
                onClick={() => setSelectedGroup(group)}
              >
                {group}
              </Button>
            ))}
          </div>
        </div>

        <div className="overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
          {filtered.map((exercise) => (
            <button
              key={exercise.id}
              onClick={() => { onAdd(exercise); onClose(); }}
              className="text-left p-3 rounded-lg border hover:bg-muted transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-sm">{exercise.name}</p>
                  <p className="text-xs text-muted-foreground">{exercise.equipment}</p>
                </div>
                <Badge variant="secondary" className="text-xs shrink-0">
                  {exercise.muscleGroup}
                </Badge>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-2 text-center text-muted-foreground py-8">No exercises found.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
