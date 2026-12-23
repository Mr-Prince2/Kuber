import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getUserAccounts } from "@/actions/dashboard";
import { defaultCategories } from "@/data/categories";
import { getTransaction } from "@/actions/transaction";
import { getUserCurrency } from "@/actions/user";
import { AddTransactionForm } from "../_components/transaction-form";

export const metadata = {
  title: "Add Transaction",
};

export default async function AddTransactionPage({ searchParams }) {
  const { edit: editId } = await searchParams;
  const [accounts, userCurrencyRes] = await Promise.all([
    getUserAccounts(),
    getUserCurrency(),
  ]);
  const currency = userCurrencyRes.currency;

  let initialData = null;
  if (editId) {
    initialData = await getTransaction(editId);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-3">
        <Link
          href={initialData?.accountId ? `/account/${initialData.accountId}` : "/dashboard"}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </Link>
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-foreground">
            {editId ? "Edit transaction" : "Add transaction"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {editId
              ? "Update the details below and account balances adjust automatically."
              : "Scan a receipt to fill fields fast, or enter details manually."}
          </p>
        </div>
      </div>

      <div className="surface-card p-4 sm:p-8">
        <AddTransactionForm
          accounts={accounts}
          categories={defaultCategories}
          editMode={!!editId}
          initialData={initialData}
          currency={currency}
        />
      </div>
    </div>
  );
}
