import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["600", "700"],
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["500"],
});

export const viewport: Viewport = {
  themeColor: "#050608",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  title: "ANYDO — Visitor Analytics",
  icons: {
    icon: "/branding/favicon.svg",
    shortcut: "/branding/favicon.svg",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ro"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#050608] font-sans text-[#F5F5F5] antialiased"
      >
        {children}
      </body>
    </html>
  );
}
