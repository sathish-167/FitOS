import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY is not set");
    }
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2026-02-25.clover",
    });
  }
  return _stripe;
}

// Keep named export for convenience in API routes
export { getStripe as stripe };

export const PRICE_IDS = {
  PRO: process.env.STRIPE_PRO_PRICE_ID ?? "",
  GYM: process.env.STRIPE_GYM_PRICE_ID ?? "",
};
