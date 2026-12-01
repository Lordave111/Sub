import type { Metadata } from "next";
import "./globals.css";
import "./fraudguard-theme.css";

export const viewport = { width: "device-width", initialScale: 1, maximumScale: 5 };
export const metadata: Metadata = {
  title: "ScamShield — AI Scam Protection",
  description: "Check suspicious messages, links, phone numbers and investment offers before you trust, click or pay.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
