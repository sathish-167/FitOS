import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/lib/button-variants";
import ManageSubscriptionButton from "./ManageSubscriptionButton";

const TIER_LABELS: Record<string, string> = {
  FREE: "Free",
  PRO: "Pro ($12/mo)",
  GYM: "Gym ($49/mo)",
};

const TIER_COLORS: Record<string, string> = {
  FREE: "secondary",
  PRO: "default",
  GYM: "default",
};

export default async function BillingPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const gym = session.user.gymId
    ? await prisma.gym.findUnique({ where: { id: session.user.gymId } })
    : null;

  const planTier = gym?.planTier ?? "FREE";
  const hasSubscription = !!gym?.stripeSubscriptionId;

  const searchParams = new URLSearchParams();
  const success = searchParams.get("success");

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Billing</h2>
        <p className="text-muted-foreground">Manage your subscription and billing details.</p>
      </div>

      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-green-800 text-sm">
          Subscription activated! Your plan has been upgraded.
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-lg">{TIER_LABELS[planTier] ?? planTier}</span>
            <Badge variant={TIER_COLORS[planTier] === "default" ? "default" : "secondary"}>
              {planTier}
            </Badge>
          </div>

          <div className="flex gap-3">
            {hasSubscription ? (
              <ManageSubscriptionButton />
            ) : (
              <Link href="/pricing" className={buttonVariants({ variant: "outline" })}>
                Upgrade Plan
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Plan Features</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between">
              <span>Workout Plans</span>
              <span className="font-medium">{planTier === "FREE" ? "Up to 3" : "Unlimited"}</span>
            </li>
            <li className="flex justify-between">
              <span>AI Coach</span>
              <span className="font-medium">{planTier === "FREE" ? "—" : "✓"}</span>
            </li>
            <li className="flex justify-between">
              <span>Data Export</span>
              <span className="font-medium">{planTier === "FREE" ? "—" : "✓"}</span>
            </li>
            <li className="flex justify-between">
              <span>Multi-Trainer</span>
              <span className="font-medium">{planTier === "GYM" ? "✓" : "—"}</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
