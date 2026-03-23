"use client";

import { useEffect, useState, useCallback } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

interface RestTimerProps {
  open: boolean;
  seconds: number;
  onSkip: () => void;
}

export default function RestTimer({ open, seconds, onSkip }: RestTimerProps) {
  const [remaining, setRemaining] = useState(seconds);

  const handleSkip = useCallback(() => {
    setRemaining(seconds);
    onSkip();
  }, [seconds, onSkip]);

  useEffect(() => {
    if (!open) { setRemaining(seconds); return; }
    if (remaining <= 0) { handleSkip(); return; }

    const interval = setInterval(() => setRemaining((r) => r - 1), 1000);
    return () => clearInterval(interval);
  }, [open, remaining, seconds, handleSkip]);

  const progress = ((seconds - remaining) / seconds) * 100;
  const circumference = 2 * Math.PI * 45;

  return (
    <Sheet open={open}>
      <SheetContent side="bottom" className="h-72">
        <SheetHeader>
          <SheetTitle>Rest Time</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col items-center gap-4 mt-4">
          <div className="relative w-32 h-32">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" stroke="#e2e8f0" strokeWidth="8" fill="none" />
              <circle
                cx="50" cy="50" r="45"
                stroke="#a855f7" strokeWidth="8" fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={circumference - (progress / 100) * circumference}
                strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 1s linear" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl font-bold">{remaining}s</span>
            </div>
          </div>
          <Button onClick={handleSkip} variant="outline">Skip Rest</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
