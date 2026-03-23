import type { PlanTier } from "@prisma/client";

export function canUseAiCoach(planTier: PlanTier): boolean {
  return planTier === "PRO" || planTier === "GYM";
}

export function canExportData(planTier: PlanTier): boolean {
  return planTier === "PRO" || planTier === "GYM";
}

export function canAddTrainers(planTier: PlanTier): boolean {
  return planTier === "GYM";
}

export function maxWorkoutPlans(planTier: PlanTier): number {
  return planTier === "FREE" ? 3 : Infinity;
}
