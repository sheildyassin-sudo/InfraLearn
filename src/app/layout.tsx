import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import { AppProvider } from "@/core/providers/app-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "InfraLearn - Digital Infrastructure Learning Platform",
  description:
    "Learn computer networking, cloud infrastructure, and digital systems through interactive courses.",
  icons: {
    icon: [{ url: "/branding/infralearn-icon.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: "/branding/infralearn-icon.png", sizes: "180x180" }],
    shortcut: "/branding/infralearn-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <AppProvider>
          <ToastProvider>{children}</ToastProvider>
        </AppProvider>
      </body>
    </html>
  );
}
