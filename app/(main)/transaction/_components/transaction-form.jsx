"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { useRouter, useSearchParams } from "next/navigation";
import useFetch from "@/hooks/use-fetch";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CreateAccountDrawer } from "@/components/create-account-drawer";
import { cn, formatCurrency } from "@/lib/utils";
import { createTransaction, updateTransaction } from "@/actions/transaction";
import { transactionSchema } from "@/app/lib/schema";
import { ReceiptScanner } from "./recipt-scanner";

export function AddTransactionForm({
  accounts = [],
  categories,
  editMode = false,
  initialData = null,
  currency = "USD",
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    getValues,
    reset,
  } = useForm({
    resolver: zodResolver(transactionSchema),
    defaultValues:
      editMode && initialData
        ? {
            type: initialData.type,
            amount: initialData.amount.toString(),
            description: initialData.description || "",
            accountId: initialData.accountId,
            category: initialData.category,
            date: new Date(initialData.date),
            isRecurring: initialData.isRecurring,
            ...(initialData.recurringInterval && {
              recurringInterval: initialData.recurringInterval,
            }),
          }
        : {
            type: "EXPENSE",
            amount: "",
            description: "",
            accountId: accounts.find((ac) => ac.isDefault)?.id || accounts[0]?.id,
            date: new Date(),
            isRecurring: false,
          },
  });

  const {
    loading: transactionLoading,
    fn: transactionFn,
    data: transactionResult,
  } = useFetch(editMode ? updateTransaction : createTransaction);

  const onSubmit = (data) => {
    const formData = {
      ...data,
      amount: parseFloat(data.amount),
    };

    if (editMode) {
      transactionFn(editId, formData);
    } else {
      transactionFn(formData);
    }
  };

  const handleScanComplete = (scannedData) => {
    if (!scannedData) return;
    setValue("amount", scannedData.amount.toString());
    setValue("date", new Date(scannedData.date));
    if (scannedData.description) setValue("description", scannedData.description);
    if (scannedData.category) setValue("category", scannedData.category);
  };

  useEffect(() => {
    if (transactionResult?.success && !transactionLoading) {
      toast.success(
        editMode ? "Transaction updated" : "Transaction added"
      );
      reset();
      router.push(`/account/${transactionResult.data.accountId}`);
    }
  }, [transactionResult, transactionLoading, editMode, reset, router]);

  const type = watch("type");
  const isRecurring = watch("isRecurring");
  const date = watch("date");

  const filteredCategories = categories.filter(
    (category) => category.type === type
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {!editMode && <ReceiptScanner onScanComplete={handleScanComplete} />}

      {/* Type segmented toggle */}
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-foreground">Type</legend>
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
          {[
            { value: "EXPENSE", label: "Expense" },
            { value: "INCOME", label: "Income" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={type === option.value}
              onClick={() => {
                setValue("type", option.value);
                setValue("category", "");
              }}
              className={cn(
                "rounded-lg py-2 text-sm font-medium transition-colors",
                type === option.value
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        {errors.type && (
          <p role="alert" className="text-xs text-destructive">
            {errors.type.message}
          </p>
        )}
      </fieldset>

      {/* Amount and Account */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="tx-amount" className="text-sm font-medium">
            Amount
          </label>
          <Input
            id="tx-amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            placeholder="0.00"
            className="h-11 sm:h-10 tabular-nums rounded-lg"
            aria-invalid={!!errors.amount}
            aria-describedby={errors.amount ? "tx-amount-error" : undefined}
            {...register("amount")}
          />
          {errors.amount && (
            <p id="tx-amount-error" role="alert" className="text-xs text-destructive">
              {errors.amount.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="tx-account" className="text-sm font-medium">
            Account
          </label>
          <Select
            onValueChange={(value) => setValue("accountId", value)}
            defaultValue={getValues("accountId")}
          >
            <SelectTrigger
              id="tx-account"
              className="rounded-lg"
              aria-invalid={!!errors.accountId}
              aria-describedby={errors.accountId ? "tx-account-error" : undefined}
            >
              <SelectValue placeholder="Select account" />
            </SelectTrigger>
            <SelectContent>
              {accounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name} ({formatCurrency(parseFloat(account.balance), currency)})
                </SelectItem>
              ))}
              <CreateAccountDrawer>
                <Button
                  type="button"
                  variant="ghost"
                  className="relative flex w-full justify-start rounded-sm py-1.5 px-2 text-sm text-primary"
                >
                  + Create new account
                </Button>
              </CreateAccountDrawer>
            </SelectContent>
          </Select>
          {errors.accountId && (
            <p id="tx-account-error" role="alert" className="text-xs text-destructive">
              {errors.accountId.message}
            </p>
          )}
        </div>
      </div>

      {/* Category and Date */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="tx-category" className="text-sm font-medium">
            Category
          </label>
          <Select
            key={type}
            value={watch("category") || undefined}
            onValueChange={(value) => setValue("category", value)}
          >
            <SelectTrigger
              id="tx-category"
              className="rounded-lg"
              aria-invalid={!!errors.category}
              aria-describedby={errors.category ? "tx-category-error" : undefined}
            >
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {filteredCategories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.category && (
            <p id="tx-category-error" role="alert" className="text-xs text-destructive">
              {errors.category.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="tx-date" className="text-sm font-medium">
            Date
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="tx-date"
                type="button"
                variant="outline"
                aria-invalid={!!errors.date}
                aria-describedby={errors.date ? "tx-date-error" : undefined}
                className={cn(
                  "w-full pl-3 text-left font-normal rounded-lg",
                  !date && "text-muted-foreground"
                )}
              >
                {date ? format(date, "PPP") : <span>Pick a date</span>}
                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" aria-hidden="true" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(selected) => setValue("date", selected)}
                disabled={(d) => d > new Date() || d < new Date("1900-01-01")}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.date && (
            <p id="tx-date-error" role="alert" className="text-xs text-destructive">
              {errors.date.message}
            </p>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <label htmlFor="tx-description" className="text-sm font-medium">
          Description <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
        <Input
          id="tx-description"
          placeholder="e.g., Weekly groceries at Fresh Market"
          className="rounded-lg"
          aria-invalid={!!errors.description}
          aria-describedby={errors.description ? "tx-description-error" : undefined}
          {...register("description")}
        />
        {errors.description && (
          <p id="tx-description-error" role="alert" className="text-xs text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Recurring Toggle */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/30 p-4">
        <div className="space-y-0.5">
          <label htmlFor="tx-recurring" className="text-sm font-medium cursor-pointer">
            Repeat automatically
          </label>
          <p id="tx-recurring-desc" className="text-xs text-muted-foreground">
            Schedule this entry to log on a recurring cycle
          </p>
        </div>
        <Switch
          id="tx-recurring"
          aria-describedby="tx-recurring-desc"
          checked={isRecurring}
          onCheckedChange={(checked) => setValue("isRecurring", checked)}
        />
      </div>

      {isRecurring && (
        <div className="space-y-2">
          <label htmlFor="tx-interval" className="text-sm font-medium">
            Repeat interval
          </label>
          <Select
            onValueChange={(value) => setValue("recurringInterval", value)}
            defaultValue={getValues("recurringInterval")}
          >
            <SelectTrigger
              id="tx-interval"
              className="rounded-lg"
              aria-invalid={!!errors.recurringInterval}
              aria-describedby={errors.recurringInterval ? "tx-interval-error" : undefined}
            >
              <SelectValue placeholder="Choose frequency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DAILY">Daily</SelectItem>
              <SelectItem value="WEEKLY">Weekly</SelectItem>
              <SelectItem value="MONTHLY">Monthly</SelectItem>
              <SelectItem value="YEARLY">Yearly</SelectItem>
            </SelectContent>
          </Select>
          {errors.recurringInterval && (
            <p id="tx-interval-error" role="alert" className="text-xs text-destructive">
              {errors.recurringInterval.message}
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1 h-11 sm:h-10 rounded-lg"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1 h-11 sm:h-10 rounded-lg"
          disabled={transactionLoading}
        >
          {transactionLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              {editMode ? "Saving..." : "Adding..."}
            </>
          ) : editMode ? (
            "Save changes"
          ) : (
            "Add transaction"
          )}
        </Button>
      </div>
    </form>
  );
}
