import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center space-y-4">
      <p className="text-sm font-medium text-primary">Error 404</p>
      <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-foreground">
        Page not found
      </h1>
      <p className="text-sm sm:text-base text-muted-foreground max-w-sm">
        That page does not exist or may have moved. Head back to continue managing
        your ledger.
      </p>
      <div className="pt-2">
        <Button asChild className="rounded-lg">
          <Link href="/">Return to Kuber</Link>
        </Button>
      </div>
    </div>
  );
}
