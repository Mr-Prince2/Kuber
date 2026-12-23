import React from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";

const PREVIEW_ROWS = [
  {
    name: "Studio salary",
    meta: "Checking · Today",
    amount: "+$4,850.00",
    income: true,
  },
  {
    name: "Fresh Market groceries",
    meta: "Checking · Yesterday",
    amount: "-$84.20",
    income: false,
  },
  {
    name: "City Electric bill",
    meta: "Checking · Monthly",
    amount: "-$112.40",
    income: false,
  },
];

const HeroSection = () => {
  return (
    <section className="py-10 sm:py-24 px-4 sm:px-6 overflow-x-clip">
      <div className="container mx-auto max-w-6xl grid gap-10 lg:gap-12 lg:grid-cols-12 lg:items-center">
        {/* Left: calm editorial value proposition */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6">
          <h1 className="font-serif text-[2.25rem] sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.08] text-foreground">
            Keep every account, bill, and receipt in one clear ledger.
          </h1>
          <p className="text-[15px] sm:text-lg text-muted-foreground leading-relaxed max-w-[48ch]">
            Track daily spending across accounts, set a monthly budget that tells
            you what is safe to spend, and scan paper receipts in seconds.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1 sm:pt-2">
            <Button asChild size="lg" className="rounded-xl px-6 h-11 w-full sm:w-auto">
              <Link href="/sign-up">Create free account</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-xl px-6 h-11 w-full sm:w-auto">
              <Link href="/sign-in">Sign in</Link>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground flex items-start sm:items-center gap-2 pt-1">
            <ScanLine className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>Supports 7 currencies, recurring entries, and AI receipt parsing.</span>
          </p>
        </div>

        {/* Right: realistic ledger preview snapshot */}
        <div
          aria-hidden="true"
          className="lg:col-span-6 lg:pl-6"
        >
          <div className="surface-card p-4 sm:p-7 space-y-5 sm:space-y-6">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-4 sm:pb-5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  Total balance
                </p>
                <p className="mt-1 text-2xl sm:text-4xl font-semibold tracking-tight tabular-nums text-foreground">
                  $18,420.50
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground shrink-0">
                3 accounts
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">
                  Monthly budget
                </span>
                <span className="text-muted-foreground tabular-nums">
                  $1,420 of $2,500 used
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[57%] rounded-full bg-primary" />
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                $1,080 left · about $77 per day remaining
              </p>
            </div>

            <div className="space-y-1 pt-1">
              <p className="text-xs font-medium text-muted-foreground pb-1">
                Recent activity
              </p>
              {PREVIEW_ROWS.map((row) => (
                <div
                  key={row.name}
                  className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 bg-muted/45"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        row.income
                          ? "bg-primary/10 text-income"
                          : "bg-destructive/10 text-expense"
                      }`}
                    >
                      {row.income ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {row.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {row.meta}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-semibold tabular-nums shrink-0 ${
                      row.income ? "text-income" : "text-foreground"
                    }`}
                  >
                    {row.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
