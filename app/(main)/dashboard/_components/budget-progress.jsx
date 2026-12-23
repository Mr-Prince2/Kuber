"use client";

import { useState, useEffect } from "react";
import { Pencil, Check, X, Loader2 } from "lucide-react";
import useFetch from "@/hooks/use-fetch";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateBudget } from "@/actions/budget";
import { cn, formatCurrency } from "@/lib/utils";

export function BudgetProgress({
  initialBudget,
  currentExpenses,
  remaining,
  daysLeftInMonth,
  dailySafeSpend,
  defaultAccountName,
  currency,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [newBudget, setNewBudget] = useState(
    initialBudget?.amount?.toString() || ""
  );

  const {
    loading: isLoading,
    fn: updateBudgetFn,
    data: updatedBudget,
    error,
  } = useFetch(updateBudget);

  const percentUsed = initialBudget
    ? (currentExpenses / initialBudget.amount) * 100
    : 0;

  const getBudgetBarClass = (percent) => {
    if (percent >= 95) return "bg-expense";
    if (percent >= 75) return "bg-warning";
    return "bg-primary";
  };

  const handleUpdateBudget = async () => {
    const amount = parseFloat(newBudget);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Enter a positive budget amount");
      return;
    }
    await updateBudgetFn(amount);
  };

  const handleCancel = () => {
    setNewBudget(initialBudget?.amount?.toString() || "");
    setIsEditing(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleUpdateBudget();
    } else if (event.key === "Escape") {
      handleCancel();
    }
  };

  useEffect(() => {
    if (updatedBudget?.success) {
      setIsEditing(false);
      toast.success("Monthly budget saved");
    }
  }, [updatedBudget]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || "Could not update budget");
    }
  }, [error]);

  const overBudget = remaining != null && remaining < 0;

  return (
    <section className="surface-card p-4 sm:p-6 space-y-4 sm:space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Monthly budget
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {defaultAccountName
              ? `Tracking ${defaultAccountName} expenses`
              : "Create an account to start tracking a budget"}
          </p>
        </div>

        {!isEditing && (
          <Button
            variant="ghost"
            size="sm"
            aria-label="Edit monthly budget"
            onClick={() => setIsEditing(true)}
            className="h-8 px-2.5 text-muted-foreground hover:text-foreground"
          >
            <Pencil className="h-3.5 w-3.5 mr-1" aria-hidden="true" />
            Edit
          </Button>
        )}
      </div>

      {isEditing ? (
        <div className="flex items-center gap-2">
          <Input
            type="number"
            step="0.01"
            min="0.01"
            value={newBudget}
            onChange={(e) => setNewBudget(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Monthly budget amount"
            placeholder="2500.00"
            className="h-10 tabular-nums"
            autoFocus
            disabled={isLoading}
          />
          <Button
            size="icon"
            aria-label="Save budget"
            onClick={handleUpdateBudget}
            disabled={isLoading}
            className="h-10 w-10 shrink-0"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Cancel budget edit"
            onClick={handleCancel}
            disabled={isLoading}
            className="h-10 w-10 shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : initialBudget ? (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-3xl font-semibold tracking-tight tabular-nums text-foreground">
                {formatCurrency(Math.abs(remaining ?? 0), currency)}
              </p>
              <p
                className={cn(
                  "text-xs font-medium mt-0.5",
                  overBudget ? "text-expense" : "text-muted-foreground"
                )}
              >
                {overBudget
                  ? "Over budget this month"
                  : `Left of ${formatCurrency(initialBudget.amount, currency)}`}
              </p>
            </div>
            <span
              className={cn(
                "text-xs font-semibold tabular-nums px-2.5 py-1 rounded-full",
                overBudget
                  ? "bg-destructive/10 text-expense"
                  : percentUsed >= 75
                    ? "bg-amber-500/10 text-warning"
                    : "bg-accent text-accent-foreground"
              )}
            >
              {percentUsed.toFixed(0)}% used
            </span>
          </div>

          <Progress
            value={Math.min(percentUsed, 100)}
            aria-label={`Monthly budget used: ${percentUsed.toFixed(1)}%`}
            className="h-2.5 bg-muted"
            indicatorClassName={cn(
              "transition-all duration-300",
              getBudgetBarClass(percentUsed)
            )}
          />

          <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border/70 pt-3">
            <span className="tabular-nums">
              {formatCurrency(currentExpenses, currency)} spent
            </span>
            {!overBudget && daysLeftInMonth ? (
              <span className="tabular-nums">
                ~{formatCurrency(dailySafeSpend, currency)}/day for {daysLeftInMonth}d
              </span>
            ) : (
              <span>Consider pausing non-essentials</span>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-muted/40 p-5 text-center space-y-2">
          <p className="text-sm font-medium text-foreground">
            No spending limit yet
          </p>
          <p className="text-xs text-muted-foreground">
            Set a monthly target to see how much is safe to spend each day.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsEditing(true)}
            className="mt-1 rounded-lg"
          >
            Set monthly budget
          </Button>
        </div>
      )}
    </section>
  );
}
