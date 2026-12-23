"use client";

import React from "react";
import { Button } from "./ui/button";
import { PenBox, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { ThemeToggle } from "./theme-toggle";
import { CurrencySelector } from "./currency-selector";
import { useTheme } from "next-themes";

const Header = () => {
  const { resolvedTheme } = useTheme();
  return (
    <header className="fixed top-0 w-full border-b border-border/40 bg-background/60 backdrop-blur-md z-50 transition-colors duration-300">
      <nav aria-label="Primary" className="container mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Animated Text Logo with Fade/Breathing Effect */}
        <Link 
          href="/" 
          aria-label="KUBER home"
          className="flex items-center gap-2 select-none active:scale-95 transition-transform rounded-md"
        >
          <span className="animate-logo-fade text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 font-sans">
            KUBER
          </span>
        </Link>

        {/* Action Group */}
        <div className="flex items-center gap-2 md:gap-4">
          <SignedIn>
            {/* Dashboard Link - Icon-only on small screens, full label on desktop */}
            <Button
              asChild
              variant="ghost"
              className="text-muted-foreground hover:text-foreground px-2.5 sm:px-4"
            >
              <Link href="/dashboard" aria-label="Dashboard">
                <LayoutDashboard className="w-4 h-4 md:mr-2" aria-hidden="true" />
                <span className="hidden md:inline">Dashboard</span>
              </Link>
            </Button>

            {/* Add Transaction - Primary CTA */}
            <Button
              asChild
              className="bg-primary hover:shadow-lg hover:shadow-primary/20 transition-all group px-2.5 sm:px-4"
            >
              <Link href="/transaction/create" aria-label="Add Transaction">
                <PenBox className="w-4 h-4 md:mr-2" aria-hidden="true" />
                <span className="hidden md:inline">Add Transaction</span>
              </Link>
            </Button>
          </SignedIn>

          <div className="flex items-center border-l border-border/40 pl-2 md:pl-4 gap-2 md:gap-4">
            <SignedOut>
              <SignInButton mode="modal">
                <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/5 rounded-full px-6">
                  Login
                </Button>
              </SignInButton>
            </SignedOut>

            <CurrencySelector />
            <ThemeToggle />

            {/* Styled User Button to match theme */}
            <UserButton 
              appearance={{
                baseTheme: resolvedTheme === "dark" ? dark : undefined,
                elements: {
                  avatarBox: "w-9 h-9 border border-primary/20 hover:scale-105 transition-transform",
                  userButtonPopoverCard: "border border-border/50 bg-card/90 backdrop-blur-xl shadow-2xl",
                  userButtonTrigger: "focus-visible:ring-2 focus-visible:ring-ring",
                }
              }} 
            />
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;