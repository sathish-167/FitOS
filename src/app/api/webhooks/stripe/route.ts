import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import type { PlanTier } from "@prisma/client";
import type Stripe from "stripe";

const PRICE_TO_TIER: Record<string, PlanTier> = {
  [process.env.STRIPE_PRO_PRICE_ID ?? ""]: "PRO",
  [process.env.STRIPE_GYM_PRICE_ID ?? ""]: "GYM",
};

export async function POST(request: NextRequest) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error("[STRIPE_WEBHOOK] signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const cs = event.data.object as Stripe.Checkout.Session;
      const userId = cs.metadata?.userId;
      if (!userId) return NextResponse.json({ received: true });

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user?.gymId) return NextResponse.json({ received: true });

      const priceId = cs.line_items?.data[0]?.price?.id;
      const tier = priceId ? (PRICE_TO_TIER[priceId] ?? "PRO") : "PRO";

      await prisma.gym.update({
        where: { id: user.gymId },
        data: {
          planTier: tier,
          stripeCustomerId: cs.customer as string,
          stripeSubscriptionId: cs.subscription as string,
        },
      });
    }

    if (event.type === "customer.subscription.updated") {
      const sub = event.data.object as Stripe.Subscription;
      const priceId = sub.items.data[0]?.price.id;
      const tier = priceId ? (PRICE_TO_TIER[priceId] ?? "PRO") : "PRO";

      const gym = await prisma.gym.findFirst({ where: { stripeSubscriptionId: sub.id } });
      if (gym) await prisma.gym.update({ where: { id: gym.id }, data: { planTier: tier } });
    }

    if (event.type === "customer.subscription.deleted") {
      const sub = event.data.object as Stripe.Subscription;
      const gym = await prisma.gym.findFirst({ where: { stripeSubscriptionId: sub.id } });
      if (gym) {
        await prisma.gym.update({
          where: { id: gym.id },
          data: { planTier: "FREE", stripeSubscriptionId: null },
        });
      }
    }
  } catch (error) {
    console.error("[STRIPE_WEBHOOK_HANDLER]", error);
  }

  return NextResponse.json({ received: true });
}
