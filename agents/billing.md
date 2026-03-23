# Billing Agent

## Task
Build Stripe subscription billing with 3 tiers, webhook handling,
feature gating, and a billing settings page.

## Pricing Tiers
- FREE:    0/mo  — 3 workout plans, no AI Coach, no analytics export
- PRO:    12/mo  — unlimited plans, AI Coach, all analytics, export
- GYM:    49/mo  — everything in Pro + multi-trainer, client management

## Files to Create

### src/app/(marketing)/pricing/page.tsx
Public page (outside dashboard layout):
- 3 pricing cards side by side
- FREE, PRO (highlighted as popular), GYM
- Feature list per tier with checkmarks
- CTA button per tier:
  FREE: "Get Started" → /register
  PRO/GYM: "Subscribe" → POST /api/billing/checkout

### src/app/api/billing/checkout/route.ts
POST — create Stripe Checkout Session
  body: { priceId }
  Auth check — must be logged in
  stripe.checkout.sessions.create({
    customer_email: user.email,
    line_items: [{ price: priceId, quantity: 1 }],
    mode: "subscription",
    success_url: "/dashboard/settings/billing?success=true",
    cancel_url: "/pricing"
    metadata: { userId: user.id }
  })
  Return { url } — client redirects to Stripe

### src/app/api/billing/portal/route.ts
POST — create Stripe Customer Portal session
  For managing/cancelling subscriptions
  Return { url } — client redirects to portal

### src/app/api/webhooks/stripe/route.ts
POST — handle Stripe webhook events
  Verify signature: stripe.webhooks.constructEvent(body, sig, secret)
  Handle events:
  - checkout.session.completed:
      update Gym.planTier based on priceId
      store stripeCustomerId and stripeSubscriptionId on Gym
  - customer.subscription.updated:
      update planTier
  - customer.subscription.deleted:
      set planTier back to FREE
  Return 200 immediately — process async if needed

### src/lib/stripe.ts
import Stripe from "stripe"
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-04-10"
})

export const PRICE_IDS = {
  PRO: process.env.STRIPE_PRO_PRICE_ID!,
  GYM: process.env.STRIPE_GYM_PRICE_ID!
}

### src/lib/feature-flags.ts
export function canUseAiCoach(planTier: PlanTier): boolean {
  return planTier === "PRO" || planTier === "GYM"
}
export function canExportData(planTier: PlanTier): boolean {
  return planTier === "PRO" || planTier === "GYM"
}
export function canAddTrainers(planTier: PlanTier): boolean {
  return planTier === "GYM"
}
export function maxWorkoutPlans(planTier: PlanTier): number {
  return planTier === "FREE" ? 3 : Infinity
}

### src/components/billing/UpgradePrompt.tsx
Props: feature, requiredPlan
- Shown when a FREE user tries to use a gated feature
- shadcn Dialog: "Upgrade to {requiredPlan} to use {feature}"
- "View Plans" button → /pricing
- "Maybe Later" to dismiss

### src/app/(dashboard)/settings/billing/page.tsx
Server component:
- Current plan badge (FREE / PRO / GYM)
- Next billing date (from Stripe subscription)
- "Manage Subscription" button → POST /api/billing/portal
- "Upgrade" button if on FREE → /pricing
- Invoice history table (last 5 invoices from Stripe)

## Feature Gating Pattern
Use in any server component or API route:
import { canUseAiCoach } from "@/lib/feature-flags"
import { getServerSession } from "next-auth"

const session = await getServerSession(authOptions)
const gym = await prisma.gym.findUnique({ where: { id: session.user.gymId }})

if (!canUseAiCoach(gym.planTier)) {
  // In API route: return NextResponse.json({ error: "Upgrade required" }, { status: 403 })
  // In page: render <UpgradePrompt feature="AI Coach" requiredPlan="PRO" />
}

## Prisma Schema Updates
Add to Gym model:
  stripeCustomerId     String?
  stripeSubscriptionId String?

Run: npx prisma migrate dev --name add-stripe-fields

## Stripe Setup Steps
1. Create account at stripe.com
2. Create 2 products: FitOS Pro ($12/mo), FitOS Gym ($49/mo)
3. Copy price IDs to .env:
   STRIPE_PRO_PRICE_ID=price_xxx
   STRIPE_GYM_PRICE_ID=price_xxx
4. For local webhook testing:
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   Copy webhook secret to STRIPE_WEBHOOK_SECRET

## Verify
- Pricing page renders all 3 tiers
- Stripe Checkout opens on Subscribe click
- Webhook updates planTier in DB after payment
- AI Coach shows UpgradePrompt for FREE users
- Billing portal opens from settings page
- Run: npm run build — zero errors