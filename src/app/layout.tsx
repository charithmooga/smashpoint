import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Header } from "@/components/header";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "SmashPoint | Tennis Racket Stringing",
    template: "%s | SmashPoint",
  },
  description:
    "Professional tennis racket stringing service. Submit your order, track progress in real-time, and pick up when ready.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased min-h-screen flex flex-col`}>
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border py-6 mt-auto">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center text-sm text-muted">
            &copy; {new Date().getFullYear()} SmashPoint. All rights reserved.
          </div>
        </footer>
      </body>
    </html>
  );
}
