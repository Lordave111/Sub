import type { Metadata } from "next";
import "./globals.css";
import "./fraudguard-theme.css";

export const viewport = { width: "device-width", initialScale: 1, maximumScale: 5 };
export const metadata: Metadata = {
  title: "ScamShield — Africa's Digital Safety Layer",
  description: "Check suspicious messages, links, phone numbers and offers before you click, pay or share. Scam protection built for Nigeria and Africa.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
