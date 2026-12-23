"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { format } from "date-fns";
import { ArrowUpRight, ArrowDownRight, ChevronRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatCurrency } from "@/lib/utils";
import { categoryColors } from "@/data/categories";

const FALLBACK_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export function RecentActivity({ accounts = [], transactions = [], currency }) {
  const [selectedAccountId, setSelectedAccountId] = useState("ALL");

  const recentTransactions = useMemo(() => {
    const filtered =
      selectedAccountId === "ALL"
        ? transactions
        : transactions.filter((t) => t.accountId === selectedAccountId);

    return [...filtered]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 7);
  }, [transactions, selectedAccountId]);

  const viewAllHref =
    selectedAccountId !== "ALL"
      ? `/account/${selectedAccountId}`
      : accounts[0]
        ? `/account/${accounts[0].id}`
        : "/transaction/create";

  return (
    <section className="surface-card p-4 sm:p-6 space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Recent activity
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Latest entries across your accounts
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {accounts.length > 0 && (
            <Select value={selectedAccountId} onValueChange={setSelectedAccountId}>
              <SelectTrigger
                aria-label="Filter recent activity by account"
                className="w-full sm:w-[155px] h-10 sm:h-9 rounded-lg text-xs"
              >
                <SelectValue placeholder="All accounts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All accounts</SelectItem>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {recentTransactions.length === 0 ? (
        <div className="rounded-xl bg-muted/35 py-10 px-4 text-center space-y-2">
          <p className="text-sm font-medium text-foreground">
            No transactions here yet
          </p>
          <p className="text-xs text-muted-foreground">
            Log an expense or scan a receipt to populate your ledger.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border/60">
          {recentTransactions.map((t) => {
            const isExpense = t.type === "EXPENSE";
            return (
              <Link
                key={t.id}
                href={`/transaction/create?edit=${t.id}`}
                className="flex items-center justify-between gap-3 py-3 px-2 -mx-2 rounded-xl transition-colors hover:bg-muted/50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                      isExpense
                        ? "bg-destructive/10 text-expense"
                        : "bg-primary/10 text-income"
                    )}
                  >
                    {isExpense ? (
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {t.description || t.category}
                    </p>
                    <p className="text-xs text-muted-foreground truncate capitalize">
                      {t.accountName ? `${t.accountName} · ` : ""}
                      {t.category} · {format(new Date(t.date), "MMM d")}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "text-sm font-semibold tabular-nums shrink-0",
                    isExpense ? "text-foreground" : "text-income"
                  )}
                >
                  <span className="sr-only">
                    {isExpense ? "Expense: " : "Income: "}
                  </span>
                  {isExpense ? "-" : "+"}
                  {formatCurrency(t.amount, currency)}
                </span>
              </Link>
            );
          })}
        </div>
      )}

      {accounts.length > 0 && (
        <div className="pt-1 border-t border-border/60 flex justify-end">
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline pt-2"
          >
            View full ledger
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
}

export function CategoryBreakdown({ transactions = [], currency, monthLabel }) {
  const { items, total } = useMemo(() => {
    const now = new Date();
    const byCategory = {};
    let sum = 0;

    for (const t of transactions) {
      const txDate = new Date(t.date);
      if (
        t.type === "EXPENSE" &&
        txDate.getMonth() === now.getMonth() &&
        txDate.getFullYear() === now.getFullYear()
      ) {
        byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
        sum += t.amount;
      }
    }

    const sorted = Object.entries(byCategory)
      .map(([name, value], idx) => ({
        name,
        value,
        color: categoryColors[name] || FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
        percent: sum > 0 ? Math.round((value / sum) * 100) : 0,
      }))
      .sort((a, b) => b.value - a.value);

    return { items: sorted, total: sum };
  }, [transactions]);

  const summaryText = items
    .map((i) => `${i.name}: ${formatCurrency(i.value, currency)} (${i.percent}%)`)
    .join(", ");

  return (
    <section className="surface-card p-4 sm:p-6 space-y-4 sm:space-y-5">
      <div>
        <h2 className="text-base font-semibold text-foreground">
          Spending by category
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          {monthLabel ? `${monthLabel} expenses across all accounts` : "This month"}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl bg-muted/35 py-10 px-4 text-center">
          <p className="text-sm font-medium text-foreground">
            No expenses this month
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Category totals appear as soon as you record an expense.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="sr-only">
            Monthly spending by category: {summaryText}
          </p>
          <div className="h-[190px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={items}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="hsl(var(--card))"
                  strokeWidth={2}
                >
                  {items.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value, currency)}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "hsl(var(--foreground))",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
            >
              <span className="text-[11px] text-muted-foreground">Total</span>
              <span className="text-sm font-semibold tabular-nums text-foreground">
                {formatCurrency(total, currency)}
              </span>
            </div>
          </div>

          <ul className="space-y-2.5">
            {items.slice(0, 5).map((item) => (
              <li key={item.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 font-medium text-foreground capitalize">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="tabular-nums text-muted-foreground">
                    <strong className="font-medium text-foreground">
                      {formatCurrency(item.value, currency)}
                    </strong>{" "}
                    ({item.percent}%)
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${item.percent}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
