import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Bourbon Discovery",
  description: "A personal bourbon and rye discovery app.",
};

const navItems = [
  { href: "/", label: "Home", shortLabel: "Home" },
  { href: "/discover", label: "Discover", shortLabel: "Discover" },
  { href: "/producers", label: "Distilleries / Producers", shortLabel: "Producers" },
  { href: "/store-mode", label: "In Store", shortLabel: "In Store" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">
          <header className="sticky top-0 z-30 border-b border-charcoal/10 bg-paper/95 backdrop-blur">
            <nav className="mx-auto flex max-w-6xl flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-4">
              <Link className="text-lg font-semibold tracking-normal text-charcoal sm:text-xl" href="/">
                Bourbon Discovery
              </Link>
              <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 text-sm text-charcoal/75 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                {navItems.map((item) => (
                  <Link
                    aria-label={item.label}
                    className="whitespace-nowrap rounded border border-charcoal/15 bg-paper px-3 py-2 transition hover:border-copper hover:text-charcoal"
                    href={item.href}
                    key={item.href}
                  >
                    <span aria-hidden="true" className="sm:hidden">
                      {item.shortLabel}
                    </span>
                    <span aria-hidden="true" className="hidden sm:inline">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>
            </nav>
          </header>
          <main className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
