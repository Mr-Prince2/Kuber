"use client";

import { useEffect, useState } from "react";
import { SignIn, SignUp } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { useTheme } from "next-themes";

export function ClerkAuthView({ mode = "sign-in" }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const appearance = {
    baseTheme: isDark ? dark : undefined,
    variables: isDark
      ? {
          colorPrimary: "#24a07e",
          colorTextOnPrimaryBackground: "#071410",
          colorBackground: "#121c19",
          colorInputBackground: "#182521",
          colorInputText: "#ecf2f0",
          colorText: "#ecf2f0",
          colorTextSecondary: "#9fb5ad",
          colorNeutral: "#ecf2f0",
          borderRadius: "0.625rem",
        }
      : {
          colorPrimary: "#0f6e56",
          colorTextOnPrimaryBackground: "#f7fbf9",
          colorBackground: "#ffffff",
          colorInputBackground: "#f6f8f7",
          colorInputText: "#0f1f1b",
          colorText: "#0f1f1b",
          colorTextSecondary: "#52645e",
          borderRadius: "0.625rem",
        },
    elements: {
      rootBox: "w-full max-w-[400px]",
      cardBox: "w-full max-w-[400px] border border-border shadow-sm rounded-2xl overflow-hidden",
      headerTitle: "font-serif font-medium tracking-tight",
      formButtonPrimary: "shadow-none normal-case font-medium min-h-10",
      socialButtonsBlockButton: "border border-border min-h-10",
      footerActionLink: "font-medium",
    },
  };

  if (!mounted) {
    return (
      <div
        role="status"
        aria-label="Loading authentication form"
        className="w-full max-w-[400px] h-[460px] rounded-2xl border border-border bg-card animate-pulse"
      />
    );
  }

  if (mode === "sign-up") {
    return (
      <SignUp
        appearance={appearance}
        signInUrl="/sign-in"
        fallbackRedirectUrl="/dashboard"
        forceRedirectUrl="/dashboard"
      />
    );
  }

  return (
    <SignIn
      appearance={appearance}
      signUpUrl="/sign-up"
      fallbackRedirectUrl="/dashboard"
      forceRedirectUrl="/dashboard"
    />
  );
}
