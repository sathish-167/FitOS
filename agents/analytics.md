# Analytics Agent

## Task
Build the analytics page with body progress charts, strength progress
tracking, workout volume heatmap, streak counter, and CSV export.

## Files to Create

### src/app/(dashboard)/analytics/page.tsx
Server component. Fetch all analytics data:
- Body metrics (last 12 weeks)
- Workout logs (last 90 days)
- Personal records per exercise
- Streak data
Pass to client components as props.

### src/components/analytics/BodyProgressChart.tsx
"use client"
- Recharts ComposedChart
- Left Y axis: weight (kg)
- Right Y axis: body fat %
- Line for weight (purple), Line for body fat (teal)
- X axis: weekly dates
- Brush component for date range zoom
- Tooltip showing both values on hover

### src/components/analytics/StrengthChart.tsx
"use client"
Props: exerciseName, logs
- Recharts LineChart
- X axis: date of workout
- Y axis: weight lifted (kg)
- Show personal record point with star marker
- Exercise selector dropdown (top right of card)
  — shows all exercises user has logged
- On change: re-render chart for selected exercise

### src/components/analytics/VolumeHeatmap.tsx
"use client"
- GitHub-style contribution heatmap
- 52 columns (weeks) × 7 rows (days)
- Cell color intensity based on workout volume (sets × reps × weight)
- Color ramp: gray (no workout) → light purple → deep purple
- Tooltip on hover: date, workout type, total volume
- Build using SVG — do not use external heatmap library

### src/components/analytics/StreakCard.tsx
Props: currentStreak, longestStreak, totalWorkouts, thisMonthWorkouts
- Current streak: large number with fire icon
- Longest streak below
- Total workouts + this month workouts as smaller stats
- Motivational message based on streak length

### src/components/analytics/PersonalRecords.tsx
Props: records (array of { exercise, weight, date, reps })
- Table with columns: Exercise, Best Weight, Reps, Date
- Sorted by most recent PR
- Badge showing if PR was set this week

### src/app/api/analytics/body-metrics/route.ts
GET — returns last 90 days of body metrics for user
  orderBy: date asc
  Group by week: return weekly averages

### src/app/api/analytics/strength/route.ts
GET ?exercise=name — returns all logs for that exercise
  Extract weight from exercises JSON field
  Return array of { date, weight, reps }
  Calculate personal records (max weight per exercise)

### src/app/api/analytics/volume/route.ts
GET — returns last 365 days of workout data
  Each day: { date, volume (total sets*reps*weight), type }
  Used for heatmap rendering

### src/app/api/analytics/export/route.ts
GET ?type=workouts|nutrition|metrics
- Stream CSV response
- Set headers:
  Content-Type: text/csv
  Content-Disposition: attachment; filename="fitos-{type}-export.csv"
- Workouts CSV: date, type, duration, calories, exercises
- Nutrition CSV: date, calories, protein, carbs, fat
- Metrics CSV: date, weight, bodyFat

### src/components/analytics/ExportButton.tsx
"use client"
Props: type
- Button with download icon
- onClick: fetch /api/analytics/export?type={type}
  create blob URL and trigger download

## Analytics Calculations (src/lib/analytics.ts)
export function calculateStreak(logs: WorkoutLog[]): number
  Sort by date desc, count consecutive days with a workout

export function getPersonalRecords(logs: WorkoutLog[])
  For each unique exercise across all logs:
  find the max weight lifted → return as PR map

export function aggregateWeeklyVolume(logs: WorkoutLog[])
  Group logs