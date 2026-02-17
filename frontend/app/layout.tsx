import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import ConditionalNavbar from "@/components/layout/ConditionalNavbar";
import ConditionalFooter from "../components/layout/ConditionalFooter";
import { AuthProvider } from "@/contexts/AuthContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VODFLIX - Stream Movies & TV Shows",
  description: "Watch unlimited movies and TV shows on your favorite devices",
};

import { SettingsProvider } from "@/contexts/SettingsContext";

// ... imports remain the same, just showing the layout change below

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-black text-white antialiased`}>
        <SettingsProvider>
          <AuthProvider>
            <ConditionalNavbar />
            <main className="min-h-screen">{children}</main>
            <ConditionalFooter />
          </AuthProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
