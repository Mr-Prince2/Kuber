"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getUserCurrency() {
  try {
    const { userId } = await auth();
    if (!userId) return { success: true, currency: "USD" }; // Default fallback

    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
      select: { currency: true },
    });

    return { success: true, currency: user?.currency || "USD" };
  } catch (error) {
    console.error("Error fetching user currency:", error);
    return { success: false, currency: "USD" };
  }
}

export async function updateUserCurrency(currencyCode) {
  try {
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    const user = await db.user.update({
      where: { clerkUserId: userId },
      data: { currency: currencyCode },
    });

    revalidatePath("/dashboard");
    revalidatePath("/account");
    revalidatePath("/");
    
    return { success: true, data: user };
  } catch (error) {
    throw new Error(error.message);
  }
}
