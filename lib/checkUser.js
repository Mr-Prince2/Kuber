import { cache } from "react";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";

export const getCurrentDbUser = cache(async () => {
  const { userId } = await auth();
  if (!userId) return null;

  return db.user.findUnique({
    where: { clerkUserId: userId },
  });
});

export const checkUser = cache(async () => {
  // Check local JWT + DB first to avoid a Clerk REST API call on every navigation
  const existingUser = await getCurrentDbUser();
  if (existingUser) return existingUser;

  const user = await currentUser();
  if (!user) return null;

  // First time — create user in DB (upsert guards against concurrent requests)
  return db.user.upsert({
    where: { clerkUserId: user.id },
    update: {},
    create: {
      clerkUserId: user.id,
      name: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
      imageUrl: user.imageUrl,
      email: user.emailAddresses[0].emailAddress,
    },
  });
});
