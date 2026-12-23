"use client";

import { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatCurrency } from "@/lib/utils";

const DATE_RANGES = {
  "7D": { label: "Last 7 days", days: 7 },
  "1M": { label: "Last 30 days", days: 30 },
  "3M": { label: "Last 3 months", days: 90 },
  "6M": { label: "Last 6 months", days: 180 },
  ALL: { label: "All time", days: null },
};

export function AccountChart({ transactions, currency }) {
  const [dateRange, setDateRange] = useState("1M");

  const filteredData = useMemo(() => {
    const range = DATE_RANGES[dateRange];
    const now = new Date();
    const startDate = range.days
      ? startOfDay(subDays(now, range.days))
      : startOfDay(new Date(0));

    const filtered = transactions.filter(
      (t) => new Date(t.date) >= startDate && new Date(t.date) <= endOfDay(now)
    );

    const grouped = filtered.reduce((acc, transaction) => {
      const dateObj = new Date(transaction.date);
      const dayKey = format(dateObj, "yyyy-MM-dd");
      if (!acc[dayKey]) {
        acc[dayKey] = {
          date: format(dateObj, "MMM d"),
          sortKey: startOfDay(dateObj).getTime(),
          income: 0,
          expense: 0,
        };
      }
      if (transaction.type === "INCOME") {
        acc[dayKey].income += transaction.amount;
      } else {
        acc[dayKey].expense += transaction.amount;
      }
      return acc;
    }, {});

    return Object.values(grouped).sort((a, b) => a.sortKey - b.sortKey);
  }, [transactions, dateRange]);

  const totals = useMemo(() => {
    return filteredData.reduce(
      (acc, day) => ({
        income: acc.income + day.income,
        expense: acc.expense + day.expense,
      }),
      { income: 0, expense: 0 }
    );
  }, [filteredData]);

  const netValue = totals.income - totals.expense;

  return (
    <section className="surface-card p-4 sm:p-6 space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Cash flow overview
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Income and spending for {DATE_RANGES[dateRange].label.toLowerCase()}
          </p>
        </div>

        <Select defaultValue={dateRange} onValueChange={setDateRange}>
          <SelectTrigger
            aria-label="Select chart date range"
            className="w-full sm:w-[160px] h-10 sm:h-9 rounded-lg text-xs"
          >
            <SelectValue placeholder="Range" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(DATE_RANGES).map(([key, { label }]) => (
              <SelectItem key={key} value={key} className="text-sm">
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-3 sm:gap-4 border-y border-border/70 py-4">
        <div>
          <p className="text-xs text-muted-foreground">Total income</p>
          <p className="text-xl sm:text-2xl font-semibold tabular-nums text-income mt-0.5">
            {formatCurrency(totals.income, currency)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Total expenses</p>
          <p className="text-xl sm:text-2xl font-semibold tabular-nums text-expense mt-0.5">
            {formatCurrency(totals.expense, currency)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Net flow</p>
          <p
            className={cn(
              "text-xl sm:text-2xl font-semibold tabular-nums mt-0.5",
              netValue >= 0 ? "text-foreground" : "text-expense"
            )}
          >
            {netValue > 0 ? "+" : ""}
            {formatCurrency(netValue, currency)}
          </p>
        </div>
      </div>

      {filteredData.length === 0 ? (
        <div className="h-[260px] flex items-center justify-center rounded-xl bg-muted/35 text-sm text-muted-foreground">
          No entries recorded in this date range.
        </div>
      ) : (
        <div className="h-[220px] sm:h-[280px] w-full">
          <p className="sr-only">
            Cash flow summary for {DATE_RANGES[dateRange].label}: Income{" "}
            {formatCurrency(totals.income, currency)}, Expenses{" "}
            {formatCurrency(totals.expense, currency)}, Net flow{" "}
            {formatCurrency(netValue, currency)}.
          </p>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={filteredData}
              margin={{ top: 8, right: 0, left: -16, bottom: 0 }}
              barGap={4}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="hsl(var(--border))"
              />
              <XAxis
                dataKey="date"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))" }}
                tickFormatter={(value) =>
                  new Intl.NumberFormat("en-US", {
                    notation: "compact",
                    maximumFractionDigits: 1,
                  }).format(value)
                }
              />
              <Tooltip
                cursor={{ fill: "hsl(var(--muted))", opacity: 0.45 }}
                formatter={(value, name) => [
                  formatCurrency(value, currency),
                  name === "income" ? "Income" : "Expenses",
                ]}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "10px",
                  fontSize: "12px",
                  color: "hsl(var(--foreground))",
                }}
              />
              <Bar
                dataKey="income"
                name="income"
                fill="hsl(var(--income))"
                radius={[5, 5, 0, 0]}
                maxBarSize={22}
              />
              <Bar
                dataKey="expense"
                name="expense"
                fill="hsl(var(--expense))"
                radius={[5, 5, 0, 0]}
                maxBarSize={22}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
