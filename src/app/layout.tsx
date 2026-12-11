import type { Metadata } from "next";
import {Bricolage_Grotesque,Inter,} from "next/font/google";

import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Shortlist - by Bobby Chepi",
  description:
    "AI-powered resume analyzer that helps you get shortlisted.",
  icons: {
    icon: { url: "/shortlist-dc57afcf87.ico", type: "image/x-icon", sizes: "16x16 32x32 48x48 64x64" },
    shortcut: "/shortlist-dc57afcf87.ico"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${bricolage.variable} ${inter.variable} h-full antialiased`}
      >
        <body className="min-h-full bg-background text-foreground">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
