import arcjet, { createMiddleware, detectBot, shield } from "@arcjet/next";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/account(.*)",
  "/transaction(.*)",
]);

const isAuthOrHomeRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
]);

const isProd = process.env.NODE_ENV === "production";

// Base Clerk middleware
const clerk = clerkMiddleware(async (auth, req) => {
  const { userId, redirectToSignIn } = await auth();

  // Signed-in users skip the landing/auth pages and go straight to the dashboard
  if (userId && isAuthOrHomeRoute(req)) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (!userId && isProtectedRoute(req)) {
    return redirectToSignIn();
  }

  return NextResponse.next();
});

// Only run Arcjet in production so local dev avoids per-request network latency
const middleware =
  isProd && process.env.ARCJET_KEY
    ? createMiddleware(
        arcjet({
          key: process.env.ARCJET_KEY,
          rules: [
            shield({ mode: "LIVE" }),
            detectBot({
              mode: "LIVE",
              allow: ["CATEGORY:SEARCH_ENGINE", "GO_HTTP"],
            }),
          ],
        }),
        clerk
      )
    : clerk;

export default middleware;

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
