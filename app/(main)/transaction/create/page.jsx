import { getUserAccounts } from "@/actions/dashboard";
import { defaultCategories } from "@/data/categories";
import { AddTransactionForm } from "../_components/transaction-form";
import { getTransaction } from "@/actions/transaction";
import { getUserCurrency } from "@/actions/user";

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
    const transaction = await getTransaction(editId);
    initialData = transaction;
  }

  return (
    <div className="max-w-3xl mx-auto px-5">
      <div className="flex justify-center md:justify-normal mb-8">
        <h1 className="text-5xl gradient-title">
          {editId ? "Edit Transaction" : "Add Transaction"}
        </h1>
      </div>
      <AddTransactionForm
        accounts={accounts}
        categories={defaultCategories}
        editMode={!!editId}
        initialData={initialData}
        currency={currency}
      />
    </div>
  );
}
 