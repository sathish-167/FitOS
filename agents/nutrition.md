# Nutrition Agent

## Task
Build the nutrition tracking module: daily food log, macro tracker,
meal plan generator using Claude AI, and weekly history.

## Files to Create

### src/app/(dashboard)/nutrition/page.tsx
Server component showing:
- Today's date header with calorie progress bar (eaten / goal)
- Macro summary cards: protein, carbs, fat (eaten / goal)
- Meal sections: Breakfast, Lunch, Dinner, Snacks
- Each section shows logged foods + "Add Food" button
- "Generate Meal Plan" button
- Weekly history calendar at bottom

### src/components/nutrition/MacroCard.tsx
Props: label, current, goal, color
- Progress bar filling to (current/goal) %
- Current value bold, goal muted
- Color: protein=purple, carbs=teal, fat=coral

### src/components/nutrition/FoodLogSection.tsx
"use client"
Props: mealType, foods, date
- List of logged food items:
  name, portion, calories, macros
  delete button per item
- "Add Food" button opens FoodSearchModal

### src/components/nutrition/FoodSearchModal.tsx
"use client"
- shadcn Dialog
- Search input → calls /api/nutrition/search?q=query
- Results list: food name, per 100g macros
- Portion input (grams) with live macro calculation
- "Add to [Meal]" button → POST /api/nutrition/logs/add

### src/app/api/nutrition/search/route.ts
GET ?q=query
- Call Open Food Facts API (free, no key needed):
  https://world.openfoodfacts.org/cgi/search.pl?search_terms={q}
  &json=true&fields=product_name,nutriments&page_size=10
- Map response to: { name, calories, protein, carbs, fat } per 100g
- Return array of results

### src/app/api/nutrition/logs/route.ts
GET  — fetch nutrition log for ?date=YYYY-MM-DD
POST — create or update today's nutrition log
  Upsert NutritionLog for userId + date
  Recalculate totals from all meals

### src/app/api/nutrition/logs/add/route.ts
POST — add single food item to a meal
  body: { mealType, food: { name, calories, protein, carbs, fat }, grams }
  Scale macros by (grams / 100)
  Upsert today's NutritionLog, push food into meals JSON

### src/app/api/nutrition/logs/delete/route.ts
DELETE — remove food item from meal
  body: { mealType, foodIndex, date }

### src/app/(dashboard)/nutrition/meal-plan/page.tsx
"use client" — AI-powered meal plan generator:
- Form fields:
  - Goal: Lose weight / Build muscle / Maintain
  - Calories target (number)
  - Dietary restrictions: None/Vegetarian/Vegan/Gluten-free
  - Number of days (1-7)
- "Generate Plan" button → POST /api/nutrition/generate-plan
- Display generated plan as day-by-day cards
- Each day: Breakfast, Lunch, Dinner, Snacks with foods + macros
- "Save Plan" button to persist

### src/app/api/nutrition/generate-plan/route.ts
POST — generate meal plan using Claude
- Auth check
- Build prompt with user goal, calories, restrictions
- Call Anthropic SDK:
  model: claude-opus-4-5
  Prompt: generate a {days}-day meal plan for someone who wants
  to {goal}. Daily target: {calories} kcal, {protein}g protein.
  Restrictions: {restrictions}.
  Return ONLY valid JSON array of days with meals.
- Parse and return JSON meal plan

### src/components/nutrition/WeeklyCalendarView.tsx
"use client"
- 7-day calendar row (current week)
- Each day shows: total calories as colored bar
  green if within 10% of goal, red if over, gray if no data
- Click day to view that day's log

## Calorie Goals (defaults, stored in User model — add fields)
Add to User model in Prisma:
  calorieGoal    Int     @default(2200)
  proteinGoal    Int     @default(160)
  carbsGoal      Int     @default(220)
  fatGoal        Int     @default(60)

Run: npx prisma migrate dev --name add-nutrition-goals

## Verify
- Can search for a food (Open Food Facts returns results)
- Can add food to a meal
- Macros update in real time
- Meal plan generates from Claude API
- Weekly calendar shows logged days
- Run: npm run build — zero errors