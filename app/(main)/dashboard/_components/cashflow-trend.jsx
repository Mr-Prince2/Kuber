"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

export function CashflowTrend({ data = [], currency }) {
  const hasActivity = data.some((d) => d.income > 0 || d.expense > 0);
  const totals = data.reduce(
    (acc, d) => ({
      income: acc.income + d.income,
      expense: acc.expense + d.expense,
    }),
    { income: 0, expense: 0 }
  );

  return (
    <section className="surface-card p-4 sm:p-6 space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Six-month cash flow
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Income compared with expenses across all accounts
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-income" />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-expense" />
            Expenses
          </span>
        </div>
      </div>

      {!hasActivity ? (
        <div className="h-[220px] flex flex-col items-center justify-center rounded-xl bg-muted/35 text-center px-4">
          <p className="text-sm font-medium text-foreground">
            No cash flow recorded yet
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Add your first income or expense to see trends across months.
          </p>
        </div>
      ) : (
        <div className="h-[200px] sm:h-[240px] w-full">
          <p className="sr-only">
            Six-month cash flow total: Income{" "}
            {formatCurrency(totals.income, currency)}, Expenses{" "}
            {formatCurrency(totals.expense, currency)}.
          </p>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 0, left: -16, bottom: 0 }}
              barGap={4}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="hsl(var(--border))"
              />
              <XAxis
                dataKey="label"
                fontSize={12}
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
                maxBarSize={26}
              />
              <Bar
                dataKey="expense"
                name="expense"
                fill="hsl(var(--expense))"
                radius={[5, 5, 0, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
