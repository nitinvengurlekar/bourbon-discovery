import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bourbon Discovery",
  description: "A personal bourbon and rye discovery app.",
};

const navItems = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/producers", label: "Distilleries / Producers" },
  { href: "/shelf", label: "My Shelf" },
  { href: "/store-mode", label: "Store Mode" },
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
          <header className="border-b border-charcoal/10 bg-paper">
            <nav className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <Link className="text-xl font-semibold tracking-normal text-charcoal" href="/">
                Bourbon Discovery
              </Link>
              <div className="flex flex-wrap gap-2 text-sm text-charcoal/75">
                {navItems.map((item) => (
                  <Link
                    className="rounded border border-charcoal/15 px-3 py-2 transition hover:border-copper hover:text-charcoal"
                    href={item.href}
                    key={item.href}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </nav>
          </header>
          <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
