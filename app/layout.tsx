import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import type { Metadata, Viewport } from "next";
import Script from "next/script";

import { AuthProvider } from "@/providers/auth-provider";

// ✅ SEO and site metadata
export const metadata: Metadata = {
  title: {
    default: "Community College of Education Kano (CCE Kano)",
    template: "%s | Community College of Education Kano",
  },
  description:
    "Official online portal of the Community College of Education Kano. Apply for admission, check your status, and manage your student profile.",
  keywords: [
    "CCE Kano",
    "Community College of Education Kano",
    "CCE",
    "College of Education",
    "Kano",
    "Admission Portal",
  ],
  authors: [{ name: "ByteMastery Technologies", url: "https://bytemastery.com.ng" }],
  creator: "ByteMastery Technologies",
  metadataBase: new URL("https://ccek.edu.ng"),
  openGraph: {
    title: "Community College of Education Kano",
    description:
      "Apply for admission or manage your student profile at the Community College of Education Kano.",
    url: "https://ccek.edu.ng",
    siteName: "Community College of Education Kano",
    images: ["/logo.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Community College of Education Kano",
    description:
      "Your gateway to quality continuing education in Kano State.",
    images: ["/logo.png"],
    creator: "@ccekano",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#00563f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <AuthProvider>
          {children}
          <Script src="https://js.paystack.co/v2/inline.js" strategy="lazyOnload" />
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}