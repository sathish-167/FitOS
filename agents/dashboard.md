# Dashboard Agent

## Task
Build the main dashboard page with real data from Prisma — metrics,
weekly activity chart, today's workout, body progress, nutrition summary,
and AI coach tip card.

## Files to Create

### src/app/(dashboard)/page.tsx
Server component. Fetch all data in parallel using Promise.all:
- Last 7 workout logs for current user
- Latest body metric entry
- Today's nutrition log
- Current workout plan (today's session)
- Latest AI conversation tip

### src/app/(dashboard)/layout.tsx
- Sidebar navigation (fixed left, 240px wide)
- Nav items: Dashboard, Workouts, Nutrition, Analytics, AI Coach, Settings
- Active state based on current pathname
- Top header: page title + UserMenu avatar
- Main content area with padding

### src/components/dashboard/MetricCard.tsx
Props: label, value, unit, change, changeType (positive/negative)
- Show value large, unit small
- Change badge: green if positive, red if negative
- Subtle colored left border per metric

### src/components/dashboard/WeeklyChart.tsx
"use client"
- Recharts BarChart
- X axis: Mon-Sun
- Y axis: calories burned
- Bar color: filled days purple, rest days gray
- Tooltip showing: day, workout type, duration, calories

### src/components/dashboard/BodyProgressChart.tsx
"use client"
- Recharts LineChart
- Two lines: weight (purple) and body fat % (teal)
- X axis: last 8 weeks
- Dot on each data point
- Responsive container

### src/components/dashboard/NutritionRing.tsx
"use client"
- Recharts PieChart (donut)
- Three segments: protein (purple), carbs (teal), fat (coral)
- Center text: total calories / goal
- Legend below: protein Xg, carbs Xg, fat Xg

### src/components/dashboard/TodayWorkoutCard.tsx
- Show today's planned workout name + muscle groups
- List first 3 exercises with sets x reps
- "Start Workout" button → navigates to /workouts/session

### src/components/dashboard/AiTipCard.tsx
- Fetch latest tip from AiConversation or generate one
- Purple accent card
- "Chat with AI Coach" link

### src/app/api/dashboard/metrics/route.ts
GET — returns:
- totalCaloriesBurned (last 7 days)
- activeMinutes (last 7 days)
- workoutsThisMonth (count)
- currentWeight (latest BodyMetric)
- weightChange (vs 30 days ago)
- weeklyActivity (array of 7 days with cal, duration, type)

## Data Fetching Pattern
Use Next.js server components with direct Prisma calls — no useEffect.
Example:
async function getDashboardData(userId: string) {
  const [metrics, bodyMetrics, nutritionToday] = await Promise.all([
    prisma.workoutLog.findMany({
      where: { userId, date: { gte: sevenDaysAgo } }
    }),
    prisma.bodyMetric.findFirst({
      where: { userId },
      orderBy: { date: "desc" }
    }),
    prisma.nutritionLog.findFirst({
      where: { userId, date: { gte: startOfToday } }
    })
  ])
  return { metrics, bodyMetrics, nutritionToday }
}

## Verify
- Dashboard loads with real data (seed DB if needed)
- All charts render without errors
- Responsive on mobile (sidebar collapses to bottom nav)
- Run: npm run build — zero errors