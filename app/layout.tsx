import type { Metadata } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import "./globals.css";

const funnelDisplay = Funnel_Display({
  variable: "--font-funnel-display",
  subsets: ["latin"],
});

const funnelSans = Funnel_Sans({
  variable: "--font-funnel-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KitHub — Website Kit Template",
  description: "TODO: one English sentence about the site",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="`${funnelDisplay.variable} ${funnelSans.variable} h-full antialiased`"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}