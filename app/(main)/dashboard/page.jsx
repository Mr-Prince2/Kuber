import Link from "next/link";
import { Plus, Wallet, ArrowUpRight, ArrowDownRight, PiggyBank } from "lucide-react";
import { getDashboardSummary } from "@/actions/dashboard";
import { AccountCard } from "./_components/account-card";
import { CreateAccountDrawer } from "@/components/create-account-drawer";
import { BudgetProgress } from "./_components/budget-progress";
import { CashflowTrend } from "./_components/cashflow-trend";
import { RecentActivity, CategoryBreakdown } from "./_components/transaction-overview";
import { CurrencySelector } from "@/components/currency-selector";
import { Button } from "@/components/ui/button";
import { cn, formatCurrency } from "@/lib/utils";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardPage() {
  const summary = await getDashboardSummary();
  const {
    userName,
    currency,
    accounts,
    transactions,
    totalBalance,
    monthlyIncome,
    monthlyExpenses,
    netCashflow,
    savingsRate,
    monthlyTrend,
    budgetData,
  } = summary;

  const defaultAccount = accounts.find((account) => account.isDefault);

  const monthLabel = new Date().toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Page Heading & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-serif text-2xl sm:text-4xl font-medium tracking-tight text-foreground">
            {getGreeting()}
            {userName ? `, ${userName}` : ""}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Overview for {monthLabel} across {accounts.length}{" "}
            {accounts.length === 1 ? "account" : "accounts"}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center w-full sm:w-auto">
          <div className="sm:hidden">
            <CurrencySelector />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <CreateAccountDrawer>
              <Button variant="outline" size="sm" className="rounded-lg h-10 sm:h-9 w-full sm:w-auto">
                <Wallet className="h-4 w-4 mr-1.5" aria-hidden="true" />
                New account
              </Button>
            </CreateAccountDrawer>
            <Button asChild size="sm" className="rounded-lg h-10 sm:h-9 w-full sm:w-auto">
              <Link href="/transaction/create">
                <Plus className="h-4 w-4 mr-1.5" aria-hidden="true" />
                Add transaction
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <section aria-label="Financial summary" className="grid grid-cols-1 min-[460px]:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <div className="surface-card p-4 sm:p-5 space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Total balance</span>
            <Wallet className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          </div>
          <p className="text-xl sm:text-2xl xl:text-3xl font-semibold tracking-tight tabular-nums text-foreground truncate">
            {formatCurrency(totalBalance, currency)}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            Combined across {accounts.length} {accounts.length === 1 ? "account" : "accounts"}
          </p>
        </div>

        <div className="surface-card p-4 sm:p-5 space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Income this month</span>
            <ArrowUpRight className="h-4 w-4 text-income shrink-0" aria-hidden="true" />
          </div>
          <p className="text-xl sm:text-2xl xl:text-3xl font-semibold tracking-tight tabular-nums text-income truncate">
            {formatCurrency(monthlyIncome, currency)}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            Recorded in {monthLabel.split(" ")[0]}
          </p>
        </div>

        <div className="surface-card p-4 sm:p-5 space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Spent this month</span>
            <ArrowDownRight className="h-4 w-4 text-expense shrink-0" aria-hidden="true" />
          </div>
          <p className="text-xl sm:text-2xl xl:text-3xl font-semibold tracking-tight tabular-nums text-foreground truncate">
            {formatCurrency(monthlyExpenses, currency)}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {budgetData?.budget
              ? `${Math.min(budgetData.percentUsed, 999).toFixed(0)}% of monthly budget`
              : "No monthly budget set"}
          </p>
        </div>

        <div className="surface-card p-4 sm:p-5 space-y-1.5 sm:space-y-2 min-w-0">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Net cash flow</span>
            <PiggyBank className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          </div>
          <p
            className={cn(
              "text-xl sm:text-2xl xl:text-3xl font-semibold tracking-tight tabular-nums truncate",
              netCashflow >= 0 ? "text-foreground" : "text-expense"
            )}
          >
            {netCashflow > 0 ? "+" : ""}
            {formatCurrency(netCashflow, currency)}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {savingsRate != null
              ? `${savingsRate}% savings rate this month`
              : "Add income to track savings rate"}
          </p>
        </div>
      </section>

      {/* Main 7/5 Asymmetric Workspace */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          <CashflowTrend data={monthlyTrend} currency={currency} />
          <RecentActivity
            accounts={accounts}
            transactions={transactions}
            currency={currency}
          />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <BudgetProgress
            initialBudget={budgetData?.budget}
            currentExpenses={budgetData?.currentExpenses || 0}
            remaining={budgetData?.remaining ?? null}
            daysLeftInMonth={budgetData?.daysLeftInMonth ?? null}
            dailySafeSpend={budgetData?.dailySafeSpend ?? 0}
            defaultAccountName={defaultAccount?.name || null}
            currency={currency}
          />
          <CategoryBreakdown
            transactions={transactions}
            currency={currency}
            monthLabel={monthLabel.split(" ")[0]}
          />
        </div>
      </div>

      {/* Accounts Section */}
      <section aria-labelledby="accounts-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="accounts-heading"
              className="font-serif text-2xl font-medium tracking-tight text-foreground"
            >
              Your accounts
            </h2>
            <p className="text-sm text-muted-foreground">
              Select an account to view its full ledger, chart, and filters.
            </p>
          </div>
        </div>

        {accounts.length === 0 ? (
          <div className="surface-card p-10 text-center space-y-4">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Wallet className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-foreground">
                Add your first account
              </h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Create a checking or savings account to start logging
                transactions and setting a monthly budget.
              </p>
            </div>
            <CreateAccountDrawer>
              <Button className="rounded-lg">
                <Plus className="h-4 w-4 mr-1.5" aria-hidden="true" />
                Create account
              </Button>
            </CreateAccountDrawer>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {accounts.map((account) => (
              <AccountCard key={account.id} account={account} currency={currency} />
            ))}
            <CreateAccountDrawer>
              <button
                type="button"
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/25 p-6 text-muted-foreground transition-colors hover:border-primary/50 hover:bg-accent/40 hover:text-foreground min-h-[168px]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-background border border-border">
                  <Plus className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium">Add another account</span>
              </button>
            </CreateAccountDrawer>
          </div>
        )}
      </section>
    </div>
  );
}
