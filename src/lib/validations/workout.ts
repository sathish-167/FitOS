import { z } from "zod";

export const workoutPlanSchema = z.object({
  name: z.string().min(1, "Plan name is required"),
  exercises: z.array(
    z.object({
      exerciseId: z.string(),
      name: z.string(),
      muscleGroup: z.string().optional(),
      sets: z.number().int().min(1).max(20),
      reps: z.string(),
      weight: z.number().optional(),
      rest: z.number().default(60),
    })
  ),
});

export const workoutLogSchema = z.object({
  planId: z.string().optional(),
  duration: z.number().int().min(1),
  calories: z.number().optional(),
  exercises: z.array(z.unknown()),
});

export type WorkoutPlanInput = z.infer<typeof workoutPlanSchema>;
export type WorkoutLogInput = z.infer<typeof workoutLogSchema>;
