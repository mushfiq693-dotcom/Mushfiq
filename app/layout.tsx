import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { SmoothScrollProvider } from "@/components/providers/SmoothScroll";
import { SiteNav } from "@/components/nav/SiteNav";
import "./globals.css";
import "@/styles/site.css";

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

// Runs before first paint: lets CSS hide load-entrance elements only when JS is on.
const bootScript = `document.documentElement.classList.add('js');`;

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
          <SiteNav />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
