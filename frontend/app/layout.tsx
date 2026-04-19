import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "SmartFound — Industry 4.0 Jobs",
    template: "%s | SmartFound",
  },
  description:
    "The job board for software engineers who build physical things. IIoT, Digital Twin, MES, SCADA, Predictive Maintenance AI, and Smart Factory roles at the best hard-tech companies.",
  keywords: [
    "Industry 4.0",
    "IIoT",
    "Digital Twin",
    "MES",
    "SCADA",
    "Smart Factory",
    "manufacturing jobs",
    "OT engineering",
    "hard tech jobs",
  ],
  openGraph: {
    type: "website",
    title: "SmartFound — Industry 4.0 Jobs",
    description:
      "The job board for software engineers who build physical things.",
    siteName: "SmartFound",
  },
  twitter: {
    card: "summary_large_image",
    title: "SmartFound — Industry 4.0 Jobs",
    description:
      "The job board for software engineers who build physical things.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen flex flex-col bg-background`}>
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
