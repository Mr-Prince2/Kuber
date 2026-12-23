"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getUserCurrency, updateUserCurrency } from "@/actions/user";
import { toast } from "sonner";
import { useAuth } from "@clerk/nextjs";
import { Loader2 } from "lucide-react";

const CURRENCIES = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
];

// Cache resolved currency per signed-in user to avoid a server round-trip on every mount
const currencyCache = new Map();

export function CurrencySelector() {
  const { isSignedIn, userId } = useAuth();
  const cached = userId ? currencyCache.get(userId) : undefined;
  const [currency, setCurrency] = useState(cached || "USD");
  const [isLoading, setIsLoading] = useState(!cached);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    if (!isSignedIn || !userId) {
      setIsLoading(false);
      return;
    }

    if (currencyCache.has(userId)) {
      setCurrency(currencyCache.get(userId));
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    getUserCurrency()
      .then((res) => {
        if (!cancelled && res.success) {
          currencyCache.set(userId, res.currency);
          setCurrency(res.currency);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isSignedIn, userId]);

  const handleCurrencyChange = async (newCurrency) => {
    const previousCurrency = currency;
    setCurrency(newCurrency);
    if (userId) currencyCache.set(userId, newCurrency);
    setIsUpdating(true);
    try {
      await updateUserCurrency(newCurrency);
      toast.success(`Currency updated to ${newCurrency}`);
      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      if (userId) currencyCache.set(userId, previousCurrency);
      setCurrency(previousCurrency);
      toast.error("Failed to update currency");
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isSignedIn || isLoading) return null;

  const busy = isUpdating || isPending;

  return (
    <Select value={currency} onValueChange={handleCurrencyChange} disabled={busy}>
      <SelectTrigger
        aria-label="Select display currency"
        className="w-[100px] h-9 border-primary/20 bg-background/50 backdrop-blur-md"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <SelectValue placeholder="Currency" />
        )}
      </SelectTrigger>
      <SelectContent>
        {CURRENCIES.map((c) => (
          <SelectItem key={c.code} value={c.code}>
            {c.symbol} {c.code}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
