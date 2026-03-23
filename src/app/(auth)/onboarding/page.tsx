"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  gymCreateSchema,
  userSetupSchema,
  type GymCreateFormValues,
  type UserSetupFormValues,
} from "@/lib/validations/auth";

function GymSetupForm({ onComplete }: { onComplete: () => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<GymCreateFormValues>({ resolver: zodResolver(gymCreateSchema) });

  const nameValue = watch("name", "");

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setValue("name", name);
    const subdomain = name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    setValue("subdomain", subdomain);
  };

  const onSubmit = async (data: GymCreateFormValues) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/gym/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        toast.error(err.error ?? "Failed to create gym");
        return;
      }
      toast.success("Gym created!");
      onComplete();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Gym Name</Label>
        <Input
          id="name"
          placeholder="Iron Paradise Gym"
          {...register("name")}
          onChange={handleNameChange}
          disabled={isLoading}
        />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="subdomain">Subdomain</Label>
        <div className="flex items-center gap-2">
          <Input
            id="subdomain"
            placeholder="iron-paradise"
            {...register("subdomain")}
            disabled={isLoading}
          />
          <span className="text-sm text-muted-foreground whitespace-nowrap">.fitos.app</span>
        </div>
        {errors.subdomain && (
          <p className="text-sm text-destructive">{errors.subdomain.message}</p>
        )}
      </div>
      <Button type="submit" className="w-full" disabled={isLoading || !nameValue}>
        {isLoading ? "Creating..." : "Create Gym"}
      </Button>
    </form>
  );
}

function ClientSetupForm({ onComplete }: { onComplete: () => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserSetupFormValues>({ resolver: zodResolver(userSetupSchema) });

  const onSubmit = async (data: UserSetupFormValues) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/user/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        toast.error("Failed to save preferences");
        return;
      }
      toast.success("Profile set up!");
      onComplete();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="goal">Your Goal</Label>
        <select
          id="goal"
          {...register("goal")}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          disabled={isLoading}
        >
          <option value="LOSE_WEIGHT">Lose Weight</option>
          <option value="BUILD_MUSCLE">Build Muscle</option>
          <option value="MAINTAIN">Maintain</option>
        </select>
        {errors.goal && <p className="text-sm text-destructive">{errors.goal.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="activityLevel">Activity Level</Label>
        <select
          id="activityLevel"
          {...register("activityLevel")}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          disabled={isLoading}
        >
          <option value="SEDENTARY">Sedentary (little or no exercise)</option>
          <option value="LIGHT">Light (1-3 days/week)</option>
          <option value="MODERATE">Moderate (3-5 days/week)</option>
          <option value="ACTIVE">Active (6-7 days/week)</option>
          <option value="VERY_ACTIVE">Very Active (twice a day)</option>
        </select>
        {errors.activityLevel && (
          <p className="text-sm text-destructive">{errors.activityLevel.message}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="targetWeight">Target Weight (kg) — optional</Label>
        <Input
          id="targetWeight"
          type="number"
          placeholder="75"
          {...register("targetWeight", { valueAsNumber: true })}
          disabled={isLoading}
        />
      </div>
      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Saving..." : "Get Started"}
      </Button>
    </form>
  );
}

export default function OnboardingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const isAdmin = session?.user?.role === "ADMIN";

  const handleComplete = () => router.push("/dashboard");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Welcome to FitOS!</CardTitle>
        <CardDescription>
          {isAdmin ? "Set up your gym to get started." : "Tell us about your goals."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isAdmin ? (
          <GymSetupForm onComplete={handleComplete} />
        ) : (
          <ClientSetupForm onComplete={handleComplete} />
        )}
      </CardContent>
    </Card>
  );
}
