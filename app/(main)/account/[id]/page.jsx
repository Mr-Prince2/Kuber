import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus, Landmark } from "lucide-react";
import { BarLoader } from "react-spinners";
import { getAccountWithTransactions } from "@/actions/account";
import { getUserCurrency } from "@/actions/user";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AccountChart } from "../_components/account-chart";
import { TransactionTable } from "../_components/transaction-table";

export const metadata = {
  title: "Account Details",
};

export default async function AccountPage({ params }) {
  const { id } = await params;
  const [accountData, userCurrencyRes] = await Promise.all([
    getAccountWithTransactions(id),
    getUserCurrency(),
  ]);

  if (!accountData) {
    notFound();
  }

  const currency = userCurrencyRes.currency;
  const { transactions, ...account } = accountData;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to dashboard
        </Link>

        {/* Account Header */}
        <div className="surface-card p-4 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-5 sm:gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Landmark className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant="secondary" className="capitalize font-medium">
                {account.type.toLowerCase()}
              </Badge>
              {account.isDefault && (
                <Badge variant="outline" className="border-primary/40 text-primary">
                  Primary
                </Badge>
              )}
            </div>
            <div>
              <h1 className="font-serif text-2xl sm:text-4xl font-medium tracking-tight text-foreground capitalize">
                {account.name}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1 tabular-nums">
                {account._count.transactions}{" "}
                {account._count.transactions === 1 ? "transaction" : "transactions"} recorded
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-3 border-t sm:border-t-0 pt-4 sm:pt-0 border-border/70">
            <div>
              <p className="text-xs font-medium text-muted-foreground sm:text-right">
                Current balance
              </p>
              <p className="text-2xl sm:text-4xl font-semibold tracking-tight tabular-nums text-foreground">
                {formatCurrency(parseFloat(account.balance), currency)}
              </p>
            </div>
            <Button asChild size="sm" className="rounded-lg h-10 sm:h-9 w-full sm:w-fit">
              <Link href="/transaction/create">
                <Plus className="h-4 w-4 mr-1.5" aria-hidden="true" />
                Add transaction
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Analytics Chart */}
      <Suspense
        fallback={
          <div role="status" aria-label="Loading chart" className="surface-card p-10">
            <BarLoader width="100%" color="hsl(var(--primary))" />
          </div>
        }
      >
        <AccountChart transactions={transactions} currency={currency} />
      </Suspense>

      {/* Transactions Ledger */}
      <section aria-labelledby="ledger-heading" className="space-y-4">
        <h2
          id="ledger-heading"
          className="font-serif text-2xl font-medium tracking-tight text-foreground"
        >
          Transactions
        </h2>
        <Suspense
          fallback={
            <div role="status" aria-label="Loading transactions">
              <BarLoader width="100%" color="hsl(var(--primary))" />
            </div>
          }
        >
          <TransactionTable transactions={transactions} currency={currency} />
        </Suspense>
      </section>
    </div>
  );
}
