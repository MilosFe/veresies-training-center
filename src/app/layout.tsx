import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "Veresies Training Center",
    template: "%s | Veresies Training Center",
  },
  description:
    "Your space for guided self-discovery and personal growth: trainings, focused programs and practices.",
  // Demo build: keep it out of search engines.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#2f5a62" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <p className="bg-teal-deep px-4 py-1.5 text-center text-[0.7rem] leading-snug text-cream sm:text-xs">
          Demo preview. Not the live site: nothing is charged and data stays in
          this browser.
        </p>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
