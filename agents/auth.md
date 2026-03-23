# Auth Agent

## Task
Build complete authentication system with NextAuth.js including login,
register, role-based access control, and gym onboarding.

## Files to Create

### src/lib/auth.ts
Configure NextAuth with:
- GoogleProvider (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET)
- CredentialsProvider (email + password with bcryptjs)
- PrismaAdapter for session persistence
- Callbacks:
  - session: attach user.id, user.role, user.gymId to session
  - jwt: attach role and gymId to token
- Pages: signIn: "/login"

### src/middleware.ts
- Protect all /dashboard routes — redirect to /login if no session
- Protect all /api routes except /api/auth
- Read user role from token
- Allow ADMIN only to /dashboard/settings/gym

### src/app/(auth)/login/page.tsx
- Email + password form using react-hook-form + Zod
- Zod schema: email (valid email), password (min 6 chars)
- On submit: call signIn("credentials", { email, password })
- Show error toast on failure
- "Continue with Google" button: signIn("google")
- Link to /register

### src/app/(auth)/register/page.tsx
- Fields: name, email, password, confirmPassword, role (CLIENT/TRAINER)
- Zod schema: validate all fields, passwords must match
- On submit: POST /api/auth/register
- Redirect to /onboarding after success

### src/app/api/auth/register/route.ts
- Validate body with Zod
- Check if email already exists
- Hash password with bcryptjs (salt rounds: 12)
- Create User in DB with Prisma
- Return 201 with user id

### src/app/(auth)/onboarding/page.tsx
- Shown after first login
- If role is ADMIN: show gym creation form
  - Fields: gym name, subdomain (auto-generated from name, editable)
  - POST /api/gym/create
- If role is CLIENT/TRAINER: show goal setup form
  - Fields: goal (LOSE_WEIGHT/BUILD_MUSCLE/MAINTAIN), target weight,
    activity level
  - POST /api/user/setup
- Redirect to /dashboard after completion

### src/app/api/gym/create/route.ts
- Auth check: only ADMIN role
- Validate: name, subdomain (lowercase, no spaces, unique)
- Create Gym in DB
- Update user.gymId and user.role = ADMIN
- Return gym id

### src/app/api/user/setup/route.ts
- Auth check: authenticated user
- Update user profile: goal, targetWeight, activityLevel
- Return updated user

### src/components/auth/UserMenu.tsx
- Avatar dropdown in header
- Show: name, email, role badge
- Links: Profile, Settings, Sign out

## Zod Schemas (src/lib/validations/auth.ts)
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
})

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  confirmPassword: z.string(),
  role: z.enum(["CLIENT", "TRAINER"])
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
})

## Dependencies to Install
npm install bcryptjs @types/bcryptjs
npm install @auth/prisma-adapter

## Verify
- Can register new user
- Can login with credentials
- Can login with Google
- /dashboard redirects to /login when not authenticated
- ADMIN sees gym settings, CLIENT does not
- Run: npm run build — zero errors