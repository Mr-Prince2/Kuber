import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { Button } from "@/components/ui/button";
import { featuresData } from "@/data/landing";
import HeroSection from "@/components/hero";

const LandingPage = async () => {
  const { userId } = await auth();
  if (userId) {
    redirect("/dashboard");
  }

  return (
    <div className="bg-background text-foreground">
      <HeroSection />

      {/* Features */}
      <section
        id="features"
        aria-labelledby="features-heading"
        className="border-t border-border/70 py-16 sm:py-20 px-4 sm:px-6 below-fold-section"
      >
        <div className="container mx-auto max-w-6xl">
          <div className="max-w-xl mb-12">
            <h2
              id="features-heading"
              className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-foreground"
            >
              Built for everyday clarity
            </h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              No clutter or noisy dashboards—just the tools you use to stay ahead
              of your bills and savings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {featuresData.map((feature) => (
              <div key={feature.title} className="space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  {feature.icon}
                </div>
                <h3 className="text-base font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-[38ch]">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 below-fold-section">
        <div className="container mx-auto max-w-6xl">
          <div className="surface-card p-6 sm:p-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div className="space-y-2 max-w-lg">
              <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
                Ready to open your ledger?
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                Sign up once and land directly on your dashboard every time you
                come back.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full sm:w-auto">
              <Button asChild size="lg" className="rounded-xl px-6 h-11 w-full sm:w-auto">
                <Link href="/sign-up">Get started</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-xl px-6 h-11 w-full sm:w-auto">
                <Link href="/sign-in">Sign in</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
