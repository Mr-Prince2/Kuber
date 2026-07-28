"use client";

import React, { useEffect, useState } from "react";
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

export function CurrencySelector() {
  const [currency, setCurrency] = useState("USD");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const { isSignedIn } = useAuth();

  useEffect(() => {
    if (isSignedIn) {
      getUserCurrency()
        .then((res) => {
          if (res.success) setCurrency(res.currency);
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [isSignedIn]);

  const handleCurrencyChange = async (newCurrency) => {
    setCurrency(newCurrency);
    setIsUpdating(true);
    try {
      await updateUserCurrency(newCurrency);
      toast.success(`Currency updated to ${newCurrency}`);
      // Refresh the page to reflect new currency across server components
      window.location.reload();
    } catch (error) {
      toast.error("Failed to update currency");
      // Revert on failure
      const res = await getUserCurrency();
      if (res.success) setCurrency(res.currency);
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isSignedIn || isLoading) return null;

  return (
    <Select value={currency} onValueChange={handleCurrencyChange} disabled={isUpdating}>
      <SelectTrigger className="w-[100px] h-9 border-primary/20 bg-background/50 backdrop-blur-md">
        {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <SelectValue placeholder="Currency" />}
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
