import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";
import CheckoutButton from "./CheckoutButton";

const TIERS = [
  {
    name: "FREE",
    price: 0,
    description: "Get started with the basics",
    features: [
      "Up to 3 workout plans",
      "Workout session tracker",
      "Nutrition logging",
      "Body metrics tracking",
      "Basic analytics",
    ],
    excluded: ["AI Coach", "Data export", "Unlimited plans"],
    cta: "Get Started",
    ctaHref: "/register",
    popular: false,
  },
  {
    name: "PRO",
    price: 12,
    description: "Everything you need to level up",
    features: [
      "Unlimited workout plans",
      "AI Coach (Claude-powered)",
      "AI meal plan generator",
      "Full analytics & charts",
      "CSV data export",
      "Priority support",
    ],
    excluded: [],
    cta: "Subscribe",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID ?? "price_pro",
    popular: true,
  },
  {
    name: "GYM",
    price: 49,
    description: "For gyms and training businesses",
    features: [
      "Everything in Pro",
      "Multi-trainer management",
      "Client management dashboard",
      "Custom gym subdomain",
      "White-label options",
      "Dedicated support",
    ],
    excluded: [],
    cta: "Subscribe",
    priceId: process.env.NEXT_PUBLIC_STRIPE_GYM_PRICE_ID ?? "price_gym",
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">Simple, Transparent Pricing</h1>
          <p className="text-slate-400 text-lg">Start free. Upgrade when you&apos;re ready.</p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {TIERS.map((tier) => (
            <Card
              key={tier.name}
              className={`relative ${tier.popular ? "border-purple-500 ring-2 ring-purple-500" : ""}`}
            >
              {tier.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-purple-500 text-white">Most Popular</Badge>
                </div>
              )}
              <CardHeader>
                <CardTitle className="flex items-baseline gap-2">
                  {tier.name}
                  <span className="text-3xl font-bold">${tier.price}</span>
                  {tier.price > 0 && <span className="text-muted-foreground text-sm font-normal">/mo</span>}
                </CardTitle>
                <CardDescription>{tier.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                  {tier.excluded.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground line-through">
                      <Check className="h-4 w-4 shrink-0 opacity-30" />
                      {f}
                    </li>
                  ))}
                </ul>

                {tier.ctaHref ? (
                  <Link
                    href={tier.ctaHref}
                    className={cn(buttonVariants({ variant: tier.popular ? "default" : "outline" }), "w-full justify-center")}
                  >
                    {tier.cta}
                  </Link>
                ) : (
                  <CheckoutButton priceId={tier.priceId ?? ""} popular={tier.popular} label={tier.cta} />
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <p className="text-center text-slate-400 mt-8 text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-purple-400 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
