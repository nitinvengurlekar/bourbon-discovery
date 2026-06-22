import "./globals.css";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { MobileNav } from "./mobile-nav";
import { PwaRegister } from "./pwa-register";

export const metadata: Metadata = {
  title: "Bourbon Discovery",
  description: "A personal bourbon and rye discovery app.",
  applicationName: "Bourbon Discovery",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Bourbon",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icon-192.png",
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF7F1",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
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
        <PwaRegister />
        <div className="min-h-screen">
          <header className="sticky top-0 z-30 border-b border-charcoal/10 bg-paper/95 backdrop-blur">
            <nav className="mx-auto flex max-w-6xl flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-4">
              <Link className="text-lg font-semibold tracking-normal text-charcoal sm:text-xl" href="/">
                Bourbon Discovery
              </Link>
              <div className="hidden gap-2 text-sm text-charcoal/75 sm:flex sm:flex-wrap">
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
          <main className="mx-auto max-w-6xl px-3 pb-28 pt-6 sm:px-4 sm:py-8">{children}</main>
          <MobileNav />
        </div>
      </body>
    </html>
  );
}
