"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, LayoutDashboard } from "lucide-react";
import { SignedIn, SignedOut, UserButton, useAuth } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { useTheme } from "next-themes";
import { Button } from "./ui/button";
import { ThemeToggle } from "./theme-toggle";
import { CurrencySelector } from "./currency-selector";
import { cn } from "@/lib/utils";

const Header = () => {
  const { resolvedTheme } = useTheme();
  const { isSignedIn } = useAuth();
  const pathname = usePathname();

  const onDashboard = pathname === "/dashboard";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/85 backdrop-blur-md">
      <nav
        aria-label="Primary"
        className="container mx-auto px-3.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4"
      >
        {/* Brand mark — routes straight to dashboard when signed in */}
        <div className="flex items-center gap-4 sm:gap-6 min-w-0">
          <Link
            href={isSignedIn ? "/dashboard" : "/"}
            aria-label={isSignedIn ? "Kuber dashboard" : "Kuber home"}
            className="flex items-center gap-2 rounded-lg select-none shrink-0"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-serif text-lg font-medium"
            >
              K
            </span>
            <span className="font-serif text-lg sm:text-xl font-medium tracking-tight text-foreground">
              Kuber
            </span>
          </Link>

          <SignedIn>
            <Link
              href="/dashboard"
              aria-current={onDashboard ? "page" : undefined}
              className={cn(
                "hidden sm:inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                onDashboard
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
              )}
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </Link>
          </SignedIn>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <SignedIn>
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="sm:hidden h-9 w-9"
            >
              <Link href="/dashboard" aria-label="Dashboard">
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="sm" className="rounded-lg h-9 px-2.5 sm:px-3.5">
              <Link href="/transaction/create" aria-label="Add transaction">
                <Plus className="h-4 w-4 sm:mr-1" aria-hidden="true" />
                <span className="hidden sm:inline">Add transaction</span>
              </Link>
            </Button>
            <div className="hidden sm:block pl-1">
              <CurrencySelector />
            </div>
          </SignedIn>

          <SignedOut>
            <Button asChild variant="ghost" size="sm" className="rounded-lg px-2.5 sm:px-3">
              <Link href="/sign-in">Sign in</Link>
            </Button>
            <Button asChild size="sm" className="rounded-lg px-3 sm:px-3.5">
              <Link href="/sign-up">
                <span className="sm:hidden">Start</span>
                <span className="hidden sm:inline">Get started</span>
              </Link>
            </Button>
          </SignedOut>

          <ThemeToggle />

          <SignedIn>
            <UserButton
              appearance={{
                baseTheme: resolvedTheme === "dark" ? dark : undefined,
                elements: {
                  avatarBox: "w-8 h-8 ring-1 ring-border",
                  userButtonPopoverCard:
                    "border border-border bg-card shadow-lg",
                  userButtonTrigger:
                    "rounded-full focus-visible:ring-2 focus-visible:ring-ring",
                },
              }}
            />
          </SignedIn>
        </div>
      </nav>
    </header>
  );
};

export default Header;
