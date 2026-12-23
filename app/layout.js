import { Plus_Jakarta_Sans, Newsreader } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata = {
  title: {
    default: "Kuber — Personal Finance & Ledger",
    template: "%s | Kuber",
  },
  description:
    "Track accounts, monthly budgets, recurring bills, and scanned receipts in one calm, intelligent workspace.",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
      afterSignOutUrl="/"
    >
      <html
        lang="en"
        suppressHydrationWarning
        className={`${plusJakarta.variable} ${newsreader.variable}`}
      >
        <head>
          <link rel="icon" href="/logo-sm.png" sizes="any" />
        </head>
        <body className="min-h-screen bg-background text-foreground font-sans antialiased flex flex-col">
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <a
              href="#main-content"
              className="visually-hidden fixed top-3 left-3 z-[100] rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg"
            >
              Skip to main content
            </a>
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
            <Toaster richColors position="bottom-right" />

            <footer className="border-t border-border/80 py-8 mt-auto">
              <div className="container mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-muted-foreground">
                <p>
                  <span className="font-serif text-foreground">Kuber</span> — personal finance, kept clear.
                </p>
                <p>Built by Prince</p>
              </div>
            </footer>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
