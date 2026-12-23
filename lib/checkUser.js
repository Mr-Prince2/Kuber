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
  const user = await currentUser();
  if (!user) return null;

  // If user already exists in DB, return them
  const existingUser = await db.user.findUnique({
    where: { clerkUserId: user.id },
  });
  if (existingUser) return existingUser;

  // First time — create user in DB
  const newUser = await db.user.create({
    data: {
      clerkUserId: user.id,
      name: `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim(),
      imageUrl: user.imageUrl,
      email: user.emailAddresses[0].emailAddress,
    },
  });

  return newUser;
});