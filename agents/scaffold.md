# Scaffold Agent

## Task
Set up the complete FitOS project from an empty Next.js app.

## Steps — execute in order

### 1. Init Next.js
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir

### 2. Install all dependencies
npm install @anthropic-ai/sdk @prisma/client prisma
npm install next-auth @auth/prisma-adapter
npm install @upstash/redis
npm install cloudinary
npm install stripe @stripe/stripe-js
npm install zod react-hook-form @hookform/resolvers
npm install recharts
npm install @dnd-kit/core @dnd-kit/sortable
npm install lucide-react
npm install -D @types/node

### 3. Install and init shadcn/ui
npx shadcn@latest init
npx shadcn@latest add button card input label form
npx shadcn@latest add dialog sheet tabs badge avatar
npx shadcn@latest add dropdown-menu separator skeleton toast

### 4. Init Prisma
npx prisma init

### 5. Create src/lib/ files
Create these singleton client files:
- src/lib/prisma.ts       → PrismaClient singleton
- src/lib/anthropic.ts    → Anthropic client singleton
- src/lib/cloudinary.ts   → Cloudinary config
- src/lib/upstash.ts      → Upstash Redis client
- src/lib/auth.ts         → NextAuth config with Google + Credentials

### 6. Create Prisma schema
Write prisma/schema.prisma with these models:

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  password      String?
  role          Role      @default(CLIENT)
  gymId         String?
  gym           Gym?      @relation(fields: [gymId], references: [id])
  workoutLogs   WorkoutLog[]
  nutritionLogs NutritionLog[]
  bodyMetrics   BodyMetric[]
  conversations AiConversation[]
  createdAt     DateTime  @default(now())
}

model Gym {
  id        String   @id @default(cuid())
  name      String
  subdomain String   @unique
  logo      String?
  planTier  PlanTier @default(FREE)
  members   User[]
  createdAt DateTime @default(now())
}

model WorkoutPlan {
  id        String   @id @default(cuid())
  name      String
  userId    String
  exercises Json
  createdAt DateTime @default(now())
}

model WorkoutLog {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  date      DateTime @default(now())
  duration  Int
  calories  Int
  exercises Json
}

model NutritionLog {
  id           String   @id @default(cuid())
  userId       String
  user         User     @relation(fields: [userId], references: [id])
  date         DateTime @default(now())
  meals        Json
  totalCalories Int
  protein      Float
  carbs        Float
  fat          Float
}

model BodyMetric {
  id       String   @id @default(cuid())
  userId   String
  user     User     @relation(fields: [userId], references: [id])
  date     DateTime @default(now())
  weight   Float
  bodyFat  Float?
  notes    String?
}

model AiConversation {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  messages  Json
  createdAt DateTime @default(now())
}

enum Role { ADMIN TRAINER CLIENT }
enum PlanTier { FREE PRO GYM }

### 7. Create .env.example
Copy all env variable names from CLAUDE.md

### 8. Create src/app layout
- src/app/layout.tsx          → root layout with Toaster
- src/app/(auth)/layout.tsx   → centered auth layout
- src/app/(dashboard)/layout.tsx → sidebar + header layout

### 9. Verify
Run: npx prisma generate
Run: npm run build
Fix any errors before finishing.