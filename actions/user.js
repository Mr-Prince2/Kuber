"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { getCurrentDbUser } from "@/lib/checkUser";
import { revalidatePath } from "next/cache";

export async function getUserCurrency() {
  try {
    const user = await getCurrentDbUser();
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
