"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ChevronRight, Loader2, Landmark } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import useFetch from "@/hooks/use-fetch";
import { updateDefaultAccount } from "@/actions/account";
import { toast } from "sonner";
import { cn, formatCurrency } from "@/lib/utils";

export function AccountCard({ account, currency }) {
  const { name, type, balance, id, isDefault, _count } = account;

  const {
    loading: updateDefaultLoading,
    fn: updateDefaultFn,
    data: updatedAccount,
    error,
  } = useFetch(updateDefaultAccount);

  const handleDefaultChange = async () => {
    if (isDefault) {
      toast.warning("Keep at least one primary account");
      return;
    }
    await updateDefaultFn(id);
  };

  useEffect(() => {
    if (updatedAccount?.success) {
      toast.success(`${name} is now your primary account`);
    }
  }, [updatedAccount, name]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || "Could not update primary account");
    }
  }, [error]);

  const txCount = _count?.transactions ?? 0;

  return (
    <article
      className={cn(
        "surface-card group relative p-5 flex flex-col justify-between gap-5 transition-colors hover:border-primary/40",
        isDefault && "border-primary/40 bg-accent/25"
      )}
    >
      {updateDefaultLoading && (
        <div
          role="status"
          aria-label="Updating primary account"
          className="absolute inset-0 z-20 rounded-2xl bg-background/60 backdrop-blur-[1px] flex items-center justify-center"
        >
          <Loader2 className="w-5 h-5 animate-spin text-primary" aria-hidden="true" />
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/account/${id}`}
          className="flex items-center gap-3 min-w-0 rounded-lg"
        >
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background border border-border text-primary">
            <Landmark className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
              {name}
            </h3>
            <p className="text-xs text-muted-foreground capitalize">
              {type.toLowerCase()}
              {isDefault ? " · Primary" : ""}
            </p>
          </div>
        </Link>

        <Switch
          checked={isDefault}
          onCheckedChange={handleDefaultChange}
          disabled={updateDefaultLoading}
          aria-label={`Set ${name} as primary account`}
        />
      </div>

      <Link
        href={`/account/${id}`}
        aria-label={`Open ${name} account ledger`}
        className="flex items-end justify-between gap-3 pt-2 border-t border-border/60 rounded-b-lg"
      >
        <div>
          <p className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
            {formatCurrency(parseFloat(balance), currency)}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
            {txCount} {txCount === 1 ? "entry" : "entries"}
          </p>
        </div>
        <ChevronRight
          className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
          aria-hidden="true"
        />
      </Link>
    </article>
  );
}
