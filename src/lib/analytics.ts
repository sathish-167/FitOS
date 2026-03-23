import type { WorkoutLog } from "@prisma/client";

export function calculateStreak(logs: WorkoutLog[]): number {
  if (logs.length === 0) return 0;

  const sorted = [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  let currentDate = today;

  for (const log of sorted) {
    const logDate = new Date(log.date);
    logDate.setHours(0, 0, 0, 0);

    const diffDays = Math.round((currentDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0 || diffDays === 1) {
      streak++;
      currentDate = logDate;
    } else {
      break;
    }
  }

  return streak;
}

interface ExerciseEntry {
  name?: string;
  weight?: number;
  reps?: string | number;
}

export function getPersonalRecords(logs: WorkoutLog[]): Record<string, { weight: number; date: Date; reps: string }> {
  const records: Record<string, { weight: number; date: Date; reps: string }> = {};

  for (const log of logs) {
    const exercises = log.exercises as ExerciseEntry[];
    if (!Array.isArray(exercises)) continue;

    for (const ex of exercises) {
      if (!ex.name || !ex.weight) continue;
      const existing = records[ex.name];
      if (!existing || ex.weight > existing.weight) {
        records[ex.name] = {
          weight: ex.weight,
          date: new Date(log.date),
          reps: String(ex.reps ?? ""),
        };
      }
    }
  }

  return records;
}

export function aggregateWeeklyVolume(logs: WorkoutLog[]): Record<string, number> {
  const volume: Record<string, number> = {};

  for (const log of logs) {
    const dateStr = new Date(log.date).toISOString().split("T")[0]!;
    const exercises = log.exercises as ExerciseEntry[];
    if (!Array.isArray(exercises)) continue;

    let dayVolume = 0;
    for (const ex of exercises) {
      const sets = 3; // default
      const reps = parseInt(String(ex.reps ?? "10")) || 10;
      const weight = ex.weight ?? 0;
      dayVolume += sets * reps * weight;
    }

    volume[dateStr] = (volume[dateStr] ?? 0) + dayVolume;
  }

  return volume;
}
