import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { SmoothScrollProvider } from "@/components/providers/SmoothScroll";
import { PageTransitionProvider } from "@/components/providers/PageTransition";
import { SiteNav } from "@/components/nav/SiteNav";
import { ThemeController } from "@/components/theme/ThemeController";
import { PullCord } from "@/components/theme/PullCord";
import { bootScript } from "@/lib/theme";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";
import "@/styles/site.css";
import "@/styles/doors.css";
import "@/styles/room.css";
import "@/styles/motion.css";
import "@/styles/story.css";
import "@/styles/cta.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});
const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

const description =
  "Kazi Mushfiqur Rahman (Toji): CSE undergrad at GSTU who builds full-stack products end to end, from database to deployed site.";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Toji · Kazi Mushfiqur Rahman",
    template: "%s · Toji",
  },
  description,
  applicationName: "Toji",
  authors: [{ name: "Kazi Mushfiqur Rahman" }],
  creator: "Kazi Mushfiqur Rahman",
  keywords: ["Kazi Mushfiqur Rahman", "Toji", "Mushfiq", "portfolio", "full-stack developer", "Next.js", "GSTU", "CSE", "Bangladesh"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Toji",
    title: "Toji · Kazi Mushfiqur Rahman",
    description,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Toji · Kazi Mushfiqur Rahman",
    description,
  },
  // icons, apple-icon and the OG / Twitter images come from files in app/
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e3eae4" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1f1d" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The font variables must sit on <html>: globals.css builds --font-display
    // and --font-body from them on :root, and a var() that isn't defined there
    // leaves the whole font stack empty (system font).
    <html lang="en" data-theme="light" className={`${bricolage.variable} ${figtree.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <SmoothScrollProvider>
          <PageTransitionProvider>
            <ThemeController>
              <SiteNav />
              <PullCord />
              {children}
            </ThemeController>
          </PageTransitionProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
