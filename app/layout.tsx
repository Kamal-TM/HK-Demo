import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Montserrat,
} from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/footer";
import AuthGate from "@/components/auth/AuthGate";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const montserrat = Montserrat({
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HomeKonnect Internal Brochure Management",
  description: "Internal workflow for browsing, uploading, and managing property brochures.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${montserrat.className} ${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <Navbar />
          <AuthGate>
            <main className="min-h-screen bg-[linear-gradient(180deg,#fffeef_0%,#ffffff_24%,#fbfdec_58%,#fffdf6_100%)]">
              {children}
            </main>
          </AuthGate>
          <Footer />
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
