"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function CheckoutButton({
  priceId,
  popular,
  label,
}: {
  priceId: string;
  popular: boolean;
  label: string;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleClick = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (data.url) {
        window.location.href = data.url;
      } else if (res.status === 401) {
        router.push("/login");
      } else {
        toast.error(data.error ?? "Checkout failed");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      className="w-full"
      variant={popular ? "default" : "outline"}
      onClick={handleClick}
      disabled={loading}
    >
      {loading ? "Redirecting..." : label}
    </Button>
  );
}
