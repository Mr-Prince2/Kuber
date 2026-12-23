import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: {
    default: "Kuber — AI Finance Platform",
    template: "%s | Kuber",
  },
  description:
    "Track, analyze, and optimize your personal finances with AI-powered insights, receipt scanning, budgets, and multi-currency support.",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <head>
          <link rel="icon" href="/logo-sm.png" sizes="any" />
        </head>
        <body className={`${inter.className} bg-background text-foreground`}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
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
            <main id="main-content" tabIndex={-1} className="min-h-screen outline-none">
              {children}
            </main>
            <Toaster richColors />

            <footer className="border-t border-border py-12">
              <div className="container mx-auto px-4 text-center text-muted-foreground">
                <p>Made with 💗 by Prince</p>
              </div>
            </footer>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}