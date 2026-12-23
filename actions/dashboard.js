"use server";

import aj from "@/lib/arcjet";
import { getCurrentDbUser } from "@/lib/checkUser";
import { db } from "@/lib/prisma";
import { request } from "@arcjet/next";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

const serializeRecord = (obj) => {
  const serialized = { ...obj };
  if (obj.balance != null) {
    serialized.balance = obj.balance.toNumber();
  }
  if (obj.amount != null) {
    serialized.amount = obj.amount.toNumber();
  }
  return serialized;
};

async function requireDbUser() {
  const user = await getCurrentDbUser();
  if (!user) {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");
    throw new Error("User not found");
  }
  return user;
}

export async function getUserAccounts() {
  const user = await requireDbUser();

  try {
    const accounts = await db.account.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      include: {
        _count: {
          select: {
            transactions: true,
          },
        },
      },
    });

    return accounts.map(serializeRecord);
  } catch (error) {
    console.error(error.message);
    return [];
  }
}

export async function createAccount(data) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    if (process.env.NODE_ENV === "production") {
      const req = await request();
      const decision = await aj.protect(req, {
        userId,
        requested: 1,
      });

      if (decision.isDenied()) {
        if (decision.reason.isRateLimit()) {
          throw new Error("Too many requests. Please try again later.");
        }
        throw new Error("Request blocked");
      }
    }

    const user = await requireDbUser();

    const balanceFloat = parseFloat(data.balance);
    if (isNaN(balanceFloat)) {
      throw new Error("Invalid balance amount");
    }

    const existingAccounts = await db.account.count({
      where: { userId: user.id },
    });

    const shouldBeDefault = existingAccounts === 0 ? true : !!data.isDefault;

    if (shouldBeDefault) {
      await db.account.updateMany({
        where: { userId: user.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    const account = await db.account.create({
      data: {
        name: data.name.trim(),
        type: data.type,
        balance: balanceFloat,
        userId: user.id,
        isDefault: shouldBeDefault,
      },
    });

    revalidatePath("/dashboard");
    return { success: true, data: serializeRecord(account) };
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function getDashboardData() {
  const user = await requireDbUser();

  const transactions = await db.transaction.findMany({
    where: { userId: user.id },
    orderBy: { date: "desc" },
  });

  return transactions.map(serializeRecord);
}

/**
 * Aggregated payload for the redesigned dashboard in one database round-trip batch.
 */
export async function getDashboardSummary() {
  const user = await requireDbUser();

  const [rawAccounts, rawTransactions, rawBudget] = await Promise.all([
    db.account.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      include: {
        _count: { select: { transactions: true } },
      },
    }),
    db.transaction.findMany({
      where: { userId: user.id },
      orderBy: { date: "desc" },
    }),
    db.budget.findFirst({
      where: { userId: user.id },
    }),
  ]);

  const accounts = rawAccounts.map(serializeRecord);
  const defaultAccount = accounts.find((a) => a.isDefault);
  const accountNameById = new Map(accounts.map((a) => [a.id, a.name]));
  const transactions = rawTransactions.map((t) => ({
    ...serializeRecord(t),
    accountName: accountNameById.get(t.accountId) || "Account",
  }));

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  let monthlyIncome = 0;
  let monthlyExpenses = 0;
  let defaultAccountExpenses = 0;

  // Build last 6 months trend buckets (oldest -> newest)
  const trendMap = new Map();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(currentYear, currentMonth - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    trendMap.set(key, {
      key,
      label: d.toLocaleString("en-US", { month: "short" }),
      income: 0,
      expense: 0,
    });
  }

  for (const t of transactions) {
    const txDate = new Date(t.date);
    const txYear = txDate.getFullYear();
    const txMonth = txDate.getMonth();

    if (txYear === currentYear && txMonth === currentMonth) {
      if (t.type === "INCOME") {
        monthlyIncome += t.amount;
      } else {
        monthlyExpenses += t.amount;
        if (defaultAccount && t.accountId === defaultAccount.id) {
          defaultAccountExpenses += t.amount;
        }
      }
    }

    const trendKey = `${txYear}-${String(txMonth + 1).padStart(2, "0")}`;
    const bucket = trendMap.get(trendKey);
    if (bucket) {
      if (t.type === "INCOME") bucket.income += t.amount;
      else bucket.expense += t.amount;
    }
  }

  const netCashflow = monthlyIncome - monthlyExpenses;
  const savingsRate =
    monthlyIncome > 0 ? Math.round((netCashflow / monthlyIncome) * 100) : null;

  // Compute budget pacing from the already-fetched transactions (saves 2 DB queries)
  const budgetAmount = rawBudget ? rawBudget.amount.toNumber() : null;
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysLeftInMonth = Math.max(daysInMonth - now.getDate() + 1, 1);
  const remaining =
    budgetAmount != null ? budgetAmount - defaultAccountExpenses : null;
  const percentUsed =
    budgetAmount && budgetAmount > 0
      ? (defaultAccountExpenses / budgetAmount) * 100
      : 0;
  const dailySafeSpend =
    remaining != null && remaining > 0 ? remaining / daysLeftInMonth : 0;

  const budgetData = defaultAccount
    ? {
        budget: rawBudget ? { ...rawBudget, amount: budgetAmount } : null,
        currentExpenses: defaultAccountExpenses,
        remaining,
        percentUsed,
        daysLeftInMonth,
        dailySafeSpend,
      }
    : null;

  return {
    userName: user.name?.split(" ")[0] || "",
    currency: user.currency || "USD",
    accounts,
    transactions,
    totalBalance,
    monthlyIncome,
    monthlyExpenses,
    netCashflow,
    savingsRate,
    monthlyTrend: Array.from(trendMap.values()),
    budgetData,
  };
}
