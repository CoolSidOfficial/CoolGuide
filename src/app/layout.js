import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CompareTray, { CompareTraySpacer } from "@/components/product/CompareTray";
import ActivityTracker from "@/components/ActivityTracker";
import ApplySettings from "@/components/ApplySettings";
import Toaster from "@/components/ui/Toaster";
import { SITE } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "CoolGuide Electronics: find the one that fits you",
    template: "%s · CoolGuide",
  },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    url: SITE.url,
    title: "CoolGuide Electronics: find the one that fits you",
    description: SITE.description,
    locale: "en_IN",
    images: [{ url: "/electronics_home.jpg" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CoolGuide Electronics: find the one that fits you",
    description: SITE.description,
    images: ["/electronics_home.jpg"],
  },
};

// Runs before the page is drawn, so the white theme never flashes dark first.
const THEME = `try{if(JSON.parse(localStorage.getItem("cg:settings")||"{}").theme==="light")document.documentElement.dataset.theme="light"}catch{}`;

export const viewport = {
  themeColor: "#0a0b0d",
  colorScheme: "dark light",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`dark ${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans">
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
        <Navbar />
        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>
        <Footer />
        <CompareTraySpacer />
        <CompareTray />
        <Toaster />
        <ActivityTracker />
        <ApplySettings />
      </body>
    </html>
  );
}
