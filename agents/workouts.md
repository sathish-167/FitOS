# Workouts Agent

## Task
Build the complete workout module: program builder with drag-and-drop,
exercise library, and live session tracker with timer.

## Files to Create

### src/app/(dashboard)/workouts/page.tsx
Server component showing:
- List of user's workout plans (cards)
- "Create New Plan" button
- This week's schedule (Mon-Sun with planned workouts)
- Recent workout logs table

### src/app/(dashboard)/workouts/builder/page.tsx
"use client" — workout plan builder:
- Plan name input at top
- Day selector tabs (Day 1 through Day 7)
- Exercise list per day using @dnd-kit/sortable for reordering
- "Add Exercise" button opens ExerciseLibraryModal
- Each exercise row shows:
  - Name, muscle group badge
  - Sets input, Reps input, Weight input, Rest input
  - Delete button
- "Save Plan" button → POST /api/workouts/plans

### src/components/workouts/ExerciseLibraryModal.tsx
"use client"
- shadcn Dialog
- Search input (filter by name)
- Filter buttons by muscle group: All, Chest, Back, Legs, Shoulders,
  Arms, Core, Cardio
- Exercise cards in grid: name, muscle group, equipment
- Click to add exercise to current day
- Preloaded with 40+ exercises as static data in
  src/data/exercises.ts

### src/data/exercises.ts
Export EXERCISES array with 40+ entries:
{
  id, name, muscleGroup, equipment, instructions
}
Include: Bench Press, Squat, Deadlift, Pull-up, OHP, Row, Lunges,
Leg Press, Bicep Curl, Tricep Dip, Plank, etc.

### src/app/(dashboard)/workouts/session/page.tsx
"use client" — live session tracker:
- Read active workout plan from URL param or localStorage
- Countdown/up timer (start/pause/stop)
- Exercise list with set tracking:
  - Each set row: weight input, reps input, done checkbox
  - Completed sets turn green
  - Rest timer popup after completing a set
- Progress bar: X of Y sets completed
- "Finish Workout" button → POST /api/workouts/logs

### src/components/workouts/RestTimer.tsx
"use client"
- shadcn Sheet sliding up from bottom
- Circular countdown based on exercise rest time
- "Skip Rest" button
- Sound ping when rest ends (optional)

### src/app/api/workouts/plans/route.ts
GET  — fetch all plans for current user
POST — create new plan
  body: { name, exercises (JSON) }
  validate with Zod
  save to WorkoutPlan model

### src/app/api/workouts/plans/[id]/route.ts
GET    — fetch single plan
PUT    — update plan
DELETE — delete plan (only owner)

### src/app/api/workouts/logs/route.ts
GET  — fetch workout logs (last 30 days, paginated)
POST — save completed workout session
  body: { planId, duration, exercises, calories }
  calories: estimate as duration * 7 if not provided
  save to WorkoutLog model

## Zod Schemas (src/lib/validations/workout.ts)
export const workoutPlanSchema = z.object({
  name: z.string().min(1),
  exercises: z.array(z.object({
    exerciseId: z.string(),
    name: z.string(),
    sets: z.number().min(1).max(20),
    reps: z.string(),
    weight: z.number().optional(),
    rest: z.number().default(60)
  }))
})

export const workoutLogSchema = z.object({
  planId: z.string().optional(),
  duration: z.number().min(1),
  calories: z.number().optional(),
  exercises: z.array(z.any())
})

## Verify
- Can create a workout plan with exercises
- Drag-and-drop reorders exercises correctly
- Session tracker timer works
- Sets can be marked as complete
- Workout log saves to DB on finish
- Run: npm run build — zero errors