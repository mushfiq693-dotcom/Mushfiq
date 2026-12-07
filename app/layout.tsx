import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { SmoothScrollProvider } from "@/components/providers/SmoothScroll";
import { PageTransitionProvider } from "@/components/providers/PageTransition";
import { SiteNav } from "@/components/nav/SiteNav";
import { ThemeController } from "@/components/theme/ThemeController";
import { PullCord } from "@/components/theme/PullCord";
import { bootScript } from "@/lib/theme";
import "./globals.css";
import "@/styles/site.css";
import "@/styles/doors.css";
import "@/styles/room.css";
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

export const metadata: Metadata = {
  title: "Toji · Kazi Mushfiqur Rahman",
  description: "CSE undergrad at GSTU who builds full-stack products end to end.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className={`${bricolage.variable} ${figtree.variable}`}>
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
