import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FPL Live",
  description:
    "Live Fantasy Premier League player points, fixtures and scores from the official FPL API.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100">
        <header className="border-b border-zinc-800">
          <nav className="mx-auto flex max-w-4xl items-center gap-6 p-4">
            <Link href="/" className="font-bold">
              FPL Live
            </Link>
            <Link href="/" className="text-zinc-400 hover:text-zinc-100">
              Players
            </Link>
            <Link
              href="/fixtures"
              className="text-zinc-400 hover:text-zinc-100"
            >
              Fixtures
            </Link>
            <Link href="/live" className="text-zinc-400 hover:text-zinc-100">
              Live
            </Link>
            <Link href="/team" className="text-zinc-400 hover:text-zinc-100">
              My Team
            </Link>
            <Link href="/league" className="text-zinc-400 hover:text-zinc-100">
              My League
            </Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
