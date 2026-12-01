import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Navbar } from '@/components/ui/navbar/Navbar';
import "./globals.css";
import Footer from "@/components/ui/footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const displayFont = localFont({
  src: "../../../public/fonts/early-sans-variable.woff2",
  variable: "--font-display",
  display: "swap",
});

const editorialFont = localFont({
  src: "../../../public/fonts/easy-sans-variable.woff2",
  variable: "--font-editorial",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FireFist",
    template: "%s | FireFist",
  },
  description: "Redefine Your Digital Existence.",
  openGraph: {
    title: "FireFist",
    description: "Redefine Your Digital Existence.",
    type: "website",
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
      className={`${geistSans.variable} ${geistMono.variable} ${displayFont.variable} ${editorialFont.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col overflow-x-clip bg-surface font-sans text-ink">
        <SmoothScroll>
          <Navbar />
          {children}
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}