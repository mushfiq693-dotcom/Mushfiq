import { Archivo, Fraunces, Martian_Mono } from "next/font/google";

// The reels' own typefaces, used only in the motion room. Not preloaded:
// every room shares one route, and the other three never need them.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-reel-wide", display: "swap", preload: false });
const fraunces = Fraunces({
  subsets: ["latin"],
  style: "italic",
  axes: ["opsz"],
  variable: "--font-reel-serif",
  display: "swap",
  preload: false,
});
const martian = Martian_Mono({ subsets: ["latin"], variable: "--font-reel-mono", display: "swap", preload: false });

export const reelFonts = `${archivo.variable} ${fraunces.variable} ${martian.variable}`;
