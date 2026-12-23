import { Suspense } from "react";
import { BarLoader } from "react-spinners";
import DashboardPage from "./page";

export const metadata = {
  title: "Dashboard",
};

export default function Layout() {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          aria-label="Loading dashboard"
          className="space-y-6 py-4"
        >
          <div className="h-10 w-56 rounded-lg bg-muted animate-pulse" />
          <BarLoader width="100%" color="hsl(var(--primary))" />
        </div>
      }
    >
      <DashboardPage />
    </Suspense>
  );
}
