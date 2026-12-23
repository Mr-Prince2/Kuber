"use server";

import { db } from "@/lib/prisma";
import { getCurrentDbUser } from "@/lib/checkUser";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function getCurrentBudget(accountId) {
  try {
    const user = await getCurrentDbUser();
    if (!user) {
      const { userId } = await auth();
      if (!userId) throw new Error("Unauthorized");
      throw new Error("User not found");
    }

    const budget = await db.budget.findFirst({
      where: {
        userId: user.id,
      },
    });

    const currentDate = new Date();
    const startOfMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    );
    const endOfMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      0,
      23,
      59,
      59,
      999
    );

    const expenses = await db.transaction.aggregate({
      where: {
        userId: user.id,
        type: "EXPENSE",
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
        ...(accountId ? { accountId } : {}),
      },
      _sum: {
        amount: true,
      },
    });

    const currentExpenses = expenses._sum.amount
      ? expenses._sum.amount.toNumber()
      : 0;
    const budgetAmount = budget ? budget.amount.toNumber() : null;
    const daysInMonth = endOfMonth.getDate();
    const daysLeftInMonth = Math.max(daysInMonth - currentDate.getDate() + 1, 1);
    const remaining = budgetAmount != null ? budgetAmount - currentExpenses : null;
    const percentUsed =
      budgetAmount && budgetAmount > 0 ? (currentExpenses / budgetAmount) * 100 : 0;
    const dailySafeSpend =
      remaining != null && remaining > 0 ? remaining / daysLeftInMonth : 0;

    return {
      budget: budget ? { ...budget, amount: budgetAmount } : null,
      currentExpenses,
      remaining,
      percentUsed,
      daysLeftInMonth,
      dailySafeSpend,
    };
  } catch (error) {
    console.error("Error fetching budget:", error);
    throw error;
  }
}

export async function updateBudget(amount) {
  try {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return { success: false, error: "Please enter a positive budget amount" };
    }

    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    if (!user) throw new Error("User not found");

    const budget = await db.budget.upsert({
      where: {
        userId: user.id,
      },
      update: {
        amount: numericAmount,
      },
      create: {
        userId: user.id,
        amount: numericAmount,
      },
    });

    revalidatePath("/dashboard");
    return {
      success: true,
      data: { ...budget, amount: budget.amount.toNumber() },
    };
  } catch (error) {
    console.error("Error updating budget:", error);
    return { success: false, error: error.message };
  }
}
