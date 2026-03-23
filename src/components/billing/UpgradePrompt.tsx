"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface UpgradePromptProps {
  feature: string;
  requiredPlan: "PRO" | "GYM";
  trigger?: React.ReactNode;
}

export default function UpgradePrompt({ feature, requiredPlan, trigger }: UpgradePromptProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      {trigger ? (
        <div onClick={() => setOpen(true)}>{trigger}</div>
      ) : (
        <Button variant="outline" onClick={() => setOpen(true)}>Upgrade Required</Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Upgrade to {requiredPlan}</DialogTitle>
            <DialogDescription>
              {feature} is available on the {requiredPlan} plan. Upgrade to unlock this feature and more.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 mt-2">
            <Button className="flex-1" onClick={() => router.push("/pricing")}>View Plans</Button>
            <Button variant="outline" className="flex-1" onClick={() => setOpen(false)}>Maybe Later</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
