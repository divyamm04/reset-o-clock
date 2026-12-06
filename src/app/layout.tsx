import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import localFont from "next/font/local";
import { SyncRoot } from "@/components/account/SyncRoot";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Self-hosted: the Google build adds 130 Japanese @font-face rules (about 100 KB of CSS) that we never use.
const display = localFont({ src: "../fonts/DelaGothicOne-latin.woff2", weight: "400", variable: "--font-dela" });
const body = Onest({ subsets: ["latin"], variable: "--font-onest" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "ResetOClock: every daily puzzle, before it resets",
  description: "Find daily puzzle games, build the lineup you play each day, and see what is left before each one resets.",
  applicationName: "ResetOClock",
  appleWebApp: { capable: true, title: "ResetOClock", statusBarStyle: "black" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0c1a1d" },
    { media: "(prefers-color-scheme: light)", color: "#f6efdd" },
  ],
};

const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        <SmoothScroll />
        <SyncRoot />
      </body>
    </html>
  );
}
